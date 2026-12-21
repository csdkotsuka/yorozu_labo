import React, { useState } from 'react';
import {
  Sparkles,
  Phone,
  Mail,
  Globe,
  Users,
  Loader2,
  Copy,
  Check,
  AlertCircle,
  Plus,
} from 'lucide-react';
import type {
  Inquiry,
  InquiryCategory,
  InquiryPriority,
  InquiryStatus,
} from '../../types';
import { TEAM_MEMBERS } from '../../data/initialData';
import { todayStr } from '../../utils/format';
import { TechBadge, TechGuideCallout } from '../TechBadge';

interface CrmViewProps {
  inquiries: Inquiry[];
  techGuideEnabled: boolean;
  onAddInquiry: (inquiry: Omit<Inquiry, 'id'>) => void;
  onUpdateStatus: (id: string, status: InquiryStatus) => void;
  onSaveDraft: (id: string, draft: string) => void;
}

const CHANNEL_ICONS = {
  電話: Phone,
  メール: Mail,
  Webフォーム: Globe,
  訪問: Users,
};

const PRIORITY_STYLE: Record<InquiryPriority, string> = {
  高: 'bg-rose-100 text-rose-700 border-rose-200',
  中: 'bg-amber-100 text-amber-800 border-amber-200',
  低: 'bg-slate-100 text-slate-600 border-slate-200',
};

const STATUS_STYLE: Record<InquiryStatus, string> = {
  未対応: 'bg-sky-100 text-sky-800',
  対応中: 'bg-amber-100 text-amber-800',
  完了: 'bg-emerald-100 text-emerald-800',
};

function inferFromMemo(raw: string): {
  summary: string;
  category: InquiryCategory;
  priority: InquiryPriority;
  customerName: string;
  contactPerson: string;
} {
  const text = raw.trim();
  let category: InquiryCategory = 'その他';
  if (/見積|金額|費用|修正/.test(text)) category = '見積依頼・修正';
  else if (/セミナー|研修|勉強会|講師/.test(text)) category = 'セミナー・研修';
  else if (/障害|エラー|動かない|不具合|ループ/.test(text)) category = '保守・障害';
  else if (/導入|相談|DX|自動化/.test(text)) category = '導入相談';
  else if (/使い方|操作|手順|接続/.test(text)) category = '操作サポート';

  let priority: InquiryPriority = '中';
  if (/急ぎ|至急|本日|今日|明日|障害|止ま/.test(text)) priority = '高';
  else if (/いつでも|来月|参考|急がない/.test(text)) priority = '低';

  const companyMatch = text.match(/([^\s、。]{2,15}(?:社|会社|工業|商事|組合|バス|サービス))/);
  const personMatch = text.match(/([^\s、。の]{1,6}(?:様|さん))/);

  return {
    customerName: companyMatch ? companyMatch[1] : '株式会社サンプル商事',
    contactPerson: personMatch ? personMatch[1] : 'ご担当者様',
    summary:
      text.length > 52 ? `${text.slice(0, 52)}...（AI要点整理済）` : `${text}（AI整理済）`,
    category,
    priority,
  };
}

function generateReplyTemplate(inq: Inquiry): string {
  return `${inq.customerName}
${inq.contactPerson}

いつも大変お世話になっております。
株式会社よろず支援ラボの${inq.assignee}でございます。

このたびは「${inq.summary}」の件につきまして、ご連絡いただきありがとうございます。

内容を確認のうえ、社内にて対応準備を進めております。
詳細なスケジュール・回答につきましては、本日中（または翌営業日午前中）までに改めてご案内申し上げます。

お急ぎのところ恐れ入りますが、何卒よろしくお願い申し上げます。

──────────────────────────
株式会社よろず支援ラボ
担当：${inq.assignee}
〒790-0001 愛媛県松山市一番町1-2-3 ラボビル4F
TEL：089-000-1234
──────────────────────────`;
}

export const CrmView: React.FC<CrmViewProps> = ({
  inquiries,
  techGuideEnabled,
  onAddInquiry,
  onUpdateStatus,
  onSaveDraft,
}) => {
  const [rawMemo, setRawMemo] = useState(
    '瀬戸内水産加工の佐藤様から電話。来週の見積修正を希望、急ぎとのこと。冷蔵倉庫のタブレット連携も相談したいらしい。',
  );
  const [customerName, setCustomerName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [channel, setChannel] = useState<Inquiry['channel']>('電話');
  const [summary, setSummary] = useState('');
  const [category, setCategory] = useState<InquiryCategory>('見積依頼・修正');
  const [priority, setPriority] = useState<InquiryPriority>('中');
  const [assignee, setAssignee] = useState<string>(TEAM_MEMBERS[0]);

  const [isOrganizing, setIsOrganizing] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(inquiries[0]?.id ?? '');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selected = inquiries.find((i) => i.id === selectedId) ?? inquiries[0];

  const handleAiOrganize = () => {
    if (!rawMemo.trim()) return;
    setIsOrganizing(true);
    setTimeout(() => {
      const result = inferFromMemo(rawMemo);
      setCustomerName(result.customerName);
      setContactPerson(result.contactPerson);
      setSummary(result.summary);
      setCategory(result.category);
      setPriority(result.priority);
      setIsOrganizing(false);
    }, 950);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawMemo.trim()) return;
    const nowTime = new Date().toTimeString().slice(0, 5);
    onAddInquiry({
      customerName: customerName.trim() || '新規お問い合わせ顧客',
      contactPerson: contactPerson.trim() || 'ご担当者様',
      channel,
      date: `${todayStr()} ${nowTime}`,
      rawMemo: rawMemo.trim(),
      summary: summary.trim() || rawMemo.trim().slice(0, 50),
      category,
      priority,
      status: '未対応',
      assignee,
    });
    setRawMemo('');
    setCustomerName('');
    setContactPerson('');
    setSummary('');
  };

  const handleGenerateDraft = (inq: Inquiry) => {
    const draft = generateReplyTemplate(inq);
    onSaveDraft(inq.id, draft);
  };

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const openCount = inquiries.filter((i) => i.status === '未対応').length;

  return (
    <div className="space-y-6">
      <TechGuideCallout
        show={techGuideEnabled}
        title="問い合わせ・ミニCRMのAI自動化構成"
        items={[
          {
            service: 'gemini',
            note: '電話メモやフォーム本文を Gemini API へ渡し、要点要約・カテゴリ分類・優先度判定・丁寧な返信下書きを一括生成。',
          },
          {
            service: 'supabase',
            note: '顧客マスタと対応履歴を紐づけて保管。誰がいつ対応したかを属人化させずに共有。',
          },
          {
            service: 'workspace',
            note: '生成した返信下書きを Gmail の下書きフォルダへ自動保存すれば、あとは確認して送信するだけ。',
          },
        ]}
      />

      {/* New Memo + AI Organize */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            <span>新規登録 ＆ AIメモ整理</span>
          </h3>
          <TechBadge
            service="gemini"
            show={techGuideEnabled}
            detail="「AIで整理」ボタンを押すと、実運用では Gemini API が構造化JSON（会社名・要約・分類・優先度）を返します。"
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-2.5">
            <label className="block text-xs font-medium text-slate-600">
              ざっくりとした対応メモ（話し言葉のままでOK）
            </label>
            <textarea
              rows={4}
              value={rawMemo}
              onChange={(e) => setRawMemo(e.target.value)}
              placeholder="例：〇〇社の佐藤様から電話。来週の見積修正を希望、急ぎとのこと"
              className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
            <button
              type="button"
              disabled={isOrganizing || !rawMemo.trim()}
              onClick={handleAiOrganize}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-teal-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:opacity-95 disabled:opacity-60 cursor-pointer"
            >
              {isOrganizing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>AIが内容を整理中...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>AIで整理する（要約・分類・優先度）</span>
                </>
              )}
            </button>
          </div>

          <div className="lg:col-span-6 grid gap-3 sm:grid-cols-2 rounded-xl bg-slate-50 p-4 border border-slate-200/80">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-600">
                顧客名
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="自動入力または手入力"
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-600">
                ご担当者様
              </label>
              <input
                type="text"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="自動入力または手入力"
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-600">
                カテゴリ
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as InquiryCategory)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
              >
                <option value="見積依頼・修正">見積依頼・修正</option>
                <option value="導入相談">導入相談</option>
                <option value="操作サポート">操作サポート</option>
                <option value="保守・障害">保守・障害</option>
                <option value="セミナー・研修">セミナー・研修</option>
                <option value="その他">その他</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-600">
                優先度 / チャネル / 担当
              </label>
              <div className="grid grid-cols-3 gap-1">
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as InquiryPriority)}
                  className="rounded-lg border border-slate-300 bg-white px-1.5 py-1.5 text-xs"
                >
                  <option value="高">高</option>
                  <option value="中">中</option>
                  <option value="低">低</option>
                </select>
                <select
                  value={channel}
                  onChange={(e) =>
                    setChannel(e.target.value as Inquiry['channel'])
                  }
                  className="rounded-lg border border-slate-300 bg-white px-1.5 py-1.5 text-xs"
                >
                  <option value="電話">電話</option>
                  <option value="メール">メール</option>
                  <option value="Webフォーム">Web</option>
                  <option value="訪問">訪問</option>
                </select>
                <select
                  value={assignee}
                  onChange={(e) => setAssignee(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-1 py-1.5 text-xs"
                >
                  {TEAM_MEMBERS.map((m) => (
                    <option key={m} value={m}>
                      {m.split(' ')[0]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-medium text-slate-600">
                AI要約
              </label>
              <input
                type="text"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="「AIで整理する」を押すと自動セットされます"
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>対応履歴に登録</span>
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Timeline + Detail/Draft Panel */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">顧客対応タイムライン</h3>
            {openCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700 border border-rose-200">
                <AlertCircle className="h-3.5 w-3.5" />
                未対応 {openCount} 件
              </span>
            )}
          </div>

          <div className="space-y-2.5">
            {inquiries.map((inq) => {
              const ChannelIcon = CHANNEL_ICONS[inq.channel];
              const isSelected = selected?.id === inq.id;
              return (
                <button
                  key={inq.id}
                  type="button"
                  onClick={() => setSelectedId(inq.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-teal-500 bg-teal-50/40 ring-2 ring-teal-500/15'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${PRIORITY_STYLE[inq.priority]}`}
                      >
                        優先度: {inq.priority}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS_STYLE[inq.status]}`}
                      >
                        {inq.status}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                      <ChannelIcon className="h-3 w-3" />
                      {inq.date}
                    </span>
                  </div>
                  <div className="mt-2 font-bold text-sm text-slate-900">
                    {inq.customerName}
                    <span className="ml-1.5 text-xs font-normal text-slate-500">
                      {inq.contactPerson}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                    {inq.summary}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600">
                      {inq.category}
                    </span>
                    <span>担当: {inq.assignee}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Detail & Reply Draft */}
        <div className="lg:col-span-6">
          {selected && (
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <div className="text-base font-bold text-slate-900">
                    {selected.customerName}
                  </div>
                  <div className="text-xs text-slate-500">
                    {selected.contactPerson} ・ {selected.channel} ・ {selected.date}
                  </div>
                </div>
                <select
                  value={selected.status}
                  onChange={(e) =>
                    onUpdateStatus(selected.id, e.target.value as InquiryStatus)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                >
                  <option value="未対応">未対応</option>
                  <option value="対応中">対応中</option>
                  <option value="完了">完了</option>
                </select>
              </div>

              <div>
                <div className="mb-1 text-xs font-bold text-slate-700">AI要約</div>
                <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-3 text-sm text-slate-800">
                  {selected.summary}
                </div>
              </div>

              <div>
                <div className="mb-1 text-xs font-bold text-slate-700">元のメモ・内容</div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs leading-relaxed text-slate-600">
                  {selected.rawMemo}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleGenerateDraft(selected)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-teal-600 px-4 py-2 text-xs font-semibold text-white hover:opacity-95 cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>丁寧な返信下書きを自動生成</span>
                  </button>

                  {selected.replyDraft && (
                    <button
                      type="button"
                      onClick={() => handleCopy(selected.id, selected.replyDraft!)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      {copiedId === selected.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          <span>コピー完了</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>コピー</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {selected.replyDraft ? (
                  <pre className="whitespace-pre-wrap rounded-xl border border-teal-200 bg-teal-50/40 p-4 font-sans text-xs leading-relaxed text-slate-800 animate-fade-in">
                    {selected.replyDraft}
                  </pre>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-200 p-5 text-center text-xs text-slate-400">
                    上のボタンを押すと、この顧客向けの返信メールテンプレートが自動生成されます
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
