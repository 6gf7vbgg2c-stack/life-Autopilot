import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Circle,
  Plus,
  Send,
} from 'lucide-react';
import type {
  ActivityEvent,
  Language,
  MemoryItem,
  NavSection,
  Task,
} from '../shared/types';
import type { TranslationDictionary } from '../i18n/translations';
import {
  formatDisplayDate,
  formatShortDate,
  formatTimestamp,
  getGreetingKey,
  getTodayIsoDate,
} from '../i18n';

interface HomePageProps {
  language: Language;
  t: TranslationDictionary;
  tasks: Task[];
  memories: MemoryItem[];
  activity: ActivityEvent[];
  onNavigate: (section: NavSection) => void;
  onQuickPrompt: (prompt: string) => void;
  onToggleTaskStatus: (task: Task) => void;
  onOpenNewTask: () => void;
}

export function HomePage({
  language,
  t,
  tasks,
  memories,
  activity,
  onNavigate,
  onQuickPrompt,
  onToggleTaskStatus,
  onOpenNewTask,
}: HomePageProps) {
  const [quickInput, setQuickInput] = useState('');

  const greetingKey = getGreetingKey();
  const todayStr = getTodayIsoDate();

  const pendingTasks = tasks.filter((item) => item.status === 'pending');
  const completedTasks = tasks.filter((item) => item.status === 'completed');
  const dueTodayTasks = pendingTasks.filter((item) => item.dueDate === todayStr);
  const importantTasks = pendingTasks
    .filter((item) => item.priority === 'high')
    .slice(0, 5);
  const upcomingTasks = pendingTasks
    .filter((item) => item.dueDate !== null && item.dueDate >= todayStr)
    .sort((a, b) => (a.dueDate! < b.dueDate! ? -1 : a.dueDate! > b.dueDate! ? 1 : 0))
    .slice(0, 5);

  const totalTasks = tasks.length;
  const completionRate =
    totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 0;

  const recentActivity = activity.slice(0, 6);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickInput.trim();
    if (!trimmed) return;
    setQuickInput('');
    onQuickPrompt(trimmed);
  };

  return (
    <div className="space-y-6">
      {/* Header & Greeting */}
      <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#525B66] dark:text-[#9BA3AF]">
            {formatDisplayDate(new Date(), language)}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-[#14171A] dark:text-[#ECEFF4]">
            {t.greetings[greetingKey]}
          </h1>
          <p className="mt-1 text-sm text-[#525B66] dark:text-[#9BA3AF]">
            {t.home.dailyOverviewSummary}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenNewTask}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] text-[#14171A] dark:text-[#ECEFF4] hover:bg-[#F0F2F4] dark:hover:bg-[#23272E] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{t.home.addTask}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('assistant')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-[#3B7A57] hover:bg-[#2F6447] text-white transition-colors whitespace-nowrap shrink-0"
          >
            <span>{t.home.openAssistant}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Quick Assistant Access */}
      <section className="rounded-lg border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] p-5">
        <label
          htmlFor="home-quick-assistant"
          className="block text-sm font-semibold text-[#14171A] dark:text-[#ECEFF4]"
        >
          {t.home.quickAssistantTitle}
        </label>
        <form onSubmit={handleQuickSubmit} className="mt-3 flex flex-col sm:flex-row gap-2.5">
          <input
            id="home-quick-assistant"
            type="text"
            value={quickInput}
            onChange={(e) => setQuickInput(e.target.value)}
            placeholder={t.home.quickAssistantPlaceholder}
            className="flex-1 min-w-0 px-3.5 py-2.5 text-sm rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-[#F6F7F8] dark:bg-[#111315] text-[#14171A] dark:text-[#ECEFF4] placeholder:text-[#7A838E] focus:outline-none focus:ring-2 focus:ring-[#3B7A57]"
          />
          <button
            type="submit"
            disabled={!quickInput.trim()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-md bg-[#3B7A57] hover:bg-[#2F6447] text-white transition-colors whitespace-nowrap shrink-0 disabled:opacity-45 disabled:pointer-events-none"
          >
            <Send className="w-4 h-4" />
            <span>{t.home.quickAssistantButton}</span>
          </button>
        </form>
      </section>

      {/* Compact Personal Productivity Overview */}
      <section aria-label={t.home.productivityTitle}>
        <div className="rounded-lg border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] grid grid-cols-2 lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x divide-[#E2E5E9] dark:divide-[#282D34]">
          <div className="p-4">
            <div className="text-xs text-[#525B66] dark:text-[#9BA3AF]">
              {t.home.pendingLabel}
            </div>
            <div className="mt-1.5 text-2xl font-semibold font-mono tabular-nums">
              {pendingTasks.length}
            </div>
          </div>
          <div className="p-4 border-l border-[#E2E5E9] dark:border-[#282D34] lg:border-l-0">
            <div className="text-xs text-[#525B66] dark:text-[#9BA3AF]">
              {t.home.dueTodayLabel}
            </div>
            <div className="mt-1.5 text-2xl font-semibold font-mono tabular-nums">
              {dueTodayTasks.length}
            </div>
          </div>
          <div className="p-4">
            <div className="text-xs text-[#525B66] dark:text-[#9BA3AF]">
              {t.home.completedLabel}
            </div>
            <div className="mt-1.5 text-2xl font-semibold font-mono tabular-nums">
              {completedTasks.length}
            </div>
          </div>
          <div className="p-4 border-l border-[#E2E5E9] dark:border-[#282D34] lg:border-l-0">
            <div className="text-xs text-[#525B66] dark:text-[#9BA3AF]">
              {t.home.memoriesSavedLabel}
            </div>
            <div className="mt-1.5 text-2xl font-semibold font-mono tabular-nums">
              {memories.length}
            </div>
          </div>
          <div className="p-4 col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between text-xs text-[#525B66] dark:text-[#9BA3AF]">
              <span>{t.home.completionRateLabel}</span>
              <span className="font-mono tabular-nums font-medium text-[#14171A] dark:text-[#ECEFF4]">
                {completionRate}%
              </span>
            </div>
            <div className="mt-3 h-1.5 w-full rounded-full bg-[#E9ECEF] dark:bg-[#242830] overflow-hidden">
              <div
                className="h-full bg-[#3B7A57] transition-[width] duration-200"
                style={{ width: `${completionRate}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Grid: Important Tasks, Upcoming Tasks, Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Important Tasks */}
        <section className="rounded-lg border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] flex flex-col">
          <div className="px-5 py-3.5 border-b border-[#E2E5E9] dark:border-[#282D34] flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">{t.home.importantTasksTitle}</h2>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="text-xs font-medium text-[#2E6B49] dark:text-[#63B587] hover:underline whitespace-nowrap shrink-0"
            >
              {t.home.viewAllTasks}
            </button>
          </div>
          <div className="divide-y divide-[#E2E5E9] dark:divide-[#282D34]">
            {importantTasks.length === 0 ? (
              <p className="p-5 text-sm text-[#7A838E] dark:text-[#8E96A3]">
                {t.home.noImportantTasks}
              </p>
            ) : (
              importantTasks.map((task) => (
                <div
                  key={task.id}
                  className="px-5 py-3 flex items-start gap-3 hover:bg-[#F6F7F8] dark:hover:bg-[#1F2328] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onToggleTaskStatus(task)}
                    aria-label={t.tasks.markCompleted}
                    className="mt-0.5 text-[#7A838E] hover:text-[#3B7A57] shrink-0"
                  >
                    <Circle className="w-4 h-4" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">{task.title}</div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-[#7A838E] dark:text-[#8E96A3]">
                      <span className="text-[#DC2626] dark:text-[#F87171] font-medium">
                        {t.tasks.priorities[task.priority]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {task.dueDate
                          ? formatShortDate(task.dueDate, language)
                          : t.common.noDate}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Upcoming Tasks */}
        <section className="rounded-lg border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] flex flex-col">
          <div className="px-5 py-3.5 border-b border-[#E2E5E9] dark:border-[#282D34] flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">{t.home.upcomingTasksTitle}</h2>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="text-xs font-medium text-[#2E6B49] dark:text-[#63B587] hover:underline whitespace-nowrap shrink-0"
            >
              {t.home.viewAllTasks}
            </button>
          </div>
          <div className="divide-y divide-[#E2E5E9] dark:divide-[#282D34]">
            {upcomingTasks.length === 0 ? (
              <p className="p-5 text-sm text-[#7A838E] dark:text-[#8E96A3]">
                {t.home.noUpcomingTasks}
              </p>
            ) : (
              upcomingTasks.map((task) => (
                <div
                  key={task.id}
                  className="px-5 py-3 flex items-start gap-3 hover:bg-[#F6F7F8] dark:hover:bg-[#1F2328] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onToggleTaskStatus(task)}
                    aria-label={t.tasks.markCompleted}
                    className="mt-0.5 text-[#7A838E] hover:text-[#3B7A57] shrink-0"
                  >
                    {task.status === 'completed' ? (
                      <Check className="w-4 h-4 text-[#3B7A57]" />
                    ) : (
                      <Circle className="w-4 h-4" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">{task.title}</div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-[#7A838E] dark:text-[#8E96A3]">
                      <span>{t.tasks.priorities[task.priority]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {task.dueDate === todayStr
                          ? t.common.today
                          : formatShortDate(task.dueDate!, language)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Recent Activity */}
      <section className="rounded-lg border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F]">
        <div className="px-5 py-3.5 border-b border-[#E2E5E9] dark:border-[#282D34] flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">{t.home.recentActivityTitle}</h2>
          <button
            type="button"
            onClick={() => onNavigate('activity')}
            className="text-xs font-medium text-[#2E6B49] dark:text-[#63B587] hover:underline whitespace-nowrap shrink-0"
          >
            {t.home.viewAllActivity}
          </button>
        </div>
        <div className="divide-y divide-[#E2E5E9] dark:divide-[#282D34]">
          {recentActivity.length === 0 ? (
            <p className="p-5 text-sm text-[#7A838E] dark:text-[#8E96A3]">
              {t.home.noRecentActivity}
            </p>
          ) : (
            recentActivity.map((event) => (
              <div
                key={event.id}
                className="px-5 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-medium text-[#14171A] dark:text-[#ECEFF4] whitespace-nowrap">
                    {t.activity.eventLabels[event.type]}
                  </span>
                  {event.description && (
                    <>
                      <span className="text-[#7A838E]" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-[#525B66] dark:text-[#9BA3AF] truncate">
                        {event.description}
                      </span>
                    </>
                  )}
                </div>
                <span className="text-xs font-mono tabular-nums text-[#7A838E] dark:text-[#8E96A3] shrink-0">
                  {formatTimestamp(event.createdAt, language)}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
