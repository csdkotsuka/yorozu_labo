import React, { useState } from 'react';
import {
  FileCode2,
  Copy,
  Check,
  Download,
  Printer,
  FolderTree,
  Database,
  Layers,
  ShieldCheck,
  Sparkles,
  QrCode,
  ExternalLink,
  Terminal,
} from 'lucide-react';
import specMarkdown from '../../../docs/SYSTEM_SPEC.md?raw';

const AI_HANDOFF_PROMPT = `添付の \`docs/SYSTEM_SPEC.md\` を前提に、この社内業務ポータルを改修してください。

# 守ってほしい制約
- \`vite.config.ts\` の \`base: './'\` と \`prompt-page\` 自動コピー処理は維持すること。
- 既存の \`TechGuideCallout\` / \`TechBadge\`（技術的なポイント表示）は消さずに残すこと。
- 型定義（\`src/types.ts\`）と初期データ（\`src/data/initialData.ts\`）の整合性を保つこと。
- 作業後に \`npm run build\` を通してエラーがないことを確認し、変更点を \`docs/SYSTEM_SPEC.md\` にも追記すること。

# 今回依頼したい変更内容
（ここに「〇〇画面に△△の項目を追加してほしい」「××の集計グラフを月別にしたい」など日本語で記入）`;

const MODULE_MAPPING = [
  {
    page: '全社ダッシュボード',
    file: 'DashboardView.tsx',
    demo: 'KPIカード5枚、業務区分別グラフ、要対応項目',
    prod: 'Supabase（集約） / Cloudflare Pages & Zero Trust / GitHub自動反映',
  },
  {
    page: '経費精算・領収書管理',
    file: 'ExpensesView.tsx',
    demo: '申請フォーム、AI解析風モック、承認切替、集計グラフ',
    prod: 'Gemini API（OCR） / Supabase（原本・データ保存） / Google WS（通知）',
  },
  {
    page: '見積・請求・入金管理',
    file: 'InvoicesView.tsx',
    demo: '明細追加/削除、税10%計算、印刷風プレビュー、期限超過絞り込み',
    prod: 'Supabase（正規化保存） / PDF出力（インボイス対応） / Google WS（送付・通知）',
  },
  {
    page: 'タスク・日報＆工数',
    file: 'TasksView.tsx',
    demo: 'ワンクリック計測タイマー、カンバンボード、作業時間棒グラフ',
    prod: 'Supabase（打刻同期） / Google WS（未記録通知） / Gemini API（日報要約）',
  },
  {
    page: '問い合わせ・顧客履歴',
    file: 'CrmView.tsx',
    demo: 'AI整理風モック（要約・分類・優先度）、タイムライン、返信文生成',
    prod: 'Gemini API（要約・分類・返信） / Supabase（顧客DB） / Gmail下書き連携',
  },
  {
    page: '備品在庫・発注依頼',
    file: 'InventoryView.tsx',
    demo: 'しきい値アラート、発注ボタン、納品時の在庫自動補充',
    prod: 'Supabase（在庫・しきい値） / Google WS（承認通知） / Cloudflare（社内公開）',
  },
];

const DATA_MODELS = [
  {
    name: 'Expense',
    desc: '経費申請（date / merchant / category / amount / applicant / memo / status）',
    statuses: '未承認 / 差戻し / 承認済',
  },
  {
    name: 'Invoice',
    desc: '見積書・請求書（docNumber / docType / clientName / items[] / issueDate / dueDate）',
    statuses: '作成中 / 送付済 / 入金済 / 期限超過',
  },
  {
    name: 'TaskItem / WorkLog',
    desc: 'タスクと実作業ログ（category / project / assignee / durationSeconds）',
    statuses: '未着手 / 進行中 / 完了',
  },
  {
    name: 'Inquiry',
    desc: '顧客対応履歴（rawMemo / summary / category / priority / replyDraft）',
    statuses: '未対応 / 対応中 / 完了',
  },
  {
    name: 'InventoryItem / PurchaseOrder',
    desc: '備品在庫と発注履歴（currentStock / threshold / quantity / itemId）',
    statuses: '承認待ち / 発注済 / 納品済（自動補充）',
  },
];

export const SpecView: React.FC = () => {
  const [copiedKey, setCopiedKey] = useState<'spec' | 'prompt' | null>(null);

  const handleCopy = async (text: string, key: 'spec' | 'prompt') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 2000);
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([specMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'yorozu-labo-system-spec.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const qrPngUrl = `${import.meta.env.BASE_URL}yorozu-labo-qr.png`;
  const qrSvgUrl = `${import.meta.env.BASE_URL}yorozu-labo-qr.svg`;

  return (
    <div className="space-y-6">
      {/* Top Hero Banner */}
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-900 via-blue-900 to-teal-800 p-6 text-white shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-teal-100 mb-3">
              <FileCode2 className="h-3.5 w-3.5" />
              <span>AI継続保守・引継ぎ用ドキュメント</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              システム技術仕様書
            </h2>
            <p className="mt-2 text-sm text-slate-200 leading-relaxed">
              担当者が変わった場合でも、この資料（Markdown）をそのまま AI（Google Antigravity 等）に渡せば、設計・データ構造・本番移行先を理解した上で安全に保守・機能追加できます。
            </p>
          </div>

          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              type="button"
              onClick={() => handleCopy(specMarkdown, 'spec')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold shadow-sm transition-colors cursor-pointer ${
                copiedKey === 'spec'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white text-slate-900 hover:bg-slate-100'
              }`}
            >
              {copiedKey === 'spec' ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>コピーしました！</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>仕様書Markdownをコピー</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-teal-400 transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>.md ダウンロード</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span>印刷 / PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Overview & QR Row */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Layers className="h-5 w-5 text-blue-600" />
            <span>1. 基本情報・技術スタック</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 text-sm">
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
              <div className="text-xs font-semibold text-slate-500">フロントエンド</div>
              <div className="mt-1 font-bold text-slate-900">React 19 + TypeScript + Vite 8</div>
              <div className="mt-0.5 text-xs text-slate-600">Tailwind CSS v4 / lucide-react / Recharts</div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
              <div className="text-xs font-semibold text-slate-500">データ保存（デモ版）</div>
              <div className="mt-1 font-bold text-slate-900">ブラウザ localStorage</div>
              <div className="mt-0.5 text-xs text-slate-600">外部DB・API通信不要で完結動作</div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
              <div className="text-xs font-semibold text-slate-500">公開先 / ビルド設定</div>
              <div className="mt-1 font-bold text-slate-900">Cloudflare Workers &amp; GitHub Pages</div>
              <div className="mt-0.5 text-xs text-slate-600">
                <code>base: &apos;./&apos;</code> で両環境に対応
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
              <div className="text-xs font-semibold text-slate-500">リポジトリ / 正本ファイル</div>
              <div className="mt-1 font-bold text-slate-900 truncate">csdkotsuka/yorozu_labo</div>
              <div className="mt-0.5 text-xs text-slate-600">
                <code>docs/SYSTEM_SPEC.md</code>
              </div>
            </div>
          </div>
        </div>

        {/* QR Code Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col items-center text-center justify-between">
          <div className="w-full flex items-center justify-center gap-2 text-sm font-bold text-slate-900">
            <QrCode className="h-4.5 w-4.5 text-teal-600" />
            <span>短縮URL QRコード</span>
          </div>
          <div className="my-3 rounded-xl border border-slate-200 bg-white p-2 shadow-xs">
            <img
              src={qrPngUrl}
              alt="https://x.gd/RLy8B QRコード"
              className="h-32 w-32 object-contain"
            />
          </div>
          <a
            href="https://x.gd/RLy8B"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
          >
            <span>https://x.gd/RLy8B</span>
            <ExternalLink className="h-3 w-3" />
          </a>
          <div className="mt-3 flex w-full gap-2 print:hidden">
            <a
              href={qrPngUrl}
              download="yorozu-labo-qr.png"
              className="flex-1 rounded-lg border border-slate-200 bg-slate-50 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              PNG保存
            </a>
            <a
              href={qrSvgUrl}
              download="yorozu-labo-qr.svg"
              className="flex-1 rounded-lg border border-slate-200 bg-slate-50 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              SVG保存
            </a>
          </div>
        </div>
      </div>

      {/* Directory & State Management */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
            <FolderTree className="h-5 w-5 text-blue-600" />
            <span>2. 主要ファイル構成</span>
          </div>
          <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs leading-relaxed text-slate-100 font-mono">
{`vite.config.ts           # base:'./' + prompt-pageコピー
docs/SYSTEM_SPEC.md      # AI引継ぎ用の技術仕様書（正本）
prompt-page/index.html   # ハンズオン用プロンプト配布ページ
src/App.tsx              # 全体状態管理・localStorage同期
src/types.ts             # 全エンティティの型定義
src/data/initialData.ts  # 初期サンプルデータ
src/components/Layout.tsx       # サイドバー・ヘッダー
src/components/TechBadge.tsx    # 裏側の技術解説UI
src/components/views/*          # 各業務画面・構成図・仕様書`}
          </pre>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Database className="h-5 w-5 text-teal-600" />
            <span>3. 状態管理・localStorage キー</span>
          </div>
          <div className="space-y-2.5 text-xs">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="font-mono font-bold text-slate-900">
                yorozu_labo_portal_state_v1
              </div>
              <p className="mt-1 text-slate-600">
                全業務データ（<code>PortalState</code>）をJSON保存。サイドバーの「データ初期化」で削除され初期データに戻ります。
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="font-mono font-bold text-slate-900">
                yorozu_labo_tech_guide_v1
              </div>
              <p className="mt-1 text-slate-600">
                ヘッダーの「技術構成ガイド」ON/OFF状態を保存します。
              </p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
              <span className="font-bold">保守ポイント：</span>
              型や項目を変更した際は、<code>types.ts</code> → <code>initialData.ts</code> → <code>App.tsx</code> → 各 View の順で更新し、必要ならキーのバージョン（<code>_v1</code> → <code>_v2</code>）を上げてください。
            </div>
          </div>
        </div>
      </div>

      {/* Screen-to-Cloud Mapping Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
          <Sparkles className="h-5 w-5 text-indigo-600" />
          <span>4. 画面別機能と本番移行時の技術マッピング</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-600">
                <th className="px-3 py-2.5">画面</th>
                <th className="px-3 py-2.5">ファイル</th>
                <th className="px-3 py-2.5">デモ版の主な機能</th>
                <th className="px-3 py-2.5">本番移行先の想定サービス</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {MODULE_MAPPING.map((row) => (
                <tr key={row.file} className="hover:bg-slate-50/70">
                  <td className="px-3 py-3 font-bold text-slate-900 whitespace-nowrap">
                    {row.page}
                  </td>
                  <td className="px-3 py-3 font-mono text-slate-600 whitespace-nowrap">
                    {row.file}
                  </td>
                  <td className="px-3 py-3 text-slate-700">{row.demo}</td>
                  <td className="px-3 py-3 text-teal-800 font-medium">{row.prod}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Data Models */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
          <ShieldCheck className="h-5 w-5 text-teal-600" />
          <span>5. 主要データモデル（src/types.ts）</span>
        </div>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {DATA_MODELS.map((m) => (
            <div
              key={m.name}
              className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs"
            >
              <div className="font-mono text-sm font-bold text-blue-900">{m.name}</div>
              <p className="mt-1 text-slate-600 leading-relaxed">{m.desc}</p>
              <div className="mt-2 pt-2 border-t border-slate-200/80 text-slate-500">
                状態：<span className="font-semibold text-slate-800">{m.statuses}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Handoff Prompt */}
      <div className="rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50/70 via-sky-50/50 to-white p-5 shadow-xs">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Terminal className="h-5 w-5 text-teal-700" />
            <span>6. AIへ継続保守を依頼するときのプロンプトテンプレート</span>
          </div>
          <button
            type="button"
            onClick={() => handleCopy(AI_HANDOFF_PROMPT, 'prompt')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer print:hidden ${
              copiedKey === 'prompt'
                ? 'bg-emerald-600 text-white'
                : 'bg-teal-600 text-white hover:bg-teal-700'
            }`}
          >
            {copiedKey === 'prompt' ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>コピーしました！</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>テンプレートをコピー</span>
              </>
            )}
          </button>
        </div>
        <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs leading-relaxed text-slate-100 whitespace-pre-wrap font-mono">
          {AI_HANDOFF_PROMPT}
        </pre>
      </div>
    </div>
  );
};
