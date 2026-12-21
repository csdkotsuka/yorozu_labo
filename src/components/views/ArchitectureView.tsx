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
  CheckCircle2,
} from 'lucide-react';

const SERVICES = [
  {
    name: 'GitHub',
    category: 'ソースコード管理・自動化',
    role: 'アプリの設計図（プログラム）を安全に保管。変更履歴を残し、更新を本番環境へ自動反映する起点になります。',
    cost: '基本無料（小規模チーム）',
    icon: GitBranch,
    color: 'bg-slate-900 text-white',
    badge: '必須',
  },
  {
    name: 'Cloudflare（Pages / Zero Trust）',
    category: 'ホスティング・独自ドメイン・防御',
    role: '社内ポータルを高速・安定公開。Zero Trustを組み合わせることで「社内メールを持つ人だけログイン可」という堅牢な入口を作れます。',
    cost: '無料枠が充実（必要時のみ有料）',
    icon: Cloud,
    color: 'bg-amber-500 text-white',
    badge: '必須',
  },
  {
    name: 'Supabase（PostgreSQL / Auth / Storage）',
    category: 'データベース・認証・ファイル保管',
    role: 'デモではブラウザ内に一時保存している全データと領収書画像を、クラウド上の本格的なDBへ永続保存。社員アカウント管理も担います。',
    cost: '無料枠で検証可 / 本番目安 月$25〜（約4,000円）',
    icon: Database,
    color: 'bg-emerald-600 text-white',
    badge: '本番必須',
  },
  {
    name: 'Gemini API（Google Cloud）',
    category: '生成AI（OCR・要約・下書き）',
    role: '領収書画像の文字読取（勘定科目の自動判定）、問い合わせメモの要約・分類、丁寧な返信メール下書き生成の裏側で動作します。',
    cost: '使った分だけ課金 / 小規模なら月数百円〜数千円',
    icon: Sparkles,
    color: 'bg-indigo-600 text-white',
    badge: 'AI連携',
  },
  {
    name: 'Google Workspace / GAS',
    category: 'メール・通知・カレンダー連携',
    role: '経費承認リクエスト、入金期限超過アラート、備品発注依頼などを社内のGmailやGoogle Chatへ自動通知します。',
    cost: '既存のGW契約を活用可能（GASは無料）',
    icon: Mail,
    color: 'bg-sky-600 text-white',
    badge: '便利連携',
  },
];

const SECURITY_CHECKLIST = [
  {
    title: 'ログイン認証と二段階認証（MFA）',
    desc: 'Supabase Auth や Google SSO と連携し、退職者のアカウントを即座に停止できる運用にする。',
    icon: Lock,
  },
  {
    title: '部署・役職ごとの権限管理（RBAC / RLS）',
    desc: '「一般社員は自分の経費だけ閲覧」「経理・管理者のみ承認・入金消込が可能」とDBレベルで制限する。',
    icon: Users,
  },
  {
    title: '自動バックアップと障害復旧手順',
    desc: '日次バックアップを有効化し、万一の誤操作やデータ破損時に復旧できる体制を整える。',
    icon: HardDriveDownload,
  },
  {
    title: 'AI送信データの個人情報・機密管理',
    desc: '有料プランAPI（学習に利用されない設定）を使用し、顧客のマイナンバーや口座暗証番号等は送らないルールを策定する。',
    icon: ShieldCheck,
  },
];

export const ArchitectureView: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="rounded-2xl border border-teal-200 bg-gradient-to-r from-teal-50 via-sky-50 to-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
              セミナー解説用ガイド
            </span>
            <h2 className="text-lg font-bold text-slate-900">
              「デモアプリ」から「社内本番システム」へどうつなぐか？
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              いま操作している画面はフロントエンド（React + Tailwind）とブラウザ内データだけで動いています。
              実運用では、以下の定番クラウドサービスを少しずつ組み合わせることで、<strong>月額数千円〜低コスト</strong>で中小企業専用の業務ポータルを育てることができます。
            </p>
          </div>
          <div className="rounded-xl border border-teal-200 bg-white px-4 py-3 text-center shadow-xs">
            <div className="text-[11px] text-slate-500">スモールスタート月額目安</div>
            <div className="text-xl font-bold text-teal-700">¥0 〜 ¥5,000前後</div>
            <div className="text-[10px] text-slate-400">社員10〜30名規模の場合</div>
          </div>
        </div>
      </div>

      {/* Data Flow Diagram */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="mb-5 text-sm font-bold text-slate-900">
          全体のデータの流れ（実運用イメージ）
        </h3>
        <div className="grid gap-3 md:grid-cols-9 items-center">
          {/* Step 1: User */}
          <div className="md:col-span-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center">
            <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <MonitorSmartphone className="h-5 w-5" />
            </div>
            <div className="text-xs font-bold text-slate-900">社員（PC・スマホ）</div>
            <div className="mt-1 text-[11px] text-slate-500">
              ブラウザから利用
              <br />
              （専用アプリ不要）
            </div>
          </div>

          <div className="flex justify-center md:col-span-1 text-slate-300">
            <ArrowRight className="h-5 w-5 rotate-90 md:rotate-0" />
          </div>

          {/* Step 2: Cloudflare */}
          <div className="md:col-span-2 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-center">
            <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-white">
              <Cloud className="h-5 w-5" />
            </div>
            <div className="text-xs font-bold text-slate-900">Cloudflare</div>
            <div className="mt-1 text-[11px] text-slate-600">
              社内限定の入口
              <br />
              React画面を配信
            </div>
          </div>

          <div className="flex justify-center md:col-span-1 text-slate-300">
            <ArrowRight className="h-5 w-5 rotate-90 md:rotate-0" />
          </div>

          {/* Step 3: Backend services */}
          <div className="md:col-span-3 space-y-2">
            <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5">
              <Database className="h-5 w-5 text-emerald-600 shrink-0" />
              <div className="text-left">
                <div className="text-xs font-bold text-slate-900">Supabase</div>
                <div className="text-[11px] text-slate-600">データ保存・認証・領収書保管</div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5">
              <Sparkles className="h-5 w-5 text-indigo-600 shrink-0" />
              <div className="text-left">
                <div className="text-xs font-bold text-slate-900">Gemini API</div>
                <div className="text-[11px] text-slate-600">レシート読取・要約・返信生成</div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2.5">
              <Mail className="h-5 w-5 text-sky-600 shrink-0" />
              <div className="text-left">
                <div className="text-xs font-bold text-slate-900">Google Workspace / GAS</div>
                <div className="text-[11px] text-slate-600">メール・チャット自動通知</div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 rounded-xl bg-slate-50 px-4 py-2.5 text-xs text-slate-600 border border-slate-100">
          <GitBranch className="h-4 w-4 text-slate-700" />
          <span>
            <strong>GitHub</strong> に改善コードを push → <strong>Cloudflare Pages</strong> が数分で自動更新（システム停止ゼロ）
          </span>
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
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                    {svc.badge}
                  </span>
                </div>
                <h4 className="mt-3 text-sm font-bold text-slate-900">
                  {svc.name}
                </h4>
                <div className="text-[11px] font-medium text-teal-700">
                  {svc.category}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {svc.role}
                </p>
              </div>
              <div className="mt-4 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                コスト感：<span className="font-semibold text-slate-800">{svc.cost}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Security & Operations Checklist */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-teal-600" />
          <h3 className="text-sm font-bold text-slate-900">
            実運用前に検討すべきセキュリティ・運用チェックリスト
          </h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {SECURITY_CHECKLIST.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4"
              >
                <div className="rounded-lg bg-white p-2 text-teal-600 shadow-xs border border-slate-200">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <span>{item.title}</span>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
