-- Additive migration; run on existing volumes as well as fresh installs.
BEGIN;
CREATE TABLE IF NOT EXISTS sales_workflow_config (
  singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  alert_email text NOT NULL,
  followup_enabled boolean NOT NULL DEFAULT false,
  followup_delay_hours int NOT NULL DEFAULT 72 CHECK(followup_delay_hours BETWEEN 1 AND 720)
);
CREATE TABLE IF NOT EXISTS email_triage_receipts (
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  message_id text NOT NULL,
  correlation_id uuid NOT NULL,
  lead_id uuid REFERENCES leads(id) ON DELETE SET NULL,
  interaction_id uuid REFERENCES interactions(id) ON DELETE SET NULL,
  state text NOT NULL CHECK(state IN ('processing','draft_pending','drafted')),
  draft_id text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(organization_id,message_id)
);
ALTER TABLE email_triage_receipts ADD COLUMN IF NOT EXISTS interaction_id uuid REFERENCES interactions(id) ON DELETE SET NULL;
CREATE TABLE IF NOT EXISTS quote_followups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  approval_id uuid UNIQUE NOT NULL REFERENCES approvals(id) ON DELETE CASCADE,
  lead_id uuid NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  recipient text NOT NULL,
  sent_at timestamptz NOT NULL,
  due_at timestamptz NOT NULL,
  consent boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','sending','sent','cancelled','needs_review')),
  correlation_id uuid NOT NULL DEFAULT gen_random_uuid(),
  provider_message_id text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS wf24_backend_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE,
  correlation_id uuid NOT NULL,
  details jsonb NOT NULL,
  state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','sending','sent','needs_review')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_wf24_alert_queue ON wf24_backend_alerts(state,created_at);
CREATE INDEX IF NOT EXISTS idx_quote_followups_due ON quote_followups(status,due_at);
CREATE INDEX IF NOT EXISTS idx_interactions_lead_date ON interactions(organization_id,lead_id,occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_receipts_state ON email_triage_receipts(state,updated_at);

-- Suppress already-triaged historical messages (older exports did not maintain receipts).
INSERT INTO email_triage_receipts(organization_id,message_id,correlation_id,lead_id,state)
SELECT DISTINCT ON (organization_id,metadata->>'message_id') organization_id,metadata->>'message_id',gen_random_uuid(),lead_id,'draft_pending'
FROM interactions WHERE organization_id IS NOT NULL AND interaction_type='ai_email_triage' AND coalesce(metadata->>'message_id','')<>''
ORDER BY organization_id,metadata->>'message_id',created_at DESC
ON CONFLICT DO NOTHING;

-- WF19: reserve before invoking AI. Returning no row suppresses duplicate execution.
CREATE OR REPLACE FUNCTION wf19_claim(p_message text,p_sender text,p_corr uuid,p_data jsonb)
RETURNS TABLE(organization_id uuid,lead_id uuid,correlation_id uuid) LANGUAGE plpgsql AS $$
DECLARE r email_triage_receipts%ROWTYPE; iid uuid;
BEGIN
  INSERT INTO email_triage_receipts(organization_id,message_id,correlation_id,lead_id,state)
  SELECT c.organization_id,p_message,p_corr,
    (SELECT CASE WHEN count(*)=1 THEN (array_agg(l.id))[1] ELSE NULL END
       FROM leads l WHERE l.organization_id=c.organization_id AND lower(trim(l.email))=lower(trim(p_sender))),
    'processing'
  FROM sales_workflow_config c
  WHERE p_message <> '' AND p_sender <> ''
  ON CONFLICT ON CONSTRAINT email_triage_receipts_pkey DO NOTHING
  RETURNING * INTO r;
  IF NOT FOUND THEN RETURN; END IF;
  -- Persist inbound before invoking AI, so WF21 stops even if Groq is offline.
  INSERT INTO interactions(organization_id,lead_id,channel,direction,interaction_type,subject,transcript,occurred_at,metadata)
  VALUES(r.organization_id,r.lead_id,'email','inbound','ai_email_triage',p_data->>'subject',p_data->>'body',
    coalesce((p_data->>'received_at')::timestamptz,now()),jsonb_build_object('message_id',p_message,'from',p_sender,'correlation_id',p_corr))
  RETURNING interactions.id INTO iid;
  UPDATE email_triage_receipts e SET interaction_id=iid WHERE e.organization_id=r.organization_id AND e.message_id=p_message;
  RETURN QUERY SELECT r.organization_id,r.lead_id,r.correlation_id;
END $$;

-- WF19: interaction + event committed together, state gates draft creation.
CREATE OR REPLACE FUNCTION wf19_store(p_org uuid,p_message text,p_data jsonb)
RETURNS TABLE(id uuid, organization_id uuid, lead_id uuid, correlation_id uuid) LANGUAGE plpgsql AS $$
DECLARE r email_triage_receipts%ROWTYPE; interaction_id uuid;
BEGIN
  SELECT * INTO r FROM email_triage_receipts e WHERE e.organization_id=p_org AND e.message_id=p_message FOR UPDATE;
  IF NOT FOUND OR r.state <> 'processing' THEN RETURN; END IF;
  UPDATE interactions i SET metadata=i.metadata || (p_data - 'body') WHERE i.id=r.interaction_id AND i.organization_id=p_org
  RETURNING i.id INTO interaction_id;
  IF interaction_id IS NULL THEN RAISE EXCEPTION 'Missing claimed interaction'; END IF;
  INSERT INTO event_outbox(organization_id,event_name,aggregate_type,aggregate_id,correlation_id,payload)
  VALUES(p_org,'wf19.email.received',CASE WHEN r.lead_id IS NULL THEN 'interaction' ELSE 'lead' END,
    coalesce(r.lead_id,interaction_id),r.correlation_id,p_data - 'body' - 'draft_reply');
  UPDATE email_triage_receipts e SET state='draft_pending',updated_at=now() WHERE e.organization_id=p_org AND e.message_id=p_message;
  RETURN QUERY SELECT interaction_id,p_org,r.lead_id,r.correlation_id;
END $$;

CREATE OR REPLACE FUNCTION wf19_complete(p_org uuid,p_message text,p_draft text,p_execution text)
RETURNS TABLE(id uuid,status text) LANGUAGE plpgsql AS $$
DECLARE r email_triage_receipts%ROWTYPE;
BEGIN
  IF coalesce(p_draft,'')='' THEN RAISE EXCEPTION 'Missing Gmail draft id'; END IF;
  UPDATE email_triage_receipts e SET state='drafted',draft_id=p_draft,updated_at=now()
    WHERE e.organization_id=p_org AND e.message_id=p_message AND e.state='draft_pending' RETURNING * INTO r;
  IF NOT FOUND THEN RETURN; END IF;
  RETURN QUERY INSERT INTO workflow_runs(organization_id,workflow_key,n8n_execution_id,status,correlation_id,input,output,finished_at)
    VALUES(p_org,'WF-19',p_execution,'success',r.correlation_id,jsonb_build_object('message_id',p_message),jsonb_build_object('gmail_draft_id',p_draft),now())
    RETURNING workflow_runs.id,workflow_runs.status::text;
END $$;

-- WF22: serialize per lead; profile, retention task, event and run are one transaction.
CREATE OR REPLACE FUNCTION wf22_apply(p_org uuid,p_lead uuid,p_data jsonb,p_corr uuid,p_execution text)
RETURNS TABLE(profile_id uuid,task_id uuid,risk_level text,created_task boolean) LANGUAGE plpgsql AS $$
DECLARE risk numeric; health numeric; level text; action_type text; pid uuid; tid uuid; created boolean:=false; payload jsonb;
BEGIN
  IF jsonb_typeof(p_data->'churn_risk') IS DISTINCT FROM 'number' OR jsonb_typeof(p_data->'health_score') IS DISTINCT FROM 'number' THEN
    RAISE EXCEPTION 'Scores must be numeric';
  END IF;
  risk:=(p_data->>'churn_risk')::numeric; health:=(p_data->>'health_score')::numeric;
  IF risk NOT BETWEEN 0 AND 100 OR health NOT BETWEEN 0 AND 100 THEN RAISE EXCEPTION 'Scores outside range'; END IF;
  PERFORM 1 FROM leads WHERE id=p_lead AND organization_id=p_org FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Unknown lead or organization'; END IF;
  level:=CASE WHEN risk>=70 THEN 'HIGH' WHEN risk>=40 THEN 'MEDIUM' ELSE 'LOW' END;
  action_type:=CASE level WHEN 'HIGH' THEN 'RETENTION_ESCALATION' WHEN 'MEDIUM' THEN 'RETENTION_FOLLOW_UP' ELSE 'MONITOR_ONLY' END;
  payload:=p_data || jsonb_build_object('lead_id',p_lead,'risk_level',level,'action_type',action_type,'last_churn_analysis',now());
  SELECT c.id INTO pid FROM customer_profiles c WHERE c.organization_id=p_org AND c.lead_id=p_lead ORDER BY c.updated_at DESC,c.id LIMIT 1 FOR UPDATE;
  IF pid IS NULL THEN
    INSERT INTO customer_profiles(organization_id,lead_id,churn_risk,health_score,attributes)
      VALUES(p_org,p_lead,risk,health,payload) RETURNING id INTO pid;
  ELSE
    UPDATE customer_profiles SET churn_risk=risk,health_score=health,attributes=attributes||payload,updated_at=now() WHERE id=pid;
  END IF;
  IF level <> 'LOW' THEN
    SELECT t.id INTO tid FROM agent_tasks t WHERE t.organization_id=p_org AND t.agent_name='WF-22-AI-Churn-Monitoring'
      AND t.status='pending' AND t.input->>'lead_id'=p_lead::text AND t.input->>'action_type'=action_type ORDER BY created_at DESC LIMIT 1;
    IF tid IS NULL THEN
      INSERT INTO agent_tasks(organization_id,agent_name,status,correlation_id,input,output)
        VALUES(p_org,'WF-22-AI-Churn-Monitoring','pending',p_corr,
          jsonb_build_object('lead_id',p_lead,'action_type',action_type,'risk_level',level,'churn_risk',risk),
          payload||jsonb_build_object('requires_human_review',true,'response_deadline',now()+CASE WHEN level='HIGH' THEN interval '24 hours' ELSE interval '72 hours' END))
        RETURNING id INTO tid;
      created:=true;
      INSERT INTO event_outbox(organization_id,event_name,aggregate_type,aggregate_id,correlation_id,payload)
        VALUES(p_org,'customer.churn.'||lower(level)||'_detected','lead',p_lead,p_corr,payload||jsonb_build_object('task_id',tid));
    END IF;
  END IF;
  INSERT INTO workflow_runs(organization_id,workflow_key,n8n_execution_id,status,correlation_id,input,output,finished_at)
    VALUES(p_org,'WF-22',p_execution,'success',p_corr,jsonb_build_object('lead_id',p_lead),payload||jsonb_build_object('task_id',tid,'created_task',created),now());
  RETURN QUERY SELECT pid,tid,level,created;
END $$;

-- WF21: claim due opt-in followups only. Never assumes approval equals email sent.
CREATE OR REPLACE FUNCTION wf21_claim()
RETURNS SETOF quote_followups LANGUAGE plpgsql AS $$
BEGIN
  UPDATE quote_followups q SET status='needs_review',updated_at=now() WHERE q.status='sending' AND q.updated_at<now()-interval '2 hours' AND q.organization_id=(SELECT organization_id FROM sales_workflow_config);
  UPDATE quote_followups q SET status='cancelled',updated_at=now()
  WHERE q.status='pending' AND q.organization_id=(SELECT organization_id FROM sales_workflow_config) AND EXISTS(SELECT 1 FROM interactions i WHERE i.organization_id=q.organization_id AND i.lead_id=q.lead_id AND i.direction='inbound' AND coalesce(i.occurred_at,i.created_at)>=q.sent_at);
  RETURN QUERY WITH due AS (
    SELECT f.id FROM quote_followups f
    JOIN sales_workflow_config c ON c.organization_id=f.organization_id AND c.followup_enabled
    JOIN leads l ON l.id=f.lead_id AND l.organization_id=f.organization_id
    JOIN approvals a ON a.id=f.approval_id AND a.organization_id=f.organization_id AND a.status='approved'
    WHERE f.status='pending' AND f.consent AND f.due_at<=now()
      AND lower(trim(l.email))=lower(trim(f.recipient))
      AND l.status NOT IN ('lost','disqualified','closed','won')
      AND NOT EXISTS(SELECT 1 FROM interactions i WHERE i.organization_id=f.organization_id AND i.lead_id=f.lead_id AND i.direction='inbound' AND coalesce(i.occurred_at,i.created_at)>=f.sent_at)
    ORDER BY f.due_at LIMIT 25 FOR UPDATE OF f SKIP LOCKED
  )
  UPDATE quote_followups f SET status='sending',updated_at=now() FROM due WHERE f.id=due.id RETURNING f.*;
END $$;
CREATE OR REPLACE FUNCTION wf21_complete(p_id uuid,p_provider text,p_execution text)
RETURNS TABLE(id uuid,status text) LANGUAGE plpgsql AS $$
DECLARE f quote_followups%ROWTYPE;
BEGIN
  IF coalesce(p_provider,'')='' THEN RAISE EXCEPTION 'Missing Gmail message id'; END IF;
  UPDATE quote_followups q SET status='sent',provider_message_id=p_provider,updated_at=now()
    WHERE q.id=p_id AND q.status='sending' RETURNING * INTO f;
  IF NOT FOUND THEN RETURN; END IF;
  INSERT INTO interactions(organization_id,lead_id,channel,direction,interaction_type,subject,occurred_at,metadata)
    VALUES(f.organization_id,f.lead_id,'email','outbound','quote_followup','Nhắc phản hồi báo giá',now(),jsonb_build_object('approval_id',f.approval_id,'message_id',p_provider,'correlation_id',f.correlation_id));
  INSERT INTO event_outbox(organization_id,event_name,aggregate_type,aggregate_id,correlation_id,payload)
    VALUES(f.organization_id,'quotation.followup.sent','approval',f.approval_id,f.correlation_id,jsonb_build_object('followup_id',f.id,'provider_message_id',p_provider));
  RETURN QUERY INSERT INTO workflow_runs(organization_id,workflow_key,n8n_execution_id,status,correlation_id,input,output,finished_at)
    VALUES(f.organization_id,'WF-21',p_execution,'success',f.correlation_id,jsonb_build_object('approval_id',f.approval_id),jsonb_build_object('message_id',p_provider),now())
    RETURNING workflow_runs.id,workflow_runs.status::text;
END $$;
COMMIT;
