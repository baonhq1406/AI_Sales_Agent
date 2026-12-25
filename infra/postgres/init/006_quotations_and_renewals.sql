-- WF-14, WF-16, WF-18 | Quotations table & demo renewal contract seed data
-- Ensures WF-14 (Quote & Proposal Generator), WF-16 (Approval & Event Dispatcher),
-- and WF-18 (Renewal Management Agent) work identically on fresh VPS deployments.

CREATE TABLE IF NOT EXISTS public.quotations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deal_id UUID,
    customer_name VARCHAR(255) NOT NULL,
    customer_email VARCHAR(255) NOT NULL,
    company_name VARCHAR(255) DEFAULT 'Cong ty TNHH Mau',
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    subtotal NUMERIC(12,2) NOT NULL DEFAULT 0,
    discount_percent NUMERIC(5,2) DEFAULT 0,
    total_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
    pdf_status VARCHAR(50) DEFAULT 'PENDING',
    pdf_file_path TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    approval_status VARCHAR(50) DEFAULT 'PENDING_APPROVAL',
    approved_by VARCHAR(255),
    approval_note TEXT
);

CREATE INDEX IF NOT EXISTS idx_quotations_created_at ON public.quotations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quotations_pdf_status ON public.quotations(pdf_status);

INSERT INTO public.quotations (
    id, customer_name, customer_email, company_name, items, subtotal, discount_percent, total_amount, pdf_status, approval_status
) VALUES
(
    'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d',
    'Nguyễn Văn An',
    'an.nguyen@example.com',
    'FPT Plaza Tech Corp',
    '[{"product":"Gói AI Sales Agent Pro (12 tháng)","quantity":1,"unit_price":15000000},{"product":"Tích hợp CRM & Voice AI","quantity":1,"unit_price":4000000}]'::jsonb,
    19000000.00,
    10.00,
    17100000.00,
    'PENDING',
    'PENDING_APPROVAL'
),
(
    'ca3d241a-ce56-4aed-8d02-dd0d1e181ec2',
    'Nguyễn Văn A',
    'nguyenvana@example.com',
    'FPT Software Đà Nẵng',
    '[{"product":"AI Sales Enterprise Suite","quantity":2,"unit_price":25000000},{"product":"Đào tạo & Triển khai On-premise","quantity":1,"unit_price":10000000}]'::jsonb,
    60000000.00,
    10.00,
    54000000.00,
    'GENERATED',
    'PENDING_APPROVAL'
),
(
    '81aa371e-c5cb-42be-b32b-fef2c0585113',
    'Trần Văn B',
    'tranvanb@example.com',
    'Công ty CP Đầu Tư Mẫu',
    '[{"product":"Gói Customer 360 + RAG Knowledge Base","quantity":3,"unit_price":30000000}]'::jsonb,
    90000000.00,
    15.00,
    76500000.00,
    'GENERATED',
    'PENDING_APPROVAL'
)
ON CONFLICT (id) DO NOTHING;

-- Ensure at least one expiring contract exists for WF-18 (Renewal Management Agent) demo
INSERT INTO public.customer_profiles (
    id, organization_id, lifecycle_stage, health_score, churn_risk, attributes
)
SELECT
    'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d'::uuid,
    (SELECT id FROM public.organizations LIMIT 1),
    'customer',
    75.50,
    0.25,
    jsonb_build_object(
        'contract_id', 'CTR-2026-001',
        'company_name', 'FPT Telecom Partner',
        'contact_email', 'manager@fpt-partner.vn',
        'contract_value', 15000,
        'renewal_status', 'pending',
        'contract_end_date', to_char(NOW() + INTERVAL '12 days', 'YYYY-MM-DD HH24:MI:SS')
    )
WHERE EXISTS (SELECT 1 FROM public.organizations LIMIT 1)
ON CONFLICT (id) DO NOTHING;
