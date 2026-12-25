import type { ReactNode } from 'react';
import LogoutButton from './sales/LogoutButton';

export default function WorkspaceShell({ active, children }: { active: 'dashboard' | 'sales'; children: ReactNode }) {
  const links = active === 'dashboard' ? [ ['▦','Tổng quan','/dashboard'], ['◈','Biểu đồ','#charts'], ['✦','AI Insights','#insights'], ['◎','Sales Workspace','/sales'] ] : [ ['▦','Sales Workspace','/sales'], ['✦','Đề xuất AI','#actions'], ['◎','Khách hàng','#customers'], ['▤','Phê duyệt','#approvals'], ['◷','Chăm sóc khách hàng','#followups'] ];
  return <div className="workspace"><aside className="workspace-sidebar"><a href="/" className="brand"><span className="brand-mark">✦</span><span>AI Sales<small>CUSTOMER 360</small></span></a><p className="nav-label">WORKSPACE</p><nav aria-label="Workspace">{links.map(([icon,label,href],i)=><a key={href} href={href} className={i===0?'nav-active':''}><span aria-hidden="true">{icon}</span>{label}</a>)}</nav><div className="sidebar-footer"><span className="brand-mark">AI</span><div>Sales Agent<small>Không gian làm việc</small></div></div></aside><div className="workspace-main"><header className="workspace-header"><div><span className="header-kicker">WORKSPACE /</span> {active==='dashboard'?'Analytics':'Sales'}</div><LogoutButton /></header>{children}</div></div>;
}
