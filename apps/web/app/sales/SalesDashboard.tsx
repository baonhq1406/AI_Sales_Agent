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
      title: 'Tổng đài & Trợ lý bán hàng',
      count: null as string | null,
    },
    {
      id: 'leads' as const,
      title: 'Khách hàng 360',
      count: customerCount !== null ? String(customerCount) : null,
    },
    {
      id: 'calls' as const,
      title: 'Lịch sử cuộc gọi',
      count: callCount !== null ? String(callCount) : null,
    },
    {
      id: 'approvals' as const,
      title: 'Phê duyệt báo giá',
      count: approvalCount !== null && approvalCount > 0 ? String(approvalCount) : null,
    },
    {
      id: 'ocr' as const,
      title: 'Quét tài liệu & Danh thiếp',
      count: null as string | null,
    },
  ];

  return (
    <div>
      {/* Workspace Header */}
      <div className="border-b border-slate-200/80 px-6 pt-8 sm:px-10">
        <div className="flex flex-col gap-1 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-[-0.025em] text-[#020617]">
              Sales Workspace
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Điều hành tổng đài Voice AI, quản trị hồ sơ khách hàng và phê duyệt báo giá.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600 self-start sm:self-auto">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            <span>Tổng đài trực tuyến</span>
          </div>
        </div>

        {/* Clean Underline Tab Bar */}
        <div className="overflow-x-auto no-scrollbar">
          <nav className="-mb-px flex items-center gap-7" aria-label="Phân hệ làm việc">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 whitespace-nowrap border-b-2 py-3 text-[13px] font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'border-[#0369a1] text-[#0369a1]'
                      : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-[#0f172a]'
                  }`}
                >
                  <span>{tab.title}</span>
                  {tab.count && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] tabular-nums ${
                        isActive
                          ? 'bg-[#f0f9ff] text-[#0369a1]'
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
      <div className="p-6 sm:p-10 bg-[#f8fafc]/40">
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
    </div>
  );
}
