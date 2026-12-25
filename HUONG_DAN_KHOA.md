# AI Sales Agent – bản tích hợp WF-19 đến WF-24 (Khoa)

Bản mã nguồn độc lập được ghép từ ZIP WF-23 (đã có các file WF-20), các export WF-19/WF-22 mới nhất bạn đã gửi và mã bổ sung. Không chứa .env, token, mật khẩu hoặc OAuth credential thực. Không thay đổi/push repository GitHub. Các workflow của thành viên khác không được đóng gói lại; khi tích hợp hãy giữ các workflow đó trong repo nhóm.

## 1. Nội dung thực hiện

| WF | Thành phần | Thực hiện |
|---|---|---|
| 19 | n8n, Gmail, Groq, PostgreSQL | Chuẩn hóa Gmail; kiểm tra input; giữ đúng item; tìm lead theo tổ chức+email (không tìm thấy/không duy nhất thì null); ghi inbound ngay; phân loại 4 intent; chống trùng bằng receipt; lưu interaction/outbox; tạo Gmail draft (không gửi); success log. |
| 20 | NestJS, PostgreSQL, Next.js, Groq | KPI + biểu đồ; lấy profile mới nhất/lead; giải thích AI; login manager/admin; giới hạn dữ liệu theo JWT organization; retry AI hữu hạn. |
| 21 | n8n, PostgreSQL, Gmail, Sales Workspace | MỚI: hàng đợi follow-up báo giá đã thực sự gửi và có đồng ý; 72h mặc định; bỏ qua khách đã phản hồi; claim khóa, kiểm tra lại trước send, log + outbox; UI xác nhận gửi/hủy nhắc. |
| 22 | n8n, Groq, PostgreSQL | History 90 ngày, luân phiên batch 50; LOW/MEDIUM/HIGH; validation số; script giữ chân tiếng Việt; cập nhật profile, tạo task + outbox, log trong một transaction; UI xem script. |
| 23 | Next.js/Tailwind, NestJS, JWT/bcrypt, Groq | Auth, list khách hàng, duyệt/từ chối; AI Next Best Action; ghi outbox quyết định; UI followups và retention; liên kết dashboard. |
| 24 | n8n, Gmail, PostgreSQL, NestJS | Log n8n error và API 5xx, correlation, severity; backend alert queue, email cảnh báo, SQL parameter hóa; hoạt động khi Core API hỏng; safe AI retry tại workflow nguồn/backend. |

WF19/21/22 ghi atomic outbox qua SQL thay vì POST riêng lẻ để tránh mất event khi lưu DB thành công nhưng API hỏng. WF-24 phân loại lỗi sau khi retry nguồn kết thúc, không replay toàn workflow một cách mù quáng. Số node khác quy ước 12 node vì gộp SQL transaction thành một node; các bước nghiệp vụ có thật, không thêm node rỗng. Nếu thầy yêu cầu đúng 12 node cho mọi export, cần thống nhất lại với nhóm; WF20/23 là web features, không phải file n8n.

## 2. Chạy bản độc lập (khuyên dùng cho demo)

1. Giải nén ZIP ra một thư mục mới. Giữ nguyên repo cũ.
2. Nếu đang có container cũ dùng 3000/3001/5678, vào **thư mục repo cũ** chạy `docker compose stop` (không down -v, không xóa volume). Chỉ làm khi muốn dùng bản độc lập.
3. Trong thư mục mới:

```bash
cp .env.example .env
chmod 600 .env
nano .env
```

Điền GROQ_API_KEY thật của bạn. Thiết lập POSTGRES_PASSWORD trước khi tạo DB mới nếu muốn đổi mặc định dev. Các secret JWT/INTERNAL/N8N bỏ trống sẽ được sinh ngẫu nhiên. Không chia sẻ file .env.

```bash
bash scripts/configure-khoa.sh
bash scripts/create-demo-user.sh
bash scripts/create-demo-user.sh
bash scripts/seed-demo.sh
```

Lần tạo user thứ nhất: email sale.demo@ai-sales.local, role sale, mật khẩu tự chọn >=12 ký tự.
Lần thứ hai: email manager.demo@ai-sales.local, role manager, mật khẩu tự chọn.
Trong bản repo nhóm, chỉ admin được duyệt/từ chối theo chính sách main; manager xem dashboard, sale xem danh sách và tạo follow-up.
Nếu đã có dữ liệu cũ, script tạo user có thể cập nhật mật khẩu/role của email bạn nhập; không chạy bừa với tài khoản thật.
Seed demo yêu cầu email do bạn sở hữu. Không gửi mail tại bước seed.

- WF20: http://localhost:3001/dashboard (đăng nhập manager).
- WF23: http://localhost:3001/login (đăng nhập sale) -> /sales.
- WF19/21/22/24: http://localhost:5678.
- Backend: http://localhost:3000/api/v1/health.

## 3. Import n8n

Trong giao diện n8n, tạo credential PostgreSQL (host postgres, port 5432, database/user/password từ .env), Gmail OAuth2 (hộp thư chuyên dụng thử nghiệm), Groq Bearer Auth (Groq key của bạn). Không đưa secret vào JSON workflow.
Import bốn JSON trong n8n/workflows. Import WF24 trước từ .n8n-local (bản đã cấu hình email), hoặc đặt email nhận cảnh báo ở node Prepare Alert khi import JSON gốc; chọn WF24 tại Settings -> Error workflow của WF19,21,22 (import UI có thể đổi workflow ID).
Gắn credential cho từng node. Mặc định workflow active=false, không tự kích hoạt.
WF19 có bộ lọc sender cũ để an toàn demo; đổi thành địa chỉ email thử nghiệm của bạn hoặc bộ lọc INBOX/label dành riêng cho khách hàng để nhận phản hồi đúng phạm vi. Không cấp quyền cho inbox cá nhân chứa thông tin nhạy cảm không liên quan.

WF21: kiểm tra chính sách đồng ý nhận email của khách trước khi bật. Không bật trên dữ liệu thật khi chưa test. Nhân viên vào /sales → Đề xuất AI & Chăm sóc khách hàng để xác nhận các báo giá thực sự đã gửi; WF16 dùng bảng quotations riêng không có trong schema chung của bản nguồn, nên không giả định Slack approval = gửi báo giá. Hệ thống chỉ theo dõi approvals đã duyệt có liên kết lead (entity_id, payload.lead_id/leadId hoặc customer_email/email khớp duy nhất). Tích hợp chính thức WF14/16 phải thống nhất mapping với Đức/Bảo và gọi sales-actions/approved/:id/sent sau khi gửi thành công hoặc nhân viên xác nhận như UI.

## 4. Test tự động và demo

```bash
node --test tests/workflows.test.cjs
bash scripts/test-khoa.sh
```

9 test Node kiểm tra JSON Connections/expressions, chuẩn hóa input, bốn intent, ngưỡng churn, no automatic retry Gmail, phân loại lỗi. Test DB trong transaction rollback, không gửi email thật. Typecheck và health cần Docker đã build.

| WF | Thao tác | Kết quả mong đợi |
|---|---|---|
| 19 | Dùng một email thử nghiệm gửi 4 mail riêng: hỏi giá; khiếu nại; đồng ý; lời chào khác. Mỗi email có subject riêng. Execute/publish cho hộp thư thử nghiệm. | 4 intent đúng theo AI; Gmail Draft, không Sent. Cùng message ID chạy lại không có draft trùng. |
| 20 | Đăng nhập quản lý; mở /dashboard; bấm Phân tích bằng AI. | KPI/2 chart từ PostgreSQL; 3 mục phân tích AI; sale thường không truy cập dữ liệu quản lý. |
| 21 | Đăng nhập admin duyệt báo giá demo; thực sự gửi báo giá cho địa chỉ demo; xác nhận gửi và đồng ý follow-up; chỉnh thời hạn của đúng bản ghi demo như dưới. Execute Workflow. | Một mail nhắc, trạng thái sent, log + event. Execute lại không gửi trùng. Nếu khách có inbound sau sent_at, trạng thái cancelled. |
| 22 | Seed khiếu nại rồi Execute; xem Parse AI Result, task và /sales. | Score trong [0,100]; HIGH/MEDIUM có task kèm retention_script; LOW chỉ cập nhật; không lặp pending task cùng loại. |
| 23 | Login sale, search, bấm Phân tích bằng AI. Đăng nhập admin để duyệt một báo giá và từ chối một báo giá khác. | AI chỉ đề xuất lead trong tổ chức; đổi pending đúng một lần; lưu approved_by, timestamp, outbox; logout/đăng nhập lại. |
| 24 | Tạo workflow test chỉ gồm Manual/Schedule Trigger và Stop And Error (message "503 timeout demo"), gắn error workflow WF24. Để kiểm tra Error Trigger thật, sử dụng execution tự động (Schedule) rồi tắt test workflow sau 1 lần. | workflow_runs failed + event và Gmail alert; retryable/high, test lỗi 401 critical; retry thực hiện ở HTTP Groq nguồn 3 lần. |

Để test WF21 thật nhanh, sau xác nhận gửi tại UI, lấy **ID followup cụ thể** bằng:
```bash
docker compose exec -T postgres psql -U sales_agent -d ai_sales_agent -c "SELECT id,recipient,status,due_at FROM quote_followups;"
```
Trong psql (chỉ bản ghi demo đã xác nhận):
```sql
UPDATE quote_followups SET due_at=now()-interval '1 minute'
WHERE id='THAY_ID_FOLLOWUP_DEMO'::uuid AND status='pending';
-- Chỉ bật khi database thử nghiệm riêng, đã kiểm tra tất cả pending là email của bạn:
UPDATE sales_workflow_config SET followup_enabled=true WHERE singleton;
```
Execute WF21. Sau test tắt:
```sql
UPDATE sales_workflow_config SET followup_enabled=false WHERE singleton;
```
Không sửa sent_at và không bật gửi hàng loạt trên DB dùng chung. Nếu Gmail gửi thành công nhưng DB không ghi nhận, trạng thái sending/needs_review KHÔNG tự gửi lại: đối chiếu Gmail Sent trước khi xử lý.

## 5. Nâng cấp repo nhóm đang chạy

- Không giải nén đè trực tiếp repo có thay đổi. Tạo nhánh mới từ main sau `git fetch`; kiểm tra diff với source trong ZIP, hợp nhất các file api/web liên quan, 4 export n8n, migration 004 và scripts/tests. Giữ các file/workflow của người khác, tránh commit .env.
- Bản này là snapshot tích hợp, không phải checkout Git mới nhất. Có thể có thay đổi đồng đội sau ngày lưu ZIP; cần review conflict. Không thay đổi volume cũ. Sao lưu DB trước khi chạy migration.
- `003_user_credentials.sql` và `004_khoa_workflows.sql` chạy được trên DB có dữ liệu cũ; Docker chỉ tự chạy init file lần đầu. Dùng configure script hoặc psql để apply từng file.
- GitHub CI hiện dùng npm install. package.json web đã sửa phần Tailwind bị thiếu trong snapshot; lock web cũ không có dependency Tailwind đầy đủ. Tại máy cho phép mạng npm, chạy `npm install` trong apps/web để cập nhật package-lock trước commit; Dockerfile cũng chạy npm install. Nếu dùng phiên bản thư viện khác, giữ các version repo đang dùng và kiểm thử lại.
- Nếu không cài node/npm trên máy, chạy npm install trong container: `docker compose run --rm --no-deps -v "$PWD/apps/web:/app" web npm install --package-lock-only` sau khi có image web. Review lock trước commit.
- Thiết lập public deployment: HTTPS, SESSION_COOKIE_SECURE=true, SALES_APP_ORIGIN đúng, bind/network firewall phù hợp; local mặc định chỉ 127.0.0.1.
- WF24 chỉ ghi lỗi của workflow đã gán error handler và lỗi 5xx NestJS. Lỗi DB/Nest tắt hoàn toàn còn cần hệ thống giám sát hạ tầng khác; DB offline sẽ ghi container log và WF24 fallback Gmail nếu n8n còn chạy. Không gửi lại Gmail mù quáng.

## 6. Trạng thái xác minh

Đã chạy 9/9 test JavaScript workflow và kiểm tra cấu trúc YAML + shell syntax; kiểm tra mã tĩnh các file TS/SQL. Môi trường tạo bản này không có Docker/PostgreSQL, npm package cache không đủ và không truy cập registry npm để build. Vì vậy chưa chạy test DB, NestJS/Next build, Gmail/Groq thật cho bản mới; không tuyên bố 100% production-ready. Hãy chạy scripts/test-khoa.sh và 6 demo ở trên trên ThinkPad.

## 7. Tích hợp PR #69 với main (25/12/2026)

- Giữ giao diện và 10 tab Sales của main; bổ sung tab Đề xuất AI & Chăm sóc khách hàng (WF21–23).
- Giữ quyền admin-only duyệt báo giá theo main; manager/admin truy cập Dashboard theo JWT.
- Giữ Gemini, Groq (model configurable/retry) và fallback SQL có nhãn rõ. Credentials của n8n vẫn cần cấu hình riêng.
- Giữ Docker mount workflow, voice service, biến môi trường và package lock main. Với VPS: cấu hình BIND_HOST theo hạ tầng, HTTPS, SESSION_COOKIE_SECURE=true và SALES_APP_ORIGIN phù hợp. .env.example để trống secret; script cấu hình/deploy chỉ sinh secret còn thiếu. Không thay N8N_ENCRYPTION_KEY đang dùng.
- WF14/16 dùng bảng quotations riêng; không tự ánh xạ approval/consent nếu chưa thống nhất với nhóm. Follow-up chỉ lên lịch trên bản ghi approvals đã duyệt, liên kết lead duy nhất và xác nhận thực sự đã gửi.
- Không chạy lại seed demo hoặc nhập đè workflow đang dùng trên DB nhóm nếu chưa backup và thống nhất. Bản export WF19/21/22/24 mặc định inactive, cần kiểm thử rồi publish ở instance thử nghiệm.
- Sau merge, chạy Docker build và test trên máy riêng trước khi nhóm merge PR.
