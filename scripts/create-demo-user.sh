#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
read -rp 'Email (sale.demo@ai-sales.local hoặc manager.demo@ai-sales.local): ' email
read -rp 'Role (sale/manager): ' role
[[ "$role" == sale || "$role" == manager ]] || { echo 'Role không hợp lệ';exit 1; }
read -rsp 'Mật khẩu mới (ít nhất 12 ký tự; không in): ' password;echo
[[ ${#password} -ge 12 ]] || { echo 'Mật khẩu quá ngắn';exit 1; }
# Pass credentials over stdin; not in command args or shell history.
printf '%s\n%s\n%s\n' "$email" "$role" "$password" | docker compose exec -T api node -e '
const fs=require("fs"), bcrypt=require("bcryptjs"),{Client}=require("pg");
const [email,role,password]=fs.readFileSync(0,"utf8").split("\n");
(async()=>{const db=new Client({connectionString:process.env.DATABASE_URL});await db.connect();try{
 await db.query("BEGIN");
 const org=await db.query("SELECT organization_id FROM sales_workflow_config");
 if(org.rowCount!==1)throw Error("Run configure-khoa.sh first");
 const x=await db.query("INSERT INTO users(organization_id,email,display_name,role) VALUES($1,$2,$3,$4) ON CONFLICT(organization_id,email) DO UPDATE SET role=excluded.role RETURNING id",[org.rows[0].organization_id,email.toLowerCase(),role==="sale"?"Demo Sale":"Demo Manager",role]);
 await db.query("INSERT INTO user_credentials(user_id,password_hash) VALUES($1,$2) ON CONFLICT(user_id) DO UPDATE SET password_hash=excluded.password_hash,updated_at=now()",[x.rows[0].id,await bcrypt.hash(password,12)]);
 await db.query("COMMIT");console.log("Đã tạo/cập nhật tài khoản:",email,role);
 }catch(e){await db.query("ROLLBACK");throw e}finally{await db.end()}})().catch(e=>{console.error(e.message);process.exitCode=1});
'
unset password
