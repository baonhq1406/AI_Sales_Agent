import { NextRequest, NextResponse } from 'next/server';
import { getSalesAppOrigin } from '@/lib/config';
type Context={params:Promise<{path:string[]}>};
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
async function proxy(request:NextRequest,context:Context,method:'GET'|'POST'){
  const token=request.cookies.get('sale_session')?.value;
  if(!token)return NextResponse.json({error:'Bạn cần đăng nhập'},{status:401});
  const apiKey=process.env.INTERNAL_API_KEY;
  if(!apiKey)return NextResponse.json({error:'API chưa cấu hình'},{status:503});
  const {path}=await context.params;
  const valid=method==='GET'?path.length===1&&['recommendations','approved','retention'].includes(path[0]):
    path.length===3&&uuid.test(path[1])&&((path[0]==='approved'&&path[2]==='sent')||(path[0]==='followups'&&path[2]==='cancel'));
  if(!valid)return NextResponse.json({error:'Không tìm thấy'},{status:404});
  if(method==='POST'&&request.headers.get('origin')!==getSalesAppOrigin())
    return NextResponse.json({error:'Nguồn yêu cầu không hợp lệ'},{status:403});
  try{
    const res=await fetch((process.env.INTERNAL_API_URL||'http://api:3000/api/v1')+'/sales-actions/'+path.join('/'),{
      method,headers:{'x-api-key':apiKey,Authorization:`Bearer ${token}`,'Content-Type':'application/json'},
      ...(method==='POST'?{body:await request.text()}:{}),cache:'no-store',signal:AbortSignal.timeout(40000)
    });
    return NextResponse.json(await res.json(),{status:res.status});
  }catch{return NextResponse.json({error:'Không thể kết nối hệ thống'},{status:502});}
}
export function GET(r:NextRequest,c:Context){return proxy(r,c,'GET');}
export function POST(r:NextRequest,c:Context){return proxy(r,c,'POST');}
