import React, { useEffect, useMemo, useState } from 'react';
import {
  Play,
  Square,
  Plus,
  Clock,
  CheckCircle2,
  Circle,
  Loader,
  BarChart3,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import type { TaskItem, TaskStatus, WorkCategory, WorkLog } from '../../types';
import { TEAM_MEMBERS } from '../../data/initialData';
import { formatDuration, formatHoursMinutes, todayStr } from '../../utils/format';
import { TechBadge, TechGuideCallout } from '../TechBadge';

interface TasksViewProps {
  tasks: TaskItem[];
  workLogs: WorkLog[];
  techGuideEnabled: boolean;
  onAddLog: (log: Omit<WorkLog, 'id'>) => void;
  onAddTask: (task: Omit<TaskItem, 'id'>) => void;
  onUpdateTaskStatus: (id: string, status: TaskStatus) => void;
}

const WORK_CATEGORIES: WorkCategory[] = [
  '営業・提案',
  '設計・事務',
  '見積・請求',
  '現場・対応',
  '社内会議',
  'その他',
];

const COLUMNS: { status: TaskStatus; color: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { status: '未着手', color: 'border-slate-300 bg-slate-50', icon: Circle },
  { status: '進行中', color: 'border-blue-300 bg-blue-50/50', icon: Loader },
  { status: '完了', color: 'border-emerald-300 bg-emerald-50/50', icon: CheckCircle2 },
];

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  workLogs,
  techGuideEnabled,
  onAddLog,
  onAddTask,
  onUpdateTaskStatus,
}) => {
  // Mini timer state
  const [timerCategory, setTimerCategory] = useState<WorkCategory>('営業・提案');
  const [timerProject, setTimerProject] = useState('冬季DXセミナー');
  const [timerAssignee, setTimerAssignee] = useState<string>(TEAM_MEMBERS[0]);
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Quick task form
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState<WorkCategory>('設計・事務');
  const [newTaskAssignee, setNewTaskAssignee] = useState<string>(TEAM_MEMBERS[1]);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  const handleStopAndSave = () => {
    setIsRunning(false);
    // Ensure at least 15 minutes demo feel? No, record real elapsed or minimum 60s if user clicks quickly
    const recorded = Math.max(elapsedSeconds, 60);
    onAddLog({
      date: todayStr(),
      category: timerCategory,
      project: timerProject.trim() || '一般業務',
      assignee: timerAssignee,
      durationSeconds: recorded,
      note: `ワンクリック計測（${elapsedSeconds < 60 ? 'デモ記録 1分' : formatHoursMinutes(recorded)}）`,
    });
    setElapsedSeconds(0);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddTask({
      title: newTaskTitle.trim(),
      project: '通常業務',
      category: newTaskCategory,
      assignee: newTaskAssignee,
      dueDate: todayStr(),
      priority: '中',
      status: '未着手',
      estimatedMinutes: 60,
    });
    setNewTaskTitle('');
  };

  const byAssignee = useMemo(() => {
    const map = new Map<string, number>();
    for (const log of workLogs) {
      map.set(log.assignee, (map.get(log.assignee) ?? 0) + log.durationSeconds / 3600);
    }
    return Array.from(map.entries()).map(([name, hours]) => ({
      name,
      hours: Number(hours.toFixed(1)),
    }));
  }, [workLogs]);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const log of workLogs) {
      map.set(log.category, (map.get(log.category) ?? 0) + log.durationSeconds / 3600);
    }
    return Array.from(map.entries()).map(([name, hours]) => ({
      name,
      hours: Number(hours.toFixed(1)),
    }));
  }, [workLogs]);

  return (
    <div className="space-y-6">
      <TechGuideCallout
        show={techGuideEnabled}
        title="タスク進捗・工数計測の実運用構成"
        items={[
          {
            service: 'supabase',
            note: '開始/停止の打刻時刻を work_logs テーブルに保存。スマホからもリアルタイム同期でチーム全員の稼働状況を把握。',
          },
          {
            service: 'workspace',
            note: '終業時刻に未記録メンバーへ Google Chat / メールでリマインド通知を送信。',
          },
          {
            service: 'gemini',
            note: '1週間分の作業ログから「週次日報サマリー」を自動生成し、朝礼・報告の手間を短縮。',
          },
        ]}
      />

      {/* One-Click Timer Bar */}
      <div className="rounded-2xl border border-teal-200 bg-gradient-to-r from-slate-900 via-blue-900 to-teal-800 p-5 text-white shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-teal-100">
            <Clock className="h-4 w-4" />
            <span>ワンクリック計測バー（停止すると下の作業ログへ自動追記）</span>
          </div>
          <TechBadge
            service="supabase"
            show={techGuideEnabled}
            detail="タイマー停止時に DB へ即座に INSERT し、担当者別・区分別グラフをリアルタイム更新します。"
          />
        </div>

        <div className="grid gap-3 md:grid-cols-12 items-center">
          <select
            value={timerCategory}
            onChange={(e) => setTimerCategory(e.target.value as WorkCategory)}
            disabled={isRunning}
            className="md:col-span-3 rounded-xl border border-white/20 bg-white/10 px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-teal-300 disabled:opacity-60"
          >
            {WORK_CATEGORIES.map((c) => (
              <option key={c} value={c} className="text-slate-900">
                {c}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={timerProject}
            onChange={(e) => setTimerProject(e.target.value)}
            disabled={isRunning}
            placeholder="案件名を入力..."
            className="md:col-span-3 rounded-xl border border-white/20 bg-white/10 px-3 py-2.5 text-sm text-white placeholder-blue-200/70 focus:outline-none focus:ring-2 focus:ring-teal-300 disabled:opacity-60"
          />

          <select
            value={timerAssignee}
            onChange={(e) => setTimerAssignee(e.target.value)}
            disabled={isRunning}
            className="md:col-span-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2.5 text-sm text-white focus:outline-none disabled:opacity-60"
          >
            {TEAM_MEMBERS.map((m) => (
              <option key={m} value={m} className="text-slate-900">
                {m}
              </option>
            ))}
          </select>

          <div className="md:col-span-2 text-center font-mono text-2xl font-bold tracking-wider tabular-nums">
            {formatDuration(elapsedSeconds)}
          </div>

          <div className="md:col-span-2">
            {!isRunning ? (
              <button
                type="button"
                onClick={() => setIsRunning(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-400 px-4 py-2.5 text-sm font-bold text-slate-900 hover:bg-teal-300 transition-colors cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>開始</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStopAndSave}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-400 transition-colors cursor-pointer"
              >
                <Square className="h-4 w-4 fill-current" />
                <span>停止・記録</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-slate-900">進捗ボード（タスク管理）</h3>
          <form onSubmit={handleAddTask} className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="新しいタスクを追加..."
              className="w-52 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-teal-500 focus:outline-none"
            />
            <select
              value={newTaskCategory}
              onChange={(e) => setNewTaskCategory(e.target.value as WorkCategory)}
              className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
            >
              {WORK_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={newTaskAssignee}
              onChange={(e) => setNewTaskAssignee(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
            >
              {TEAM_MEMBERS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              追加
            </button>
          </form>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {COLUMNS.map(({ status, color, icon: Icon }) => {
            const colTasks = tasks.filter((t) => t.status === status);
            return (
              <div
                key={status}
                className={`rounded-2xl border p-3.5 ${color} space-y-2.5`}
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <Icon className="h-4 w-4 text-slate-600" />
                    <span>{status}</span>
                  </div>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-slate-600 border border-slate-200">
                    {colTasks.length}
                  </span>
                </div>

                {colTasks.map((task) => (
                  <div
                    key={task.id}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                        {task.category}
                      </span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          task.priority === '高'
                            ? 'bg-rose-100 text-rose-700'
                            : task.priority === '中'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        優先度: {task.priority}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900 leading-snug">
                      {task.title}
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>{task.assignee}</span>
                      <span>期限: {task.dueDate}</span>
                    </div>
                    <div className="flex items-center gap-1 pt-1 border-t border-slate-100">
                      {(['未着手', '進行中', '完了'] as TaskStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => onUpdateTaskStatus(task.id, st)}
                          className={`flex-1 rounded-md py-1 text-[10px] font-semibold transition-colors cursor-pointer ${
                            task.status === st
                              ? 'bg-slate-900 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <BarChart3 className="h-4 w-4 text-blue-600" />
            <span>担当者別 作業時間サマリー</span>
          </h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byAssignee} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} unit="h" />
                <Tooltip formatter={(v) => [`${v} 時間`, '累計']} />
                <Bar dataKey="hours" fill="#2563eb" radius={[6, 6, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <BarChart3 className="h-4 w-4 text-teal-600" />
            <span>業務区分別 作業時間サマリー</span>
          </h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCategory} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} unit="h" />
                <Tooltip formatter={(v) => [`${v} 時間`, '累計']} />
                <Bar dataKey="hours" fill="#0d9488" radius={[6, 6, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Work Log History */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h3 className="text-sm font-bold text-slate-900">作業ログ履歴（最新順）</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-5 py-2.5">日付</th>
                <th className="px-4 py-2.5">区分</th>
                <th className="px-4 py-2.5">案件・メモ</th>
                <th className="px-4 py-2.5">担当者</th>
                <th className="px-5 py-2.5 text-right">記録時間</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {workLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-2.5 text-xs text-slate-600 whitespace-nowrap">
                    {log.date}
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    <span className="rounded-md bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-700">
                      {log.category}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="font-medium text-slate-800">{log.project}</div>
                    <div className="text-xs text-slate-500">{log.note}</div>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-slate-700 whitespace-nowrap">
                    {log.assignee}
                  </td>
                  <td className="px-5 py-2.5 text-right font-semibold text-slate-900 whitespace-nowrap">
                    {formatHoursMinutes(log.durationSeconds)}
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
