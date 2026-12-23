import React, { useState } from 'react';
import {
  LayoutDashboard,
  Receipt,
  FileSpreadsheet,
  Timer,
  MessageSquareText,
  Package,
  Network,
  Menu,
  X,
  RotateCcw,
  Layers,
  ChevronRight,
  BookOpenText,
  FileCode2,
  FileDown,
} from 'lucide-react';
import type { PageId } from '../types';

export interface NavItem {
  id: PageId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  badgeColor?: string;
}

interface LayoutProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  techGuideEnabled: boolean;
  onToggleTechGuide: () => void;
  onResetData: () => void;
  counts: {
    pendingExpenses: number;
    overdueInvoices: number;
    openInquiries: number;
    lowStockItems: number;
  };
  children: React.ReactNode;
}

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: '全社ダッシュボード',
  expenses: '経費精算・領収書',
  invoices: '見積・請求・入金',
  tasks: 'タスク・日報＆工数',
  crm: '問い合わせ・顧客履歴',
  inventory: '備品在庫・発注依頼',
  architecture: 'システム構成図',
  spec: '技術仕様書（保守・AI引継ぎ）',
};

export const Layout: React.FC<LayoutProps> = ({
  currentPage,
  onNavigate,
  techGuideEnabled,
  onToggleTechGuide,
  onResetData,
  counts,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const mainNavItems: NavItem[] = [
    {
      id: 'dashboard',
      label: '全社ダッシュボード',
      shortLabel: 'ダッシュボード',
      icon: LayoutDashboard,
    },
    {
      id: 'expenses',
      label: '経費精算・領収書',
      shortLabel: '経費精算',
      icon: Receipt,
      badge: counts.pendingExpenses || undefined,
      badgeColor: 'bg-amber-100 text-amber-800',
    },
    {
      id: 'invoices',
      label: '見積・請求・入金',
      shortLabel: '見積・請求',
      icon: FileSpreadsheet,
      badge: counts.overdueInvoices || undefined,
      badgeColor: 'bg-rose-100 text-rose-700',
    },
    {
      id: 'tasks',
      label: 'タスク・日報＆工数',
      shortLabel: 'タスク・工数',
      icon: Timer,
    },
    {
      id: 'crm',
      label: '問い合わせ・顧客履歴',
      shortLabel: '顧客対応',
      icon: MessageSquareText,
      badge: counts.openInquiries || undefined,
      badgeColor: 'bg-sky-100 text-sky-700',
    },
    {
      id: 'inventory',
      label: '備品在庫・発注依頼',
      shortLabel: '備品・発注',
      icon: Package,
      badge: counts.lowStockItems || undefined,
      badgeColor: 'bg-rose-100 text-rose-700',
    },
  ];

  const handleNavClick = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  const pageTitle = PAGE_TITLES[currentPage];

  const SidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      {/* Brand Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <img
            src={`${import.meta.env.BASE_URL}logo.png`}
            alt="株式会社よろず支援ラボ ロゴ"
            className="h-full w-full object-contain p-0.5"
          />
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-bold tracking-tight text-slate-900">
            株式会社よろず支援ラボ
          </div>
          <div className="text-xs text-slate-500">社内ポータル</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {mainNavItems.map((item) => {
          const Icon = item.icon;
          const active = currentPage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-blue-600 to-teal-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  active ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'
                }`}
              />
              <span className="truncate flex-1 text-left">{item.label}</span>
              {item.badge !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-bold leading-none ${
                    active ? 'bg-white/25 text-white' : item.badgeColor
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Architecture Link & Demo Info */}
      <div className="border-t border-slate-100 p-3 space-y-2">
        <button
          type="button"
          onClick={() => handleNavClick('architecture')}
          className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-all cursor-pointer border ${
            currentPage === 'architecture'
              ? 'border-teal-600 bg-teal-50 text-teal-800'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-teal-50/60 hover:border-teal-200'
          }`}
        >
          <Network className="h-4 w-4 shrink-0 text-teal-600" />
          <span className="truncate flex-1">システム構成図</span>
          <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={() => handleNavClick('spec')}
          className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-all cursor-pointer border ${
            currentPage === 'spec'
              ? 'border-blue-600 bg-blue-50 text-blue-900'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-blue-50/60 hover:border-blue-200'
          }`}
        >
          <FileCode2 className="h-4 w-4 shrink-0 text-blue-600" />
          <span className="truncate flex-1">技術仕様書</span>
          <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
        </button>

        <a
          href={`${import.meta.env.BASE_URL}prompt-page/`}
          className="flex w-full items-center gap-3 rounded-lg border border-blue-200 bg-gradient-to-r from-blue-50 to-teal-50 px-3 py-2.5 text-left text-sm font-semibold text-blue-900 shadow-xs transition-all hover:border-blue-300 hover:from-blue-100 hover:to-teal-100"
        >
          <BookOpenText className="h-4.5 w-4.5 shrink-0 text-teal-600" />
          <span className="flex-1 leading-tight">
            <span className="block">プロンプト配布ページ</span>
            <span className="block text-[10px] font-medium text-teal-700">
              セミナー参加者向けハンズオン
            </span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-blue-500" />
        </a>

        <a
          href={`${import.meta.env.BASE_URL}${encodeURIComponent('AI_システム自作実践セミナー_20270225-v2.pdf')}`}
          download="AI_システム自作実践セミナー_20270225-v2.pdf"
          className="flex w-full items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-left text-sm font-semibold text-slate-800 shadow-xs transition-all hover:border-teal-300 hover:bg-teal-50/60"
        >
          <FileDown className="h-4.5 w-4.5 shrink-0 text-teal-600" />
          <span className="flex-1 leading-tight">
            <span className="block">セミナー資料（PDF）</span>
            <span className="block text-[10px] font-medium text-slate-500">
              ダウンロード（約6.2MB）
            </span>
          </span>
        </a>

        <div className="flex items-center justify-end px-1">
          <button
            type="button"
            onClick={onResetData}
            className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
            title="サンプルデータを初期状態に戻す"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>データ初期化</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 max-w-[82vw] shadow-2xl">
            <div className="absolute right-2 top-3 z-10">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        {/* Top Header */}
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              aria-label="メニューを開く"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="truncate text-xl font-bold tracking-tight text-slate-900">
              {pageTitle}
            </h1>
          </div>

          {/* Right controls: Tech Guide Toggle */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleTechGuide}
              role="switch"
              aria-checked={techGuideEnabled}
              className={`group flex items-center gap-2.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                techGuideEnabled
                  ? 'border-teal-500 bg-teal-50 text-teal-800 shadow-xs ring-2 ring-teal-500/20'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <Layers
                className={`h-4 w-4 ${
                  techGuideEnabled ? 'text-teal-600' : 'text-slate-400'
                }`}
              />
              <span>技術構成ガイド</span>
              <span
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                  techGuideEnabled ? 'bg-teal-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                    techGuideEnabled ? 'translate-x-4.5' : 'translate-x-1'
                  }`}
                />
              </span>
            </button>

            <div className="hidden md:flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-teal-500 text-xs font-bold text-white">
                大
              </div>
              <div className="leading-tight">
                <div className="text-xs font-semibold text-slate-800">大塚和宏</div>
                <div className="text-[10px] text-slate-500">管理者（デモ）</div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          <div className="mx-auto max-w-7xl animate-fade-in" key={currentPage}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
