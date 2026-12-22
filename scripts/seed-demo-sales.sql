\set ON_ERROR_STOP on
\encoding UTF8
\echo '=== AI Sales Agent: nạp dữ liệu demo WF19-24 ==='
-- Chỉ chạy trên database phát triển/kiểm thử. Toàn bộ dữ liệu sinh là giả lập.
-- UUID xác định và ON CONFLICT DO NOTHING: không ghi đè dữ liệu hiện hữu.
-- Không tạo workflow_runs, event_outbox, email receipt hay cảnh báo lỗi giả.
BEGIN;
SET LOCAL lock_timeout = '8s';
SET LOCAL statement_timeout = '60s';

-- Khóa này chỉ ngăn hai lần chạy seed đồng thời.
SELECT pg_advisory_xact_lock(hashtext('ai-sales-demo-v1'));

CREATE TEMP TABLE demo_ctx ON COMMIT DROP AS
SELECT organization_id, followup_enabled, now() AS started_at
FROM sales_workflow_config
WHERE singleton = true;

DO $$
BEGIN
  IF (SELECT count(*) FROM demo_ctx) <> 1 THEN
    RAISE EXCEPTION 'Không tìm thấy cấu hình tổ chức duy nhất: dừng trước khi nạp.';
  END IF;
  IF EXISTS (SELECT 1 FROM demo_ctx WHERE followup_enabled) THEN
    RAISE EXCEPTION 'Follow-up đang bật. Hãy tắt chức năng gửi email tự động trước khi nạp demo.';
  END IF;
END $$;

-- 100 khách hàng, 35 doanh nghiệp giả lập, tên và điểm đa dạng.
CREATE TEMP TABLE demo_leads ON COMMIT DROP AS
WITH names AS (
  SELECT
    ARRAY['Nguyễn Văn','Trần Minh','Lê Hoàng','Phạm Thu','Hoàng Quốc','Võ Ngọc','Đặng Gia','Bùi Hải','Đỗ Thanh','Phan Anh'] AS family,
    ARRAY['An','Bình','Chi','Dũng','Hà','Khánh','Linh','Minh','Phương','Trang'] AS given,
    ARRAY['An Phúc','Hải Nam','Minh Châu','Thịnh Vượng','Nam Sơn','Việt Tín','Đại Phát','Hòa Bình','Phú Thành','Tân An',
          'Bình Minh','Thiên Long','Phương Nam','Hoàng Gia','Đông Á','Sao Việt','Vạn Phúc','Green Horizon','Blue River','Mộc An',
          'Nova Link','Sunrise','Lotus Tech','Ocean Bridge','Bright Path','Cloud Peak','Evergreen','Nexus Việt','Nextwave','Năng Lượng Xanh',
          'Đại Dương','An Khang','Viet Horizon','Lam Sơn','Phúc An'] AS companies,
    ARRAY['website','email','referral','phone','social'] AS sources,
    ARRAY['Đà Nẵng','Hà Nội','TP. Hồ Chí Minh','Hải Phòng','Cần Thơ'] AS cities,
    ARRAY['Công nghệ','Thương mại','Sản xuất','Dịch vụ','Giáo dục','Logistics','Du lịch'] AS industries
)
SELECT
  g.n,
  c.organization_id AS org,
  md5('ai-sales-demo-v1:'||c.organization_id::text||':lead:'||g.n)::uuid AS expected_id,
  'DEMO-'||lpad(g.n::text,3,'0') AS external_id,
  names.family[1 + ((g.n-1)/10)] AS first_name,
  names.given[1 + ((g.n-1)%10)] AS last_name,
  'Công ty Demo '||names.companies[1 + ((g.n-1)%35)] AS company,
  'khachhang.'||lpad(g.n::text,3,'0')||'@example.invalid' AS email,
  names.sources[1 + ((g.n-1)%5)] AS source,
  names.cities[1 + ((g.n-1)%5)] AS city,
  names.industries[1 + ((g.n-1)%7)] AS industry,
  CASE WHEN g.n <= 18 THEN 'converted'
       WHEN g.n <= 38 THEN 'qualified'
       WHEN g.n <= 63 THEN 'contacted'
       WHEN g.n <= 93 THEN 'new' ELSE 'lost' END AS status,
  CASE WHEN g.n <= 18 THEN 82 + (g.n*7)%17
       WHEN g.n <= 38 THEN 65 + (g.n*7)%22
       WHEN g.n <= 63 THEN 43 + (g.n*7)%24
       WHEN g.n <= 93 THEN 28 + (g.n*7)%28
       ELSE 14 + (g.n*7)%22 END AS score,
  CASE WHEN g.n <= 8 THEN 21 + (g.n*3)%22
       WHEN g.n <= 18 THEN 78 + (g.n*3)%19
       ELSE 52 + (g.n*7)%40 END AS health,
  CASE WHEN g.n <= 8 THEN 75 + (g.n*3)%21
       WHEN g.n <= 18 THEN 8 + (g.n*3)%18
       ELSE 15 + (g.n*7)%51 END AS churn,
  c.started_at - make_interval(days => 3+(g.n*13)%88) AS created_at,
  c.started_at AS seed_at
FROM demo_ctx c CROSS JOIN names CROSS JOIN generate_series(1,100) AS g(n);

INSERT INTO leads(id,organization_id,external_source,external_id,first_name,last_name,company_name,email,phone,source,status,score,metadata,created_at,updated_at)
SELECT expected_id,org,'demo_seed_v1',external_id,first_name,last_name,company,email,NULL,source,status,score,
       jsonb_build_object('demo_seed','demo_seed_v1','demo',true,'city',city,'industry',industry,'note','Khách hàng giả lập; không liên hệ thực tế'),
       created_at,seed_at
FROM demo_leads
ON CONFLICT (organization_id,external_source,external_id) DO NOTHING;

-- Kiểm tra các ID thuộc đúng seed, tránh gắn dữ liệu con sai khách hàng.
DO $$
BEGIN
 IF EXISTS (
   SELECT 1 FROM demo_leads d LEFT JOIN leads l ON l.id=d.expected_id
   WHERE l.id IS NULL OR l.organization_id IS DISTINCT FROM d.org
      OR l.external_source IS DISTINCT FROM 'demo_seed_v1'
      OR l.external_id IS DISTINCT FROM d.external_id
 ) THEN RAISE EXCEPTION 'Trùng định danh dữ liệu demo không khớp. Dừng và rollback.'; END IF;
END $$;

-- 100 hồ sơ khách hàng. Không ghi đè kết quả phân tích thật đã có.
INSERT INTO customer_profiles(id,organization_id,lead_id,lifecycle_stage,health_score,churn_risk,attributes,created_at,updated_at)
SELECT md5('ai-sales-demo-v1:'||org::text||':profile:'||n)::uuid,org,expected_id,
  CASE WHEN n<=18 THEN 'customer' WHEN n<=38 THEN 'opportunity' WHEN n<=93 THEN 'lead' ELSE 'lost' END,
  health,churn,
  jsonb_build_object('demo_seed','demo_seed_v1','demo',true,'risk_level',
    CASE WHEN churn>=70 THEN 'HIGH' WHEN churn>=40 THEN 'MEDIUM' ELSE 'LOW' END,
    'reason',CASE WHEN n<=8 THEN 'Khách hàng DEMO phản ánh hỗ trợ chưa đáp ứng và đang cân nhắc dừng dịch vụ.'
                  ELSE 'Chỉ số giả lập dựa trên lịch sử tương tác demo.' END),
  created_at,seed_at
FROM demo_leads
ON CONFLICT (id) DO NOTHING;

-- 450 lượt tương tác: 50 khách hàng có 5 lượt, 50 có 4 lượt.
-- Thời điểm luôn nằm từ ngày tạo lead đến trước thời điểm seed.
WITH activity AS (
  SELECT d.*, s.k,
    CASE WHEN n<=50 THEN 5 ELSE 4 END AS total,
    row_number() OVER(ORDER BY n,k) AS seq
  FROM demo_leads d CROSS JOIN LATERAL generate_series(1,CASE WHEN d.n<=50 THEN 5 ELSE 4 END) AS s(k)
), categorized AS (
  SELECT *,
    CASE WHEN seq%15<6 THEN 'email' WHEN seq%15<10 THEN 'website'
         WHEN seq%15<13 THEN 'phone' ELSE 'chat' END AS channel
  FROM activity
)
INSERT INTO interactions(id,organization_id,lead_id,channel,direction,interaction_type,subject,transcript,occurred_at,metadata,created_at)
SELECT md5('ai-sales-demo-v1:'||org::text||':interaction:'||n||':'||k)::uuid,org,expected_id,channel,
  CASE WHEN n<=8 AND k=total THEN 'inbound' WHEN k%2=0 THEN 'outbound' ELSE 'inbound' END,
  CASE WHEN n<=8 AND k=total THEN 'customer_feedback' WHEN k=1 THEN 'inquiry'
       WHEN k=2 THEN 'consultation' WHEN k=3 THEN 'quote_request' ELSE 'customer_feedback' END,
  CASE WHEN n<=8 AND k=total THEN '[DEMO] Phản ánh về chất lượng hỗ trợ'
       WHEN k=1 THEN '[DEMO] Yêu cầu tư vấn giải pháp' WHEN k=2 THEN '[DEMO] Trao đổi nhu cầu'
       WHEN k=3 THEN '[DEMO] Đề nghị báo giá' WHEN k=4 THEN '[DEMO] Đánh giá dịch vụ' ELSE '[DEMO] Xác nhận thông tin' END,
  CASE WHEN n<=8 AND k=total THEN 'Tôi đã liên hệ hỗ trợ nhiều lần nhưng sự cố vẫn chưa được xử lý. Tôi đang cân nhắc dừng dịch vụ.'
       WHEN k=1 THEN 'Doanh nghiệp cần tìm hiểu giải pháp quản lý khách hàng và tự động hóa kinh doanh.'
       WHEN k=2 THEN 'Đã trao đổi phạm vi chức năng và nhu cầu triển khai thử nghiệm.'
       WHEN k=3 THEN 'Khách hàng đề nghị cung cấp báo giá theo quy mô sử dụng.'
       WHEN k=4 THEN 'Khách hàng đang xem xét phương án triển khai và cần làm rõ thời gian hỗ trợ.'
       ELSE 'Đã thống nhất sẽ tiếp tục trao đổi về nhu cầu và kế hoạch triển khai.' END,
  created_at + (seed_at-created_at)*(k::double precision/(total+1)),
  jsonb_build_object('demo_seed','demo_seed_v1','demo',true,'synthetic',true),
  created_at + (seed_at-created_at)*(k::double precision/(total+1))
FROM categorized ON CONFLICT (id) DO NOTHING;

-- 8 tác vụ giữ chân chỉ là dữ liệu mẫu (không phải AI thực sự đã chạy).
INSERT INTO agent_tasks(id,organization_id,agent_name,status,correlation_id,input,output,created_at,completed_at)
SELECT md5('ai-sales-demo-v1:'||org::text||':retention:'||n)::uuid,org,'WF-22-AI-Churn-Monitoring','pending',
       md5('ai-sales-demo-v1:'||org::text||':correlation:'||n)::uuid,
       jsonb_build_object('demo_seed','demo_seed_v1','demo',true,'lead_id',expected_id,'churn_risk',churn,
                          'risk_level','HIGH','action_type','RETENTION_ESCALATION'),
       jsonb_build_object('demo_seed','demo_seed_v1','demo',true,
         'customer_name',first_name||' '||last_name,'lead_id',expected_id,
         'risk_level','HIGH','churn_risk',churn,'health_score',health,
         'action_type','RETENTION_ESCALATION','requires_human_review',true,
         'reason','[DEMO] Khách hàng phản ánh hỗ trợ chậm và nghi ngờ tiếp tục dịch vụ.',
         'recommended_action','[DEMO] Liên hệ xác minh vấn đề, xin lỗi và ưu tiên xử lý yêu cầu hỗ trợ.',
         'retention_script','[KỊCH BẢN DEMO - KHÔNG GỬI THẬT]'||chr(10)||'Kính gửi '||first_name||' '||last_name||','||chr(10)||
             'Chúng tôi xin lỗi vì trải nghiệm hỗ trợ chưa đạt mong đợi. Đội ngũ sẽ rà soát yêu cầu tồn đọng và trao đổi kế hoạch xử lý cụ thể.'||chr(10)||'Trân trọng.',
         'response_deadline',seed_at+make_interval(hours=>12+n*3),
         'interaction_count',5),
       seed_at-make_interval(mins=>n*11),NULL
FROM demo_leads WHERE n<=8
ON CONFLICT (id) DO NOTHING;

-- Sử dụng đúng loại approval đã có trong một bản ghi WF21 thật, KHÔNG sao chép payload của khách hàng cũ.
-- Nếu chưa có mẫu thì bỏ qua phần báo giá thay vì phỏng đoán enum/logic API.
CREATE TEMP TABLE demo_quote_template ON COMMIT DROP AS
SELECT a.entity_type,a.approval_type,(a.entity_id=q.lead_id) AS entity_is_lead
FROM approvals a JOIN quote_followups q ON q.approval_id=a.id
JOIN demo_ctx c ON c.organization_id=a.organization_id
WHERE q.organization_id=c.organization_id
  AND coalesce(a.payload->>'demo_seed','')<>'demo_seed_v1'
ORDER BY q.updated_at DESC
LIMIT 1;

DO $$
BEGIN
 IF NOT EXISTS (SELECT 1 FROM demo_quote_template) THEN
   RAISE NOTICE 'Không tìm thấy mẫu báo giá WF21; bỏ qua nạp approvals và quote_followups.';
 END IF;
END $$;

CREATE TEMP TABLE demo_quotes ON COMMIT DROP AS
SELECT d.*, t.entity_type,t.approval_type,t.entity_is_lead,
       md5('ai-sales-demo-v1:'||d.org::text||':approval:'||d.n)::uuid AS approval_id,
       'BG-DEMO-'||lpad(d.n::text,3,'0') AS quotation_number,
       12000000+((d.n*17)%60)*1000000 AS amount,
       CASE WHEN d.n<=20 THEN 'approved' ELSE 'pending' END AS approval_status
FROM demo_leads d CROSS JOIN demo_quote_template t
WHERE d.n<=32;

INSERT INTO approvals(id,organization_id,entity_type,entity_id,approval_type,status,payload,requested_at,decided_at,decision_note)
SELECT approval_id,org,entity_type,
  CASE WHEN entity_is_lead THEN expected_id ELSE md5('ai-sales-demo-v1:'||org::text||':quote:'||n)::uuid END,
  approval_type,approval_status,
  jsonb_build_object('demo_seed','demo_seed_v1','demo',true,'lead_id',expected_id,'leadId',expected_id,
     'customer',first_name||' '||last_name,'customer_name',first_name||' '||last_name,'company_name',company,
     'email',email,'recipient',email,'to',email,'quote_number',quotation_number,
     'product',CASE WHEN n%3=0 THEN 'AI Sales Automation' WHEN n%3=1 THEN 'Customer 360' ELSE 'AI Analytics' END,
     'amount',amount,'total_amount',amount,'currency','VND',
     'subject','[DEMO] Báo giá '||quotation_number,
     'note','Dữ liệu báo giá giả lập, không gửi email hay giao dịch thật.'),
  created_at + (seed_at-created_at)*0.65,
  CASE WHEN approval_status='approved' THEN created_at+(seed_at-created_at)*0.75 ELSE NULL END,
  CASE WHEN approval_status='approved' THEN '[DEMO] Phê duyệt giả lập' ELSE NULL END
FROM demo_quotes ON CONFLICT (id) DO NOTHING;

-- 20 lịch follow-up đã hủy, consent=false: không thể được nhận bởi nhánh gửi pending.
-- Không sử dụng địa chỉ email thật; tuyệt đối không tạo trạng thái pending hoặc sending.
INSERT INTO quote_followups(id,organization_id,approval_id,lead_id,recipient,sent_at,due_at,consent,status,updated_at)
SELECT md5('ai-sales-demo-v1:'||org::text||':followup:'||n)::uuid,org,approval_id,expected_id,email,
       created_at+(seed_at-created_at)*0.76,created_at+(seed_at-created_at)*0.76+interval '72 hours',
       false,'cancelled',seed_at
FROM demo_quotes q WHERE approval_status='approved'
AND EXISTS (SELECT 1 FROM approvals a WHERE a.id=q.approval_id AND a.organization_id=q.org AND a.payload->>'demo_seed'='demo_seed_v1')
ON CONFLICT (approval_id) DO NOTHING;

\echo '=== Kiểm tra lượng dữ liệu demo được nạp ==='
SELECT 'Leads' AS hang_muc,count(*) AS so_luong FROM leads WHERE organization_id=(SELECT organization_id FROM demo_ctx) AND external_source='demo_seed_v1'
UNION ALL SELECT 'Customer profiles',count(*) FROM customer_profiles WHERE organization_id=(SELECT organization_id FROM demo_ctx) AND attributes->>'demo_seed'='demo_seed_v1'
UNION ALL SELECT 'Interactions',count(*) FROM interactions WHERE organization_id=(SELECT organization_id FROM demo_ctx) AND metadata->>'demo_seed'='demo_seed_v1'
UNION ALL SELECT 'Retention tasks',count(*) FROM agent_tasks WHERE organization_id=(SELECT organization_id FROM demo_ctx) AND input->>'demo_seed'='demo_seed_v1'
UNION ALL SELECT 'Pending quote approvals',count(*) FROM approvals WHERE organization_id=(SELECT organization_id FROM demo_ctx) AND payload->>'demo_seed'='demo_seed_v1' AND status='pending'
UNION ALL SELECT 'Approved quotes',count(*) FROM approvals WHERE organization_id=(SELECT organization_id FROM demo_ctx) AND payload->>'demo_seed'='demo_seed_v1' AND status='approved'
UNION ALL SELECT 'Cancelled follow-ups',count(*) FROM quote_followups q JOIN approvals a ON a.id=q.approval_id WHERE q.organization_id=(SELECT organization_id FROM demo_ctx) AND a.payload->>'demo_seed'='demo_seed_v1' AND q.status='cancelled';

SELECT status,count(*) FROM leads WHERE organization_id=(SELECT organization_id FROM demo_ctx) GROUP BY status ORDER BY count(*) DESC;
SELECT channel,count(*) FROM interactions WHERE organization_id=(SELECT organization_id FROM demo_ctx) GROUP BY channel ORDER BY count(*) DESC;
SELECT followup_enabled FROM sales_workflow_config WHERE singleton=true;

COMMIT;
\echo '=== Nạp demo hoàn tất. Tải lại Dashboard và Sales Workspace. ==='
