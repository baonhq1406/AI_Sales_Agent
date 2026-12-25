'use client';

import { useState } from 'react';
import CustomerList from './CustomerList';
import ApprovalList from './ApprovalList';
import CallLogList from './CallLogList';
import WorkflowConsole from './WorkflowConsole';
import OcrScanner from './OcrScanner';

type UserProfile = {
  id?: string;
  role?: string;
  displayName?: string;
  email?: string;
};

export default function SalesDashboard({
  currentUser,
}: {
  currentUser?: UserProfile | null;
}) {
  const [customerCount, setCustomerCount] = useState<number | null>(null);
  const [, setHotLeadCount] = useState<number | null>(null);
  const [approvalCount, setApprovalCount] = useState<number | null>(null);
  const [callCount, setCallCount] = useState<number | null>(null);

  const [activeTab, setActiveTab] = useState<'workflows' | 'leads' | 'calls' | 'approvals' | 'ocr'>('workflows');

  const tabs = [
    {
      id: 'workflows' as const,
      title: 'Tổng đài & Tác tử AI',
      count: 'WF-01..04',
    },
    {
      id: 'leads' as const,
      title: 'Khách hàng 360',
      count: customerCount !== null ? String(customerCount) : null,
    },
    {
      id: 'calls' as const,
      title: 'Nhật ký cuộc gọi',
      count: callCount !== null ? String(callCount) : null,
    },
    {
      id: 'approvals' as const,
      title: 'Phê duyệt báo giá',
      count: approvalCount !== null && approvalCount > 0 ? String(approvalCount) : null,
    },
    {
      id: 'ocr' as const,
      title: 'Quét tài liệu OCR',
      count: 'WF-10',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <div className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
              Sales Workspace
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Điều hành tổng đài Voice AI, quản trị hồ sơ khách hàng và phê duyệt báo giá.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            <span>Voice AI · pgvector RAG đang trực tuyến</span>
          </div>
        </div>

        {/* Underline Tab Bar (Linear / Stripe style) */}
        <div className="border-b border-zinc-200 overflow-x-auto no-scrollbar">
          <nav className="-mb-px flex items-center gap-6" aria-label="Phân hệ làm việc">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 whitespace-nowrap border-b-2 py-3 text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'border-[#0052cc] text-[#0052cc]'
                      : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-[#0a2540]'
                  }`}
                >
                  <span>{tab.title}</span>
                  {tab.count && (
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[11px] tabular-nums ${
                        isActive
                          ? 'bg-blue-50 text-[#0052cc]'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Tab Panels */}
      <div className={activeTab === 'workflows' ? 'block animate-tab-pane' : 'hidden'}>
        <WorkflowConsole currentUser={currentUser} />
      </div>

      <div className={activeTab === 'leads' ? 'block animate-tab-pane' : 'hidden'}>
        <CustomerList
          onCountChange={setCustomerCount}
          onHotLeadCountChange={setHotLeadCount}
        />
      </div>

      <div className={activeTab === 'calls' ? 'block animate-tab-pane' : 'hidden'}>
        <CallLogList onCountChange={setCallCount} />
      </div>

      <div className={activeTab === 'approvals' ? 'block animate-tab-pane' : 'hidden'}>
        <ApprovalList currentUser={currentUser} onCountChange={setApprovalCount} />
      </div>

      <div className={activeTab === 'ocr' ? 'block animate-tab-pane' : 'hidden'}>
        <OcrScanner />
      </div>
    </div>
  );
}
