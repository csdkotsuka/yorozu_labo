import React, { useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  Eye,
  Printer,
  X,
  FileSpreadsheet,
  AlertTriangle,
} from 'lucide-react';
import type {
  DocType,
  Invoice,
  InvoiceLineItem,
  InvoiceStatus,
} from '../../types';
import { calcInvoiceTotals, formatCurrency, todayStr } from '../../utils/format';
import { TechBadge, TechGuideCallout } from '../TechBadge';

interface InvoicesViewProps {
  invoices: Invoice[];
  techGuideEnabled: boolean;
  onAddInvoice: (invoice: Omit<Invoice, 'id'>) => void;
  onUpdateStatus: (id: string, status: InvoiceStatus) => void;
}

const STATUS_BADGE: Record<InvoiceStatus, string> = {
  作成中: 'bg-slate-100 text-slate-700 border-slate-200',
  送付済: 'bg-blue-50 text-blue-700 border-blue-200',
  入金済: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  期限超過: 'bg-rose-50 text-rose-700 border-rose-300 font-bold',
};

export const InvoicesView: React.FC<InvoicesViewProps> = ({
  invoices,
  techGuideEnabled,
  onAddInvoice,
  onUpdateStatus,
}) => {
  const [filter, setFilter] = useState<'すべて' | InvoiceStatus>('すべて');
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const [showCreate, setShowCreate] = useState(true);

  // Form state
  const [docType, setDocType] = useState<DocType>('請求書');
  const [clientName, setClientName] = useState('');
  const [clientContact, setClientContact] = useState('');
  const [projectName, setProjectName] = useState('');
  const [issueDate, setIssueDate] = useState(todayStr());
  const [dueDate, setDueDate] = useState('2027-01-31');
  const [notes, setNotes] = useState('お振込手数料は貴社にてご負担をお願いいたします。');
  const [items, setItems] = useState<InvoiceLineItem[]>([
    { id: 'new-1', name: 'DX導入支援・業務設計', quantity: 1, unitPrice: 150000 },
  ]);

  const formTotals = useMemo(() => calcInvoiceTotals(items), [items]);

  const addLineItem = () => {
    setItems((prev) => [
      ...prev,
      { id: `new-${Date.now()}`, name: '', quantity: 1, unitPrice: 0 },
    ]);
  };

  const updateLineItem = (
    id: string,
    field: keyof Omit<InvoiceLineItem, 'id'>,
    value: string,
  ) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: field === 'name' ? value : Number(value),
            }
          : item,
      ),
    );
  };

  const removeLineItem = (id: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !projectName.trim()) return;
    const prefix = docType === '見積書' ? 'EST' : 'INV';
    const seq = 130 + invoices.length;
    onAddInvoice({
      docNumber: `${prefix}-2026-${seq}`,
      docType,
      clientName: clientName.trim(),
      clientContact: clientContact.trim() || 'ご担当者様',
      projectName: projectName.trim(),
      issueDate,
      dueDate,
      status: '作成中',
      items: items.map((i) => ({ ...i, name: i.name.trim() || '一式' })),
      notes,
    });
    setClientName('');
    setClientContact('');
    setProjectName('');
    setItems([{ id: `new-${Date.now()}`, name: '', quantity: 1, unitPrice: 0 }]);
  };

  const filtered = useMemo(() => {
    if (filter === 'すべて') return invoices;
    return invoices.filter((i) => i.status === filter);
  }, [invoices, filter]);

  return (
    <div className="space-y-6">
      <TechGuideCallout
        show={techGuideEnabled}
        title="見積・請求・入金管理の実運用構成"
        items={[
          {
            service: 'supabase',
            note: '帳票ヘッダーと明細行を親子テーブルで正規化保存。採番ロックや入金履歴の監査ログも管理可能。',
          },
          {
            service: 'pdf',
            note: 'ブラウザ印刷（無料）でのPDF保存に加え、実運用ではPDF生成APIでインボイス制度対応の帳票を自動発行。',
          },
          {
            service: 'workspace',
            note: '発行したPDF請求書をワンクリックで取引先メールに添付下書き作成し、入金期限前のリマインドも自動化。',
          },
        ]}
      />

      {/* Toggle header for Create Form */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="h-5 w-5 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-900">見積書・請求書の作成</h2>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          {showCreate ? 'フォームを折りたたむ' : '新規作成フォームを開く'}
        </button>
      </div>

      {/* Create Form */}
      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-5"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                帳票種別
              </label>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                {(['見積書', '請求書'] as DocType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setDocType(t)}
                    className={`rounded-md py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                      docType === t
                        ? 'bg-white text-blue-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                取引先名
              </label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="例：株式会社松山物流センター"
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                ご担当者様
              </label>
              <input
                type="text"
                value={clientContact}
                onChange={(e) => setClientContact(e.target.value)}
                placeholder="例：総務部 佐々木 健一 様"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                案件名
              </label>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="例：在庫管理クラウド構築支援"
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                発行日
              </label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                {docType === '見積書' ? '有効期限' : 'お支払期限'}
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-600">
                備考
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Line Items */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">明細行</span>
              <button
                type="button"
                onClick={addLineItem}
                className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-100 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>行を追加</span>
              </button>
            </div>
            <div className="space-y-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="grid gap-2 sm:grid-cols-12 items-center rounded-xl border border-slate-100 bg-slate-50/80 p-2.5"
                >
                  <input
                    type="text"
                    placeholder="品名・作業内容"
                    value={item.name}
                    onChange={(e) => updateLineItem(item.id, 'name', e.target.value)}
                    className="sm:col-span-6 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  />
                  <input
                    type="number"
                    min={1}
                    placeholder="数量"
                    value={item.quantity}
                    onChange={(e) =>
                      updateLineItem(item.id, 'quantity', e.target.value)
                    }
                    className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-right"
                  />
                  <input
                    type="number"
                    min={0}
                    placeholder="単価"
                    value={item.unitPrice}
                    onChange={(e) =>
                      updateLineItem(item.id, 'unitPrice', e.target.value)
                    }
                    className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-right"
                  />
                  <div className="sm:col-span-2 flex items-center justify-end gap-2">
                    <span className="text-xs font-semibold text-slate-700 whitespace-nowrap">
                      {formatCurrency((item.quantity || 0) * (item.unitPrice || 0))}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeLineItem(item.id)}
                      className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      aria-label="行を削除"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Totals & Submit */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-t border-slate-100 pt-4">
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <div>
                <span className="text-xs text-slate-500">小計：</span>
                <span className="font-semibold text-slate-800">
                  {formatCurrency(formTotals.subtotal)}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500">消費税（10%）：</span>
                <span className="font-semibold text-slate-800">
                  {formatCurrency(formTotals.tax)}
                </span>
              </div>
              <div className="rounded-xl bg-blue-50 px-3 py-1.5">
                <span className="text-xs text-blue-700 font-medium">合計（税込）：</span>
                <span className="text-lg font-bold text-blue-900">
                  {formatCurrency(formTotals.total)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:opacity-95 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{docType}を登録する</span>
            </button>
          </div>
        </form>
      )}

      {/* Status List Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900">帳票・入金ステータス一覧</h3>
            <TechBadge
              service="pdf"
              show={techGuideEnabled}
              detail="各行の「プレビュー」ボタンから印刷対応の帳票を開き、PDF出力やメール送付のデモができます。"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['すべて', '作成中', '送付済', '入金済', '期限超過'] as const).map(
              (tab) => {
                const count =
                  tab === 'すべて'
                    ? invoices.length
                    : invoices.filter((i) => i.status === tab).length;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      filter === tab
                        ? tab === '期限超過'
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {tab} ({count})
                  </button>
                );
              },
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-5 py-3">番号・種別</th>
                <th className="px-4 py-3">取引先・案件名</th>
                <th className="px-4 py-3">発行日 / 期限</th>
                <th className="px-4 py-3 text-right">税込金額</th>
                <th className="px-4 py-3">ステータス</th>
                <th className="px-5 py-3 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((inv) => {
                const { total } = calcInvoiceTotals(inv.items);
                const isOverdue = inv.status === '期限超過';
                return (
                  <tr
                    key={inv.id}
                    className={`transition-colors ${
                      isOverdue ? 'bg-rose-50/40 hover:bg-rose-50/70' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <td className="px-5 py-3 whitespace-nowrap">
                      <div className="font-mono text-xs font-semibold text-slate-800">
                        {inv.docNumber}
                      </div>
                      <span className="mt-0.5 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                        {inv.docType}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">
                        {inv.clientName}
                      </div>
                      <div className="text-xs text-slate-500">{inv.projectName}</div>
                    </td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap">
                      <div className="text-slate-600">{inv.issueDate}</div>
                      <div
                        className={`mt-0.5 flex items-center gap-1 ${
                          isOverdue ? 'font-bold text-rose-600' : 'text-slate-500'
                        }`}
                      >
                        {isOverdue && <AlertTriangle className="h-3 w-3" />}
                        期限: {inv.dueDate}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900 whitespace-nowrap">
                      {formatCurrency(total)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[inv.status]}`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewInvoice(inv)}
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>プレビュー</span>
                        </button>
                        <select
                          aria-label="ステータス変更"
                          value={inv.status}
                          onChange={(e) =>
                            onUpdateStatus(inv.id, e.target.value as InvoiceStatus)
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 cursor-pointer"
                        >
                          <option value="作成中">作成中</option>
                          <option value="送付済">送付済</option>
                          <option value="入金済">入金済</option>
                          <option value="期限超過">期限超過</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Preview Modal */}
      {previewInvoice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          onClick={() => setPreviewInvoice(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal toolbar */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3">
              <div className="text-xs font-semibold text-slate-600">
                帳票プレビュー（{previewInvoice.docNumber}）
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>印刷 / PDF保存</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewInvoice(null)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Printable Area */}
            <div id="invoice-print-area" className="p-8 sm:p-10 text-slate-800">
              <div className="flex items-start justify-between border-b-2 border-blue-700 pb-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-[0.2em] text-slate-900">
                    御{previewInvoice.docType}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    No. {previewInvoice.docNumber}
                  </p>
                </div>
                <div className="text-right text-xs text-slate-600 space-y-0.5">
                  <div>発行日：{previewInvoice.issueDate}</div>
                  <div>
                    {previewInvoice.docType === '見積書' ? '有効期限' : 'お支払期限'}：
                    {previewInvoice.dueDate}
                  </div>
                </div>
              </div>

              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                <div>
                  <div className="border-b border-slate-300 pb-1 text-lg font-bold text-slate-900">
                    {previewInvoice.clientName} 御中
                  </div>
                  <div className="mt-1 text-sm text-slate-600">
                    {previewInvoice.clientContact}
                  </div>
                  <div className="mt-4 text-xs text-slate-500">件名</div>
                  <div className="text-sm font-semibold text-slate-900">
                    {previewInvoice.projectName}
                  </div>
                </div>

                <div className="flex flex-col items-start sm:items-end text-xs text-slate-600">
                  <div className="flex items-center gap-2 mb-1">
                    <img
                      src="/logo.png"
                      alt="ロゴ"
                      className="h-8 w-8 rounded border border-slate-200 object-contain"
                    />
                    <span className="text-sm font-bold text-slate-900">
                      株式会社よろず支援ラボ
                    </span>
                  </div>
                  <div>〒790-0001 愛媛県松山市一番町1-2-3 ラボビル4F</div>
                  <div>TEL：089-000-1234 / MAIL：info@yorozu-labo.example.jp</div>
                  <div className="mt-1 text-[11px] text-slate-500">
                    登録番号：T1234567890123（サンプル）
                  </div>
                </div>
              </div>

              {(() => {
                const { subtotal, tax, total } = calcInvoiceTotals(
                  previewInvoice.items,
                );
                return (
                  <>
                    <div className="mt-6 inline-flex items-baseline gap-4 rounded-xl border border-blue-200 bg-blue-50/60 px-5 py-3">
                      <span className="text-xs font-semibold text-blue-800">
                        {previewInvoice.docType === '見積書'
                          ? 'お見積金額（税込）'
                          : 'ご請求金額（税込）'}
                      </span>
                      <span className="text-2xl font-bold text-slate-900">
                        {formatCurrency(total)} -
                      </span>
                    </div>

                    <table className="mt-6 w-full border-collapse text-sm">
                      <thead>
                        <tr className="bg-slate-800 text-xs text-white">
                          <th className="px-4 py-2.5 text-left">品名・作業内容</th>
                          <th className="px-3 py-2.5 text-right w-20">数量</th>
                          <th className="px-3 py-2.5 text-right w-32">単価</th>
                          <th className="px-4 py-2.5 text-right w-32">金額</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 border border-slate-200">
                        {previewInvoice.items.map((item) => (
                          <tr key={item.id}>
                            <td className="px-4 py-2.5">{item.name}</td>
                            <td className="px-3 py-2.5 text-right">
                              {item.quantity}
                            </td>
                            <td className="px-3 py-2.5 text-right">
                              {formatCurrency(item.unitPrice)}
                            </td>
                            <td className="px-4 py-2.5 text-right font-medium">
                              {formatCurrency(item.quantity * item.unitPrice)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    <div className="mt-4 flex justify-end">
                      <div className="w-64 space-y-1.5 text-sm">
                        <div className="flex justify-between border-b border-slate-200 pb-1">
                          <span className="text-slate-500">小計</span>
                          <span>{formatCurrency(subtotal)}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-200 pb-1">
                          <span className="text-slate-500">消費税（10%）</span>
                          <span>{formatCurrency(tax)}</span>
                        </div>
                        <div className="flex justify-between pt-1 text-base font-bold text-slate-900">
                          <span>合計（税込）</span>
                          <span>{formatCurrency(total)}</span>
                        </div>
                      </div>
                    </div>
                  </>
                );
              })()}

              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
                <div className="mb-1 font-bold text-slate-700">備考</div>
                <p>{previewInvoice.notes}</p>
                {previewInvoice.docType === '請求書' && (
                  <p className="mt-2 text-slate-500">
                    お振込先：伊予銀行 本店営業部（普通）1234567 カ）ヨロズシエンラボ（サンプル）
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
