import React, { useMemo, useState } from 'react';
import {
  UploadCloud,
  Sparkles,
  Check,
  XCircle,
  Clock,
  FileImage,
  Plus,
  Loader2,
  PieChart as PieChartIcon,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import type { Expense, ExpenseCategory, ExpenseStatus } from '../../types';
import { SAMPLE_RECEIPTS, TEAM_MEMBERS } from '../../data/initialData';
import { formatCurrency, todayStr } from '../../utils/format';
import { TechBadge, TechGuideCallout } from '../TechBadge';

interface ExpensesViewProps {
  expenses: Expense[];
  techGuideEnabled: boolean;
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
  onUpdateStatus: (id: string, status: ExpenseStatus) => void;
}

const CATEGORIES: ExpenseCategory[] = [
  '消耗品費',
  '旅費交通費',
  '会議費',
  '通信費',
  '交際費',
  '広告宣伝費',
];

const PIE_COLORS = ['#0d9488', '#2563eb', '#0ea5e9', '#f59e0b', '#8b5cf6', '#64748b'];

const STATUS_STYLES: Record<ExpenseStatus, string> = {
  未承認: 'bg-amber-50 text-amber-700 border-amber-200',
  差戻し: 'bg-rose-50 text-rose-700 border-rose-200',
  承認済: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export const ExpensesView: React.FC<ExpensesViewProps> = ({
  expenses,
  techGuideEnabled,
  onAddExpense,
  onUpdateStatus,
}) => {
  const [date, setDate] = useState(todayStr());
  const [merchant, setMerchant] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('消耗品費');
  const [amount, setAmount] = useState('');
  const [applicant, setApplicant] = useState<string>(TEAM_MEMBERS[0]);
  const [memo, setMemo] = useState('');
  const [receiptName, setReceiptName] = useState<string | undefined>();

  const [isDragging, setIsDragging] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [sampleIdx, setSampleIdx] = useState(0);
  const [scanSuccessMsg, setScanSuccessMsg] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'すべて' | ExpenseStatus>('すべて');

  const runAiScanMock = (customFileName?: string) => {
    setIsScanning(true);
    setScanSuccessMsg(null);
    const sample = SAMPLE_RECEIPTS[sampleIdx % SAMPLE_RECEIPTS.length];
    setSampleIdx((i) => i + 1);

    setTimeout(() => {
      setDate(sample.date);
      setMerchant(sample.merchant);
      setCategory(sample.category);
      setAmount(String(sample.amount));
      setMemo(sample.memo);
      setReceiptName(customFileName ?? sample.receiptName);
      setIsScanning(false);
      setScanSuccessMsg(
        `AIが領収書を解析し、4項目を自動入力しました（${sample.merchant} / ${formatCurrency(sample.amount)}）`,
      );
    }, 1350);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    runAiScanMock(file ? file.name : undefined);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) runAiScanMock(file.name);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!merchant.trim() || !amount) return;
    onAddExpense({
      date,
      merchant: merchant.trim(),
      category,
      amount: Number(amount),
      applicant,
      memo: memo.trim(),
      status: '未承認',
      receiptName,
    });
    setMerchant('');
    setAmount('');
    setMemo('');
    setReceiptName(undefined);
    setScanSuccessMsg(null);
  };

  const filteredExpenses = useMemo(() => {
    if (statusFilter === 'すべて') return expenses;
    return expenses.filter((e) => e.status === statusFilter);
  }, [expenses, statusFilter]);

  const categoryChartData = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of expenses) {
      map.set(e.category, (map.get(e.category) ?? 0) + e.amount);
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  const monthlyChartData = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of expenses) {
      const month = e.date.slice(0, 7);
      map.set(month, (map.get(month) ?? 0) + e.amount);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, total]) => ({ month: month.replace('-', '/'), total }));
  }, [expenses]);

  const totalAmount = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-6">
      <TechGuideCallout
        show={techGuideEnabled}
        title="経費精算・領収書AI自動入力の実運用構成"
        items={[
          {
            service: 'gemini',
            note: '領収書画像を Gemini API（Vision）へ送信し、日付・店名・金額・勘定科目をJSON形式で自動抽出。',
          },
          {
            service: 'supabase',
            note: '画像原本は Supabase Storage、申請データは PostgreSQL に保存（電子帳簿保存法の要件確認も実施）。',
          },
          {
            service: 'workspace',
            note: '申請・承認・差戻し時に Google Workspace（Gmail / Chat）で経理担当者へ自動通知。',
          },
        ]}
      />

      {/* Top Row: Form + AI Upload */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Dropzone */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2 flex flex-col">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Sparkles className="h-4 w-4 text-indigo-600" />
              <span>領収書AI自動読取</span>
            </h3>
            <TechBadge
              service="gemini"
              show={techGuideEnabled}
              detail="画像をアップロードすると Gemini API がOCR＋勘定科目の推論を行い、フォーム入力の手間を約80%削減します。"
            />
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`relative flex flex-1 flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed p-5 text-center transition-all min-h-[210px] ${
              isDragging
                ? 'border-teal-500 bg-teal-50/70'
                : 'border-slate-300 bg-slate-50/70 hover:border-teal-400'
            }`}
          >
            {isScanning ? (
              <div className="relative flex w-full flex-col items-center justify-center py-4">
                <div className="pointer-events-none absolute inset-x-4 h-0.5 bg-gradient-to-r from-transparent via-teal-500 to-transparent animate-scan" />
                <Loader2 className="h-8 w-8 animate-spin text-teal-600 mb-3" />
                <div className="text-sm font-bold text-slate-800">
                  AIが領収書を解析中...
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  日付・店名・金額・勘定科目を自動抽出しています
                </div>
              </div>
            ) : (
              <>
                <div className="mb-3 rounded-full bg-white p-3 shadow-xs border border-slate-200">
                  <UploadCloud className="h-6 w-6 text-teal-600" />
                </div>
                <p className="text-sm font-semibold text-slate-800">
                  レシート画像をドラッグ＆ドロップ
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  JPG / PNG / PDF 対応（デモでは擬似解析）
                </p>
                <label className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                  <FileImage className="h-3.5 w-3.5" />
                  <span>ファイルを選択</span>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </>
            )}
          </div>

          <button
            type="button"
            disabled={isScanning}
            onClick={() => runAiScanMock()}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            <span>サンプル領収書を読み込む（デモ）</span>
          </button>

          {scanSuccessMsg && (
            <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800 animate-fade-in">
              {scanSuccessMsg}
            </div>
          )}
        </div>

        {/* Expense Application Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-3"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Plus className="h-4 w-4 text-blue-600" />
              <span>経費申請フォーム</span>
            </h3>
            <TechBadge
              service="supabase"
              show={techGuideEnabled}
              detail="送信ボタンで PostgreSQL の expenses テーブルへ新規レコードを追加。デモではブラウザの localStorage に保存します。"
            />
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                利用日
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                申請者
              </label>
              <select
                value={applicant}
                onChange={(e) => setApplicant(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              >
                {TEAM_MEMBERS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-600">
                店名・支払先
              </label>
              <input
                type="text"
                value={merchant}
                onChange={(e) => setMerchant(e.target.value)}
                placeholder="例：ヨドバシカメラ マルチメディア松山"
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                勘定科目
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                金額（税込・円）
              </label>
              <input
                type="number"
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="例：14800"
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-600">
                用途・メモ
              </label>
              <input
                type="text"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="例：セミナー用USB-Cハブ購入"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-500">
              {receiptName ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-slate-700">
                  <FileImage className="h-3.5 w-3.5 text-teal-600" />
                  添付: {receiptName}
                </span>
              ) : (
                '領収書未添付（左のエリアから読み込み可能）'
              )}
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>経費を申請する</span>
            </button>
          </div>
        </form>
      </div>

      {/* Approval Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900">承認一覧テーブル</h3>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
              {filteredExpenses.length} 件
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['すべて', '未承認', '差戻し', '承認済'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-5 py-3">日付</th>
                <th className="px-4 py-3">店名・用途</th>
                <th className="px-4 py-3">勘定科目</th>
                <th className="px-4 py-3">申請者</th>
                <th className="px-4 py-3 text-right">金額</th>
                <th className="px-4 py-3">ステータス</th>
                <th className="px-5 py-3 text-right">承認操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredExpenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-5 py-3 text-xs text-slate-600 whitespace-nowrap">
                    {exp.date}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-800">{exp.merchant}</div>
                    <div className="text-xs text-slate-500">{exp.memo}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                      {exp.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700 whitespace-nowrap">
                    {exp.applicant}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-900 whitespace-nowrap">
                    {formatCurrency(exp.amount)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[exp.status]}`}
                    >
                      {exp.status === '承認済' && <Check className="h-3 w-3" />}
                      {exp.status === '差戻し' && <XCircle className="h-3 w-3" />}
                      {exp.status === '未承認' && <Clock className="h-3 w-3" />}
                      {exp.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      {exp.status !== '承認済' && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(exp.id, '承認済')}
                          className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700 cursor-pointer"
                        >
                          承認
                        </button>
                      )}
                      {exp.status !== '差戻し' && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(exp.id, '差戻し')}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
                        >
                          差戻し
                        </button>
                      )}
                      {exp.status !== '未承認' && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(exp.id, '未承認')}
                          className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 cursor-pointer"
                        >
                          戻す
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Aggregation Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <PieChartIcon className="h-4 w-4 text-teal-600" />
              <span>カテゴリ別 経費合計</span>
            </h3>
            <span className="text-xs font-bold text-slate-700">
              総額 {formatCurrency(totalAmount)}
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={86}
                  paddingAngle={2}
                >
                  {categoryChartData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value))}
                  contentStyle={{ borderRadius: '10px', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-xs">
            {categoryChartData.map((d, i) => (
              <div key={d.name} className="flex items-center gap-1.5 text-slate-600">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                />
                <span>{d.name}</span>
                <span className="font-semibold text-slate-800">
                  {formatCurrency(d.value)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="mb-3 text-sm font-bold text-slate-900">月別 経費推移</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyChartData}
                margin={{ top: 10, right: 12, left: 4, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis
                  tickFormatter={(v) => `¥${Math.round(v / 1000)}k`}
                  tick={{ fontSize: 11, fill: '#475569' }}
                />
                <Tooltip
                  formatter={(value) => [formatCurrency(Number(value)), '経費合計']}
                  contentStyle={{ borderRadius: '10px', fontSize: '12px' }}
                />
                <Bar dataKey="total" fill="#2563eb" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
