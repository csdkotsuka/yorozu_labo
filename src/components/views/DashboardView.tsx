import React, { useMemo } from 'react';
import {
  Receipt,
  AlertCircle,
  Clock,
  MessageSquareText,
  Package,
  ArrowRight,
  TrendingUp,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import type { PageId, PortalState } from '../../types';
import {
  calcInvoiceTotals,
  formatCurrency,
  formatHoursMinutes,
} from '../../utils/format';
import { TechBadge, TechGuideCallout } from '../TechBadge';

interface DashboardViewProps {
  state: PortalState;
  techGuideEnabled: boolean;
  onNavigate: (page: PageId) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  techGuideEnabled,
  onNavigate,
}) => {
  const pendingExpenses = state.expenses.filter((e) => e.status === '未承認');
  const unpaidInvoices = state.invoices.filter(
    (i) => i.docType === '請求書' && (i.status === '送付済' || i.status === '期限超過'),
  );
  const overdueInvoices = state.invoices.filter((i) => i.status === '期限超過');
  const unpaidAmount = unpaidInvoices.reduce(
    (sum, inv) => sum + calcInvoiceTotals(inv.items).total,
    0,
  );
  const overdueAmount = overdueInvoices.reduce(
    (sum, inv) => sum + calcInvoiceTotals(inv.items).total,
    0,
  );

  // Sum latest date logs as "本日の累計作業時間"
  const latestLogDate = useMemo(() => {
    if (state.workLogs.length === 0) return '2026-12-21';
    return [...state.workLogs].sort((a, b) => b.date.localeCompare(a.date))[0].date;
  }, [state.workLogs]);

  const todayWorkSeconds = state.workLogs
    .filter((w) => w.date === latestLogDate)
    .reduce((sum, w) => sum + w.durationSeconds, 0);

  const openInquiries = state.inquiries.filter((i) => i.status === '未対応');
  const lowStockItems = state.inventory.filter(
    (i) => i.currentStock < i.threshold,
  );

  const summaryCards: {
    title: string;
    value: string;
    sub: string;
    icon: React.ComponentType<{ className?: string }>;
    target: PageId;
    accent: string;
    iconBg: string;
    alert?: boolean;
  }[] = [
    {
      title: '未承認の経費件数',
      value: `${pendingExpenses.length} 件`,
      sub: `合計 ${formatCurrency(pendingExpenses.reduce((s, e) => s + e.amount, 0))}`,
      icon: Receipt,
      target: 'expenses',
      accent: pendingExpenses.length > 0 ? 'border-amber-200 hover:border-amber-400' : 'border-slate-200 hover:border-teal-400',
      iconBg: 'bg-amber-50 text-amber-600',
    },
    {
      title: '未入金・期限超過の請求額',
      value: formatCurrency(unpaidAmount),
      sub:
        overdueInvoices.length > 0
          ? `うち期限超過 ${overdueInvoices.length}件（${formatCurrency(overdueAmount)}）`
          : '期限超過はありません',
      icon: AlertCircle,
      target: 'invoices',
      accent: overdueInvoices.length > 0 ? 'border-rose-200 hover:border-rose-400' : 'border-slate-200 hover:border-teal-400',
      iconBg: overdueInvoices.length > 0 ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600',
      alert: overdueInvoices.length > 0,
    },
    {
      title: '本日の累計作業時間',
      value: formatHoursMinutes(todayWorkSeconds),
      sub: `ログ基準日: ${latestLogDate}`,
      icon: Clock,
      target: 'tasks',
      accent: 'border-slate-200 hover:border-teal-400',
      iconBg: 'bg-teal-50 text-teal-600',
    },
    {
      title: '未対応の問い合わせ件数',
      value: `${openInquiries.length} 件`,
      sub: `うち優先度「高」 ${openInquiries.filter((i) => i.priority === '高').length}件`,
      icon: MessageSquareText,
      target: 'crm',
      accent: openInquiries.length > 0 ? 'border-sky-200 hover:border-sky-400' : 'border-slate-200 hover:border-teal-400',
      iconBg: 'bg-sky-50 text-sky-600',
    },
    {
      title: '発注アラートの備品数',
      value: `${lowStockItems.length} 品目`,
      sub: `承認待ち発注 ${state.orders.filter((o) => o.status === '承認待ち').length}件`,
      icon: Package,
      target: 'inventory',
      accent: lowStockItems.length > 0 ? 'border-rose-200 hover:border-rose-400' : 'border-slate-200 hover:border-teal-400',
      iconBg: lowStockItems.length > 0 ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600',
      alert: lowStockItems.length > 0,
    },
  ];

  // Work hours by category chart data
  const categoryData = useMemo(() => {
    const map = new Map<string, number>();
    for (const log of state.workLogs) {
      map.set(log.category, (map.get(log.category) ?? 0) + log.durationSeconds / 3600);
    }
    return Array.from(map.entries()).map(([name, hours]) => ({
      name,
      hours: Number(hours.toFixed(1)),
    }));
  }, [state.workLogs]);

  return (
    <div className="space-y-6">
      <TechGuideCallout
        show={techGuideEnabled}
        title="全社ダッシュボードのデータ集約と配信"
        items={[
          {
            service: 'supabase',
            note: '各テーブル（経費・請求・工数・CRM・在庫）をリアルタイム集計ビューで取得。社員ごとに閲覧権限（RLS）を制御。',
          },
          {
            service: 'cloudflare',
            note: 'Pages で高速配信し、Zero Trust（Access）で社内メールアドレスを持つメンバーのみアクセス可能に保護。',
          },
          {
            service: 'github',
            note: 'コード変更を main ブランチへ push すると Cloudflare Pages へ自動ビルド＆反映。',
          },
        ]}
      />

      {/* Welcome Banner */}
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-900 via-blue-900 to-teal-800 p-5 sm:p-6 text-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-teal-100">
              <Calendar className="h-3 w-3" />
              <span>2026年12月21日（月）｜DXセミナー実演モード</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight">
              おはようございます、田中 健太さん
            </h2>
            <p className="text-xs sm:text-sm text-blue-100/90 max-w-2xl">
              株式会社よろず支援ラボの本日の業務状況です。各カードをクリックすると該当の管理画面へ直接移動できます。
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('architecture')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/25 transition-colors cursor-pointer border border-white/20"
            >
              <span>システム構成図を見る</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 5 Summary KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.title}
              type="button"
              onClick={() => onNavigate(card.target)}
              className={`group flex flex-col justify-between rounded-2xl border bg-white p-4 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer ${card.accent}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className={`rounded-xl p-2 ${card.iconBg}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-teal-600" />
              </div>
              <div className="mt-4">
                <div className="text-xs font-medium text-slate-500">
                  {card.title}
                </div>
                <div
                  className={`mt-1 text-xl font-bold tracking-tight ${
                    card.alert ? 'text-rose-600' : 'text-slate-900'
                  }`}
                >
                  {card.value}
                </div>
                <div className="mt-1 text-[11px] text-slate-500 leading-snug">
                  {card.sub}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Charts & Action Lists */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Work category bar chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-3">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <TrendingUp className="h-4 w-4 text-teal-600" />
                <span>業務区分別の累計作業時間</span>
                <TechBadge
                  service="supabase"
                  show={techGuideEnabled}
                  detail="work_logs テーブルを業務区分で集計（GROUP BY）。ダッシュボード表示のたびに最新データを自動反映します。"
                />
              </h3>
              <p className="text-xs text-slate-500">
                タスク・簡易日報のタイマー計測がリアルタイムに反映されます
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="text-xs font-semibold text-teal-600 hover:text-teal-700 cursor-pointer"
            >
              詳細を見る →
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                  unit="h"
                />
                <Tooltip
                  formatter={(value) => [`${value} 時間`, '作業時間']}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="hours" fill="#0d9488" radius={[6, 6, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Priority Action List */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <CheckCircle2 className="h-4 w-4 text-blue-600" />
              <span>今すぐ対応したい項目</span>
            </h3>
            <TechBadge
              service="workspace"
              show={techGuideEnabled}
              detail="実運用では Google Workspace / Gmail / Chat と連携し、期限超過や未承認を朝9時に自動通知できます。"
            />
          </div>

          <div className="space-y-2.5">
            {overdueInvoices.slice(0, 2).map((inv) => (
              <button
                key={inv.id}
                type="button"
                onClick={() => onNavigate('invoices')}
                className="flex w-full items-start gap-3 rounded-xl border border-rose-100 bg-rose-50/70 p-3 text-left hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <span className="mt-0.5 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700 shrink-0">
                  期限超過
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold text-slate-900">
                    {inv.clientName}
                  </div>
                  <div className="text-[11px] text-rose-700">
                    {inv.docNumber} ・ {formatCurrency(calcInvoiceTotals(inv.items).total)}
                  </div>
                </div>
              </button>
            ))}

            {openInquiries.slice(0, 2).map((inq) => (
              <button
                key={inq.id}
                type="button"
                onClick={() => onNavigate('crm')}
                className="flex w-full items-start gap-3 rounded-xl border border-sky-100 bg-sky-50/70 p-3 text-left hover:bg-sky-50 transition-colors cursor-pointer"
              >
                <span className="mt-0.5 rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-700 shrink-0">
                  未対応
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold text-slate-900">
                    {inq.customerName}
                  </div>
                  <div className="truncate text-[11px] text-slate-600">
                    {inq.summary}
                  </div>
                </div>
              </button>
            ))}

            {lowStockItems.slice(0, 2).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate('inventory')}
                className="flex w-full items-start gap-3 rounded-xl border border-amber-100 bg-amber-50/70 p-3 text-left hover:bg-amber-50 transition-colors cursor-pointer"
              >
                <span className="mt-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 shrink-0">
                  在庫少
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold text-slate-900">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-amber-800">
                    現在 {item.currentStock}
                    {item.unit}（基準 {item.threshold}
                    {item.unit}）
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
