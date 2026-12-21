import React from 'react';
import {
  Cloud,
  Database,
  GitBranch,
  Mail,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  MonitorSmartphone,
  Lock,
  HardDriveDownload,
  Users,
} from 'lucide-react';

const SERVICES = [
  {
    name: 'GitHub',
    role: 'コード管理・自動反映',
    cost: '基本無料',
    icon: GitBranch,
    color: 'bg-slate-900 text-white',
    badge: '必須',
  },
  {
    name: 'Cloudflare',
    role: 'Web公開・社内限定アクセス',
    cost: '無料枠あり',
    icon: Cloud,
    color: 'bg-amber-500 text-white',
    badge: '必須',
  },
  {
    name: 'Supabase',
    role: 'DB・認証・画像保管',
    cost: '月$25〜（約4,000円）',
    icon: Database,
    color: 'bg-emerald-600 text-white',
    badge: '本番必須',
  },
  {
    name: 'Gemini API',
    role: 'OCR・要約・返信生成',
    cost: '月数百円〜（従量）',
    icon: Sparkles,
    color: 'bg-indigo-600 text-white',
    badge: 'AI連携',
  },
  {
    name: 'Google Workspace / GAS',
    role: 'メール・チャット自動通知',
    cost: '既存契約を活用（GAS無料）',
    icon: Mail,
    color: 'bg-sky-600 text-white',
    badge: '便利連携',
  },
];

const SECURITY_CHECKLIST = [
  { title: 'ログイン・二段階認証（MFA）', icon: Lock },
  { title: '部署・役職ごとの権限管理', icon: Users },
  { title: '日次バックアップと復旧手順', icon: HardDriveDownload },
  { title: 'AI送信データの個人情報管理', icon: ShieldCheck },
];

export const ArchitectureView: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="rounded-2xl border border-teal-200 bg-gradient-to-r from-teal-50 via-sky-50 to-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              実運用に必要なクラウド構成
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              フロントエンド＋定番サービスで低コスト運用
            </p>
          </div>
          <div className="rounded-xl border border-teal-200 bg-white px-5 py-3 text-center shadow-xs">
            <div className="text-xs text-slate-500">月額目安（10〜30名）</div>
            <div className="text-2xl font-bold text-teal-700">¥0 〜 ¥5,000</div>
          </div>
        </div>
      </div>

      {/* Data Flow Diagram */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="mb-5 text-base font-bold text-slate-900">
          データの流れ
        </h3>
        <div className="grid gap-3 md:grid-cols-9 items-center">
          <div className="md:col-span-2 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center">
            <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
              <MonitorSmartphone className="h-6 w-6" />
            </div>
            <div className="text-sm font-bold text-slate-900">PC・スマホ</div>
          </div>

          <div className="flex justify-center md:col-span-1 text-slate-300">
            <ArrowRight className="h-6 w-6 rotate-90 md:rotate-0" />
          </div>

          <div className="md:col-span-2 rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-center">
            <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500 text-white">
              <Cloud className="h-6 w-6" />
            </div>
            <div className="text-sm font-bold text-slate-900">Cloudflare</div>
          </div>

          <div className="flex justify-center md:col-span-1 text-slate-300">
            <ArrowRight className="h-6 w-6 rotate-90 md:rotate-0" />
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
              <Database className="h-5 w-5 text-emerald-600 shrink-0" />
              <span className="text-sm font-bold text-slate-900">Supabase</span>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3">
              <Sparkles className="h-5 w-5 text-indigo-600 shrink-0" />
              <span className="text-sm font-bold text-slate-900">Gemini API</span>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3">
              <Mail className="h-5 w-5 text-sky-600 shrink-0" />
              <span className="text-sm font-bold text-slate-900">Google Workspace</span>
            </div>
          </div>
        </div>
      </div>

      {/* Service Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((svc) => {
          const Icon = svc.icon;
          return (
            <div
              key={svc.name}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className={`rounded-xl p-2.5 ${svc.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600">
                    {svc.badge}
                  </span>
                </div>
                <h4 className="mt-3 text-base font-bold text-slate-900">
                  {svc.name}
                </h4>
                <p className="mt-1 text-sm text-slate-600">{svc.role}</p>
              </div>
              <div className="mt-4 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                目安：<span className="font-bold text-slate-800">{svc.cost}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Security Checklist */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-teal-600" />
          <h3 className="text-base font-bold text-slate-900">
            セキュリティ検討事項
          </h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {SECURITY_CHECKLIST.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4"
              >
                <div className="rounded-lg bg-white p-2 text-teal-600 shadow-xs border border-slate-200">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-sm font-bold text-slate-900">
                  {item.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
