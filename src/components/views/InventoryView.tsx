import React, { useState } from 'react';
import {
  AlertTriangle,
  ShoppingCart,
  CheckCircle2,
  Package,
  Truck,
  Check,
} from 'lucide-react';
import type { InventoryItem, OrderStatus, PurchaseOrder } from '../../types';
import { TEAM_MEMBERS } from '../../data/initialData';
import { formatCurrency, todayStr } from '../../utils/format';
import { TechBadge, TechGuideCallout } from '../TechBadge';

interface InventoryViewProps {
  inventory: InventoryItem[];
  orders: PurchaseOrder[];
  techGuideEnabled: boolean;
  onRequestOrder: (order: Omit<PurchaseOrder, 'id'>) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
}

const ORDER_STATUS_BADGE: Record<OrderStatus, string> = {
  承認待ち: 'bg-amber-50 text-amber-800 border-amber-200',
  発注済: 'bg-blue-50 text-blue-700 border-blue-200',
  納品済: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export const InventoryView: React.FC<InventoryViewProps> = ({
  inventory,
  orders,
  techGuideEnabled,
  onRequestOrder,
  onUpdateOrderStatus,
}) => {
  const [requester, setRequester] = useState<string>(TEAM_MEMBERS[1]);
  const [onlyAlerts, setOnlyAlerts] = useState(false);

  const visibleItems = onlyAlerts
    ? inventory.filter((i) => i.currentStock < i.threshold)
    : inventory;

  const alertCount = inventory.filter((i) => i.currentStock < i.threshold).length;

  const handleQuickOrder = (item: InventoryItem) => {
    const orderQty = Math.max(item.threshold * 2 - item.currentStock, 2);
    onRequestOrder({
      itemId: item.id,
      itemName: item.name,
      quantity: orderQty,
      unit: item.unit,
      estimatedTotal: orderQty * item.unitCost,
      requester,
      date: todayStr(),
      status: '承認待ち',
      note:
        item.currentStock < item.threshold
          ? '在庫アラートによるワンクリック補充依頼'
          : '通常補充リクエスト',
    });
  };

  return (
    <div className="space-y-6">
      <TechGuideCallout
        show={techGuideEnabled}
        title="備品在庫＆ワンクリック発注の実運用構成"
        items={[
          {
            service: 'supabase',
            note: '棚卸し数としきい値を一元管理。現場のスマホからQRコード等でアクセスし、その場で発注リクエストを送信。',
          },
          {
            service: 'workspace',
            note: '発注依頼が入ると総務担当者へメール／チャット通知。承認ボタンで自動発注メール送信も可能。',
          },
          {
            service: 'cloudflare',
            note: '社内専用URLにモバイル対応Webアプリとして公開すれば、倉庫のスマホ・タブレットからアプリ感覚で利用可能。',
          },
        ]}
      />

      {/* Top Filter / Requester Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Package className="h-4 w-4 text-teal-600" />
            <span>在庫アラート一覧</span>
          </div>
          {alertCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700 border border-rose-200">
              <AlertTriangle className="h-3.5 w-3.5" />
              在庫少 {alertCount} 品目
            </span>
          )}
          <button
            type="button"
            onClick={() => setOnlyAlerts((v) => !v)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
              onlyAlerts
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {onlyAlerts ? 'アラートのみ表示中' : 'アラートのみ絞り込む'}
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500">依頼者（デモ）:</span>
          <select
            value={requester}
            onChange={(e) => setRequester(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700"
          >
            {TEAM_MEMBERS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Inventory Cards Grid (Mobile-friendly big buttons) */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {visibleItems.map((item) => {
          const isLow = item.currentStock < item.threshold;
          const ratio = Math.min((item.currentStock / (item.threshold * 2)) * 100, 100);
          return (
            <div
              key={item.id}
              className={`flex flex-col justify-between rounded-2xl border p-4 shadow-xs transition-all ${
                isLow
                  ? 'border-rose-300 bg-rose-50/40'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-slate-400">
                    {item.code}
                  </span>
                  {isLow ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">
                      <AlertTriangle className="h-3 w-3" />
                      在庫少
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="h-3 w-3" />
                      適正
                    </span>
                  )}
                </div>

                <h4 className="mt-2 text-sm font-bold text-slate-900 leading-snug">
                  {item.name}
                </h4>
                <div className="mt-1 text-[11px] text-slate-500">
                  {item.category} ・ {item.location}
                </div>

                <div className="mt-3 flex items-baseline justify-between">
                  <div>
                    <span
                      className={`text-2xl font-bold ${
                        isLow ? 'text-rose-600' : 'text-slate-900'
                      }`}
                    >
                      {item.currentStock}
                    </span>
                    <span className="ml-1 text-xs text-slate-500">{item.unit}</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    しきい値: {item.threshold}
                    {item.unit}
                  </div>
                </div>

                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isLow ? 'bg-rose-500' : 'bg-teal-500'
                    }`}
                    style={{ width: `${ratio}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleQuickOrder(item)}
                className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-colors cursor-pointer ${
                  isLow
                    ? 'bg-rose-600 text-white hover:bg-rose-700 shadow-xs'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                <ShoppingCart className="h-4 w-4" />
                <span>発注リクエスト</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Purchase Order History & Approval Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">発注依頼・承認履歴</h3>
            <TechBadge
              service="workspace"
              show={techGuideEnabled}
              detail="「承認して発注済」を押すと、実運用では購買担当と依頼者へ自動でステータス通知が飛びます。"
            />
          </div>
          <span className="text-xs text-slate-500">全 {orders.length} 件</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-5 py-3">日付</th>
                <th className="px-4 py-3">品名・メモ</th>
                <th className="px-4 py-3">依頼者</th>
                <th className="px-4 py-3 text-right">数量</th>
                <th className="px-4 py-3 text-right">概算金額</th>
                <th className="px-4 py-3">ステータス</th>
                <th className="px-5 py-3 text-right">承認操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((ord) => (
                <tr key={ord.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 text-xs text-slate-600 whitespace-nowrap">
                    {ord.date}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-800">{ord.itemName}</div>
                    {ord.note && (
                      <div className="text-xs text-slate-500">{ord.note}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700 whitespace-nowrap">
                    {ord.requester}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-slate-800 whitespace-nowrap">
                    {ord.quantity} {ord.unit}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-900 whitespace-nowrap">
                    {formatCurrency(ord.estimatedTotal)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${ORDER_STATUS_BADGE[ord.status]}`}
                    >
                      {ord.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right whitespace-nowrap">
                    {ord.status === '承認待ち' && (
                      <button
                        type="button"
                        onClick={() => onUpdateOrderStatus(ord.id, '発注済')}
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>承認（発注済へ）</span>
                      </button>
                    )}
                    {ord.status === '発注済' && (
                      <button
                        type="button"
                        onClick={() => onUpdateOrderStatus(ord.id, '納品済')}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        納品完了（在庫補充）
                      </button>
                    )}
                    {ord.status === '納品済' && (
                      <span className="text-xs text-slate-400">完了済</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
