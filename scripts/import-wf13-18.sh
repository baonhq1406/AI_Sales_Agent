#!/usr/bin/env bash
# Import & kích hoạt toàn bộ workflow WF-13..WF-18 (Đức) vào n8n (local hoặc VPS)
set -Eeuo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd -- "$SCRIPT_DIR/.." && pwd)"
cd "$ROOT_DIR"

WORKFLOWS=(
  "WF-13-ai-lead-scoring.json"
  "WF-14-personalized-pdf-quotation.json"
  "WF-15-crm-oauth-sync.json"
  "wf-16-manager-quotation-approval.json"
  "wf-17-meeting-transcription.json"
  "WF-18-contract-renewal-tracking.json"
)

IDS=(
  "lM5OLdWJ63MQmhWg"
  "4OBWPnmN6EnYKpMU"
  "QR40Y3T5O6C462Vp"
  "UAFIKYakWTtylJJz"
  "jOIhpJYHEY5HY5Fg"
  "PNehNd84HbZ004WI"
)

echo ">>> Đang import 6 workflow WF-13..WF-18 vào container n8n (từ /workflows)..."
for wf in "${WORKFLOWS[@]}"; do
  file="n8n/workflows/$wf"
  if [[ ! -f "$file" ]]; then
    echo "WARN: Không tìm thấy $file, bỏ qua."
    continue
  fi
  docker compose exec -T n8n n8n import:workflow --input="/workflows/$wf"
done

echo ">>> Đang kích hoạt (Publish/Active) các workflow WF-13..WF-18..."
if docker compose exec -T n8n n8n publish:workflow --help >/dev/null 2>&1; then
  for id in "${IDS[@]}"; do
    docker compose exec -T n8n n8n publish:workflow --id="$id" || true
  done
else
  for id in "${IDS[@]}"; do
    docker compose exec -T n8n n8n update:workflow --id="$id" --active=true || true
  done
fi

echo ">>> Khởi động lại n8n để đăng ký toàn bộ webhook..."
docker compose restart n8n
echo "✅ Hoàn tất import & kích hoạt WF-13..WF-18!"
