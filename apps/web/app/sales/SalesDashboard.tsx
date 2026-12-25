'use client';

import { useState } from 'react';
import CustomerList from './CustomerList';
import ApprovalList from './ApprovalList';
import { NextBestActions, FollowupsAndRetention } from './SalesActions';
import CallLogList from './CallLogList';
import WorkflowConsole from './WorkflowConsole';
import OcrScanner from './OcrScanner';
import KnowledgeBase from './KnowledgeBase';
import CompetitorMonitor from './CompetitorMonitor';
import MultilingualDesk from './MultilingualDesk';
import RevenueOpsStudio from './RevenueOpsStudio';
import MeetingRenewalHub from './MeetingRenewalHub';

type UserProfile = {
  id?: string;
  role?: string;
  displayName?: string;
  email?: string;
};

type TabId =
  | 'workflows'
  | 'leads'
  | 'calls'
  | 'approvals'
  | 'knowledge'
  | 'ocr'
  | 'competitors'
  | 'translate'
  | 'revenue'
  | 'meetings'
  | 'retention';

export default function SalesDashboard({
  currentUser,
}: {
  currentUser?: UserProfile | null;
}) {
  const [customerCount, setCustomerCount] = useState<number | null>(null);
  const [, setHotLeadCount] = useState<number | null>(null);
  const [approvalCount, setApprovalCount] = useState<number | null>(null);
  const [approvalRefreshKey, setApprovalRefreshKey] = useState<number>(0);
  const [callCount, setCallCount] = useState<number | null>(null);

  const [activeTab, setActiveTab] = useState<TabId>('workflows');

  const tabs: { id: TabId; title: string; count: string | null }[] = [
    { id: 'workflows', title: 'Tổng đài Voice AI', count: null },
    { id: 'leads', title: 'Khách hàng 360', count: customerCount !== null ? String(customerCount) : null },
    { id: 'calls', title: 'Lịch sử cuộc gọi', count: callCount !== null ? String(callCount) : null },
    {
      id: 'approvals',
      title: 'Phê duyệt báo giá',
      count: approvalCount !== null && approvalCount > 0 ? String(approvalCount) : null,
    },
    { id: 'knowledge', title: 'Kho tri thức', count: null },
    { id: 'ocr', title: 'Quét tài liệu', count: null },
    { id: 'competitors', title: 'Phân tích đối thủ', count: null },
    { id: 'translate', title: 'Đa ngôn ngữ', count: null },
    { id: 'revenue', title: 'Chấm điểm & CRM', count: null },
    { id: 'retention', title: 'Chăm sóc & Giữ chân', count: null },
    { id: 'meetings', title: 'Họp & Gia hạn HĐ', count: null },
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
          <nav className="-mb-px flex items-center gap-6" aria-label="Phân hệ làm việc">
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
          <WorkflowConsole
            currentUser={currentUser}
            onApprovalCreated={() => setApprovalRefreshKey((k) => k + 1)}
            onOpenApprovals={() => {
              setApprovalRefreshKey((k) => k + 1);
              setActiveTab('approvals');
            }}
          />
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
          <ApprovalList
            key={approvalRefreshKey}
            currentUser={currentUser}
            onCountChange={setApprovalCount}
          />
        </div>

        <div className={activeTab === 'ocr' ? 'block animate-tab-pane' : 'hidden'}>
          <OcrScanner />
        </div>

        <div className={activeTab === 'knowledge' ? 'block animate-tab-pane' : 'hidden'}>
          <KnowledgeBase />
        </div>

        <div className={activeTab === 'translate' ? 'block animate-tab-pane' : 'hidden'}>
          <MultilingualDesk />
        </div>

        <div className={activeTab === 'competitors' ? 'block animate-tab-pane' : 'hidden'}>
          <CompetitorMonitor />
        </div>

        <div className={activeTab === 'revenue' ? 'block animate-tab-pane' : 'hidden'}>
          <RevenueOpsStudio />
        </div>

        <div className={activeTab === 'retention' ? 'block animate-tab-pane space-y-6' : 'hidden'}>
          <NextBestActions />
          <FollowupsAndRetention refreshKey={approvalCount} />
        </div>

        <div className={activeTab === 'meetings' ? 'block animate-tab-pane' : 'hidden'}>
          <MeetingRenewalHub />
        </div>
      </div>
    </div>
  );
}
