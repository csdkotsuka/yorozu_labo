import React, { useState } from 'react';
import {
  Cloud,
  Database,
  GitBranch,
  Mail,
  Sparkles,
  FileText,
  ShieldCheck,
  X,
  Info,
} from 'lucide-react';

export type TechServiceKey =
  | 'supabase'
  | 'gemini'
  | 'cloudflare'
  | 'github'
  | 'workspace'
  | 'pdf';

const SERVICE_META: Record<
  TechServiceKey,
  {
    name: string;
    shortLabel: string;
    role: string;
    cost: string;
    badgeClass: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  supabase: {
    name: 'Supabase（PostgreSQL / Auth）',
    shortLabel: 'Supabase',
    role: 'データ保存・ファイル保管・社員ログイン認証',
    cost: '無料枠あり / 本番目安 月$25〜',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
    icon: Database,
  },
  gemini: {
    name: 'Gemini API（Google Cloud）',
    shortLabel: 'Gemini API',
    role: '画像OCR読取・テキスト要約・自動分類・返信文生成',
    cost: '従量課金 / 小規模なら月数百円〜',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100',
    icon: Sparkles,
  },
  cloudflare: {
    name: 'Cloudflare（Pages / Zero Trust）',
    shortLabel: 'Cloudflare',
    role: 'アプリ公開・独自ドメイン・社内限定アクセス制御',
    cost: '無料枠が強力 / 必要に応じ有料',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100',
    icon: Cloud,
  },
  github: {
    name: 'GitHub',
    shortLabel: 'GitHub',
    role: 'ソースコード管理・変更履歴・自動デプロイ連携',
    cost: '基本無料（小規模チーム）',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200',
    icon: GitBranch,
  },
  workspace: {
    name: 'Google Workspace / GAS',
    shortLabel: 'Google WS',
    role: '社内メール通知・チャット連携・カレンダー登録',
    cost: '既存契約を活用可能（GAS無料）',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100',
    icon: Mail,
  },
  pdf: {
    name: 'PDF生成エンジン / 印刷API',
    shortLabel: 'PDF出力',
    role: '帳票のPDF自動生成・メール送付・電子帳簿保存',
    cost: 'ブラウザ印刷は無料 / APIは月数千円〜',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100',
    icon: FileText,
  },
};

interface TechBadgeProps {
  service: TechServiceKey;
  detail: string;
  show: boolean;
  labelOverride?: string;
}

export const TechBadge: React.FC<TechBadgeProps> = ({
  service,
  detail,
  show,
  labelOverride,
}) => {
  const [open, setOpen] = useState(false);
  if (!show) return null;

  const meta = SERVICE_META[service];
  const Icon = meta.icon;

  return (
    <span className="relative inline-flex items-center align-middle">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${meta.badgeClass}`}
        title="クリックして裏側の仕組みを確認"
      >
        <Icon className="h-3 w-3 shrink-0" />
        <span>{labelOverride ?? meta.shortLabel}</span>
      </button>

      {open && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute left-0 top-full z-40 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-3.5 text-left shadow-xl animate-fade-in"
        >
          <div className="mb-1.5 flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <Icon className="h-3.5 w-3.5 text-teal-600" />
              <span>{meta.name}</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="text-xs leading-relaxed text-slate-600">{detail}</p>
          <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500">
            <span>コスト目安</span>
            <span className="font-medium text-slate-700">{meta.cost}</span>
          </div>
        </div>
      )}
    </span>
  );
};

interface TechGuideCalloutProps {
  show: boolean;
  title: string;
  items: { service: TechServiceKey; note: string }[];
}

export const TechGuideCallout: React.FC<TechGuideCalloutProps> = ({
  show,
  title,
  items,
}) => {
  if (!show) return null;

  return (
    <div className="mb-5 rounded-xl border border-teal-200 bg-gradient-to-r from-teal-50/90 via-sky-50/70 to-white p-4 shadow-sm animate-fade-in">
      <div className="mb-2.5 flex items-center gap-2 text-xs font-bold text-teal-800">
        <ShieldCheck className="h-4 w-4 text-teal-600" />
        <span>裏側の仕組みガイド：{title}</span>
        <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-medium text-teal-700 border border-teal-200">
          <Info className="h-3 w-3" />
          デモではブラウザ内で擬似動作
        </span>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, idx) => {
          const meta = SERVICE_META[item.service];
          const Icon = meta.icon;
          return (
            <div
              key={idx}
              className="flex items-start gap-2.5 rounded-lg border border-white/80 bg-white/90 p-2.5 shadow-xs"
            >
              <div className={`mt-0.5 rounded-md border p-1.5 ${meta.badgeClass}`}>
                <Icon className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-slate-800">
                  {meta.shortLabel}
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                  {item.note}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
