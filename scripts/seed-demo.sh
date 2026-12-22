#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
read -rp 'Email thử nghiệm do bạn sở hữu (không dùng email khách hàng): ' email
[[ "$email" =~ ^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$ ]] || exit 1
docker compose exec -T postgres sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v address="$1"' sh "$email" <<'SQL'
BEGIN;
WITH l AS (
 INSERT INTO leads(organization_id,external_source,external_id,first_name,last_name,email,status,score)
 SELECT organization_id,'khoa_demo','wf-demo-high','DEMO','Khách hàng cần hỗ trợ',:'address','new',85 FROM sales_workflow_config
 ON CONFLICT(organization_id,external_source,external_id) DO UPDATE SET email=excluded.email RETURNING id,organization_id
)
INSERT INTO interactions(organization_id,lead_id,channel,direction,interaction_type,subject,transcript,occurred_at)
SELECT organization_id,id,'email','inbound','customer_feedback','Chưa giải quyết sự cố','Tôi nhiều lần yêu cầu hỗ trợ nhưng chưa được giải quyết. Tôi đang cân nhắc dừng dịch vụ.',now()-interval '1 day' FROM l
WHERE NOT EXISTS(SELECT 1 FROM interactions WHERE lead_id=l.id AND subject='Chưa giải quyết sự cố');
INSERT INTO approvals(organization_id,entity_type,entity_id,approval_type,payload)
SELECT l.organization_id,'lead',l.id,'quote_approval',jsonb_build_object('lead_id',l.id,'customer','DEMO Khách hàng','total',1500000,'currency','VND','product','Gói AI Sales Agent')
FROM leads l JOIN sales_workflow_config c ON c.organization_id=l.organization_id WHERE l.external_source='khoa_demo' AND l.external_id='wf-demo-high'
AND NOT EXISTS(SELECT 1 FROM approvals a WHERE a.organization_id=l.organization_id AND a.entity_id=l.id AND a.status='pending' AND a.payload->>'customer'='DEMO Khách hàng')
RETURNING id,status;
COMMIT;
SQL
echo 'Dữ liệu demo đã có. WF21 vẫn tắt auto-send mặc định.'
