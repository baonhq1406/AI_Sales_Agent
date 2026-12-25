-- Run in PostgreSQL with 001/002/003/004 applied. All fixtures rolled back.
BEGIN;
DO $$
DECLARE org uuid:=gen_random_uuid(); other_org uuid:=gen_random_uuid(); l uuid:=gen_random_uuid(); l2 uuid:=gen_random_uuid();
 a uuid:=gen_random_uuid(); a2 uuid:=gen_random_uuid(); corr uuid:=gen_random_uuid(); msg text:=gen_random_uuid()::text; f uuid; n int;
BEGIN
 INSERT INTO organizations(id,name) VALUES(org,'Integration test'),(other_org,'Other test');
 INSERT INTO leads(id,organization_id,email,status) VALUES(l,org,'owner@example.invalid','new'),(l2,org,'other@example.invalid','new');
 INSERT INTO sales_workflow_config(singleton,organization_id,alert_email,followup_enabled)
 VALUES(true,org,'owner@example.invalid',true) ON CONFLICT(singleton) DO UPDATE SET organization_id=excluded.organization_id,alert_email=excluded.alert_email,followup_enabled=true;

 -- WF19 claim: receipt, inbound stored before AI; duplicate ignored.
 SELECT count(*) INTO n FROM wf19_claim(msg,'owner@example.invalid',corr,'{"subject":"test","body":"reply"}');
 IF n<>1 THEN RAISE EXCEPTION 'WF19 claim failed';END IF;
 SELECT count(*) INTO n FROM wf19_claim(msg,'owner@example.invalid',corr,'{"subject":"test","body":"reply"}');
 IF n<>0 THEN RAISE EXCEPTION 'WF19 claim duplicated';END IF;
 SELECT count(*) INTO n FROM wf19_store(org,msg,'{"subject":"test","body":"reply","intent":"question","draft_reply":"test"}');
 IF n<>1 THEN RAISE EXCEPTION 'WF19 persistence failed';END IF;
 SELECT count(*) INTO n FROM wf19_complete(org,msg,'fake-draft','test-run');
 IF n<>1 THEN RAISE EXCEPTION 'WF19 completion failed';END IF;
 SELECT count(*) INTO n FROM interactions WHERE organization_id=org AND lead_id=l;
 IF n<>1 THEN RAISE EXCEPTION 'WF19 interaction duplicated';END IF;

 -- WF22: thresholds, task/event atomic, duplicate pending task suppressed.
 PERFORM wf22_apply(org,l,'{"churn_risk":85,"health_score":20,"reason":"complaint","recommended_action":"call","retention_script":"hello"}',corr,'test-run');
 PERFORM wf22_apply(org,l,'{"churn_risk":85,"health_score":20,"reason":"complaint","recommended_action":"call","retention_script":"hello"}',gen_random_uuid(),'test-run2');
 PERFORM wf22_apply(org,l2,'{"churn_risk":20,"health_score":90}',gen_random_uuid(),'test-low');
 SELECT count(*) INTO n FROM agent_tasks WHERE organization_id=org AND agent_name='WF-22-AI-Churn-Monitoring';
 IF n<>1 THEN RAISE EXCEPTION 'WF22 duplicated task or LOW created task';END IF;
 SELECT count(*) INTO n FROM event_outbox WHERE organization_id=org AND event_name='customer.churn.high_detected';
 IF n<>1 THEN RAISE EXCEPTION 'WF22 duplicated event';END IF;
 BEGIN
  PERFORM wf22_apply(other_org,l,'{"churn_risk":85,"health_score":20}',corr,'cross-org');
  RAISE EXCEPTION 'Unexpected cross-org request accepted' USING ERRCODE='XX000';
 EXCEPTION WHEN raise_exception THEN NULL;
 END;

 -- WF21: reply suppresses first quote; second quote can claim exactly once.
 INSERT INTO approvals(id,organization_id,entity_type,entity_id,approval_type,status)
 VALUES(a,org,'lead',l,'quote_approval','approved'),(a2,org,'lead',l2,'quote_approval','approved');
 INSERT INTO quote_followups(organization_id,approval_id,lead_id,recipient,sent_at,due_at,consent)
 VALUES(org,a,l,'owner@example.invalid',now()-interval '4 days',now()-interval '1 day',true),
 (org,a2,l2,'other@example.invalid',now()-interval '4 days',now()-interval '1 day',true);
 SELECT count(*), (array_agg(id))[1] INTO n,f FROM wf21_claim();
 IF n<>1 OR f IS NULL THEN RAISE EXCEPTION 'WF21 expected one due recipient';END IF;
 IF (SELECT approval_id FROM quote_followups WHERE id=f)<>a2 THEN RAISE EXCEPTION 'WF21 claimed replied quote';END IF;
 SELECT count(*) INTO n FROM wf21_claim();
 IF n<>0 THEN RAISE EXCEPTION 'WF21 double claim';END IF;
 SELECT count(*) INTO n FROM wf21_complete(f,'fake-message','test-run');
 IF n<>1 THEN RAISE EXCEPTION 'WF21 complete failed';END IF;
 SELECT count(*) INTO n FROM wf21_complete(f,'fake-message','test-run');
 IF n<>0 THEN RAISE EXCEPTION 'WF21 duplicated completion';END IF;
 RAISE NOTICE 'DB integration assertions passed (WF19, WF21, WF22)';
END $$;
ROLLBACK;
