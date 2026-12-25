#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
# Generate missing secrets only; never overwrite existing configuration.
python3 - <<'PY'
from pathlib import Path
import secrets
p=Path('.env')
if not p.exists():
 p.write_text(Path('.env.example').read_text());p.chmod(0o600)
s=p.read_text().splitlines()
for key in ['JWT_SECRET','INTERNAL_API_KEY','N8N_ENCRYPTION_KEY']:
 old=next((line for line in s if line.startswith(key+'=')),None)
 if old is None or not old.split('=',1)[1].strip():
  new=key+'='+secrets.token_urlsafe(48)
  if old is None:s.append(new)
  else:s[s.index(old)]=new
p.write_text('\n'.join(s)+'\n')
print('Đã bảo đảm các secret bắt buộc có giá trị; giữ nguyên secret cũ.')
PY
docker compose config --quiet
docker compose up -d --wait postgres
docker compose exec -T postgres sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < infra/postgres/init/003_user_credentials.sql
docker compose exec -T postgres sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < infra/postgres/init/004_khoa_workflows.sql
default_org=$(docker compose exec -T postgres sh -c 'psql -At -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT organization_id FROM sales_workflow_config LIMIT 1"')
if [[ -z "$default_org" ]]; then
  default_org=$(docker compose exec -T postgres sh -c 'psql -At -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT id FROM organizations ORDER BY id LIMIT 1"')
fi
default_org=${default_org:-11111111-1111-4111-8111-111111111111}
read -rp "UUID tổ chức (Enter dùng $default_org): " org
org=${org:-$default_org}
read -rp 'Email của bạn nhận cảnh báo (WF24): ' alert
if [[ ! "$org" =~ ^[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$ ]] || [[ ! "$alert" =~ ^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$ ]]; then echo 'Thông tin không hợp lệ';exit 1;fi
docker compose exec -T postgres sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v org="$1" -v alert="$2"' sh "$org" "$alert" <<'SQL'
INSERT INTO organizations(id,name) VALUES(:'org'::uuid,'AI Sales Agent Demo') ON CONFLICT(id) DO NOTHING;
INSERT INTO sales_workflow_config(singleton,organization_id,alert_email,followup_enabled)
VALUES(true,:'org'::uuid,:'alert',false)
ON CONFLICT(singleton) DO UPDATE SET organization_id=excluded.organization_id,alert_email=excluded.alert_email,followup_enabled=false;
SQL
# Fallback recipient for WF24 if the database is unavailable (for the export imported later).
python3 - "$alert" <<'PYCONFIG'
import sys,json
from pathlib import Path
p=Path('n8n/workflows/WF-24-system-logging-alerts.json')
w=json.loads(p.read_text())
for n in w['nodes']:
 if n['name']=='Prepare Alert':
  n['parameters']['jsCode']=n['parameters']['jsCode'].replace("'SET_ALERT_EMAIL_BEFORE_PUBLISH@example.invalid'",json.dumps(sys.argv[1]))
out=Path('.n8n-local')/p.name
out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps(w,ensure_ascii=False,indent=2)+'\n')
print('Import WF24 từ:',out)
PYCONFIG
docker compose up -d --build api web n8n
printf 'Hoàn tất cấu hình. Nếu chưa có user, chạy scripts/create-demo-user.sh.\n'
printf 'Mở http://localhost:3001/login hoặc http://localhost:5678.\n'
