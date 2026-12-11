import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type {
  Language,
  Task,
  TaskFilterView,
  TaskPriority,
} from '../shared/types';
import type { TranslationDictionary } from '../i18n/translations';
import { formatShortDate, getTodayIsoDate } from '../i18n';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface TasksPageProps {
  language: Language;
  t: TranslationDictionary;
  tasks: Task[];
  loading: boolean;
  onCreateTask: (input: {
    title: string;
    description: string;
    priority: TaskPriority;
    dueDate: string | null;
  }) => Promise<void>;
  onUpdateTask: (
    id: string,
    patch: {
      title?: string;
      description?: string;
      priority?: TaskPriority;
      status?: 'pending' | 'completed';
      dueDate?: string | null;
    },
  ) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
  externalCreateTrigger?: number;
}

export function TasksPage({
  language,
  t,
  tasks,
  loading,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
  externalCreateTrigger = 0,
}: TasksPageProps) {
  const [view, setView] = useState<TaskFilterView>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPriority, setFormPriority] = useState<TaskPriority>('medium');
  const [formDueDate, setFormDueDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [lastTrigger, setLastTrigger] = useState(externalCreateTrigger);
  if (externalCreateTrigger !== lastTrigger) {
    setLastTrigger(externalCreateTrigger);
    setEditingTask(null);
    setFormTitle('');
    setFormDescription('');
    setFormPriority('medium');
    setFormDueDate('');
    setFormError(null);
    setModalOpen(true);
  }

  const todayStr = getTodayIsoDate();

  const openCreateModal = () => {
    setEditingTask(null);
    setFormTitle('');
    setFormDescription('');
    setFormPriority('medium');
    setFormDueDate('');
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setFormTitle(task.title);
    setFormDescription(task.description);
    setFormPriority(task.priority);
    setFormDueDate(task.dueDate ?? '');
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      setFormError(t.tasks.fields.title);
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      if (editingTask) {
        await onUpdateTask(editingTask.id, {
          title: formTitle.trim(),
          description: formDescription.trim(),
          priority: formPriority,
          dueDate: formDueDate ? formDueDate : null,
        });
      } else {
        await onCreateTask({
          title: formTitle.trim(),
          description: formDescription.trim(),
          priority: formPriority,
          dueDate: formDueDate ? formDueDate : null,
        });
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDeleteTask(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (view === 'today') {
        if (task.status !== 'pending' || task.dueDate !== todayStr) return false;
      } else if (view === 'upcoming') {
        if (task.status !== 'pending' || !task.dueDate || task.dueDate <= todayStr) {
          return false;
        }
      } else if (view === 'completed') {
        if (task.status !== 'completed') return false;
      }

      if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
        return false;
      }

      if (q) {
        const hay = `${task.title} ${task.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, view, priorityFilter, searchQuery, todayStr]);

  const priorityTextColor = (priority: TaskPriority) => {
    if (priority === 'high') return 'text-[#DC2626] dark:text-[#F87171] font-medium';
    if (priority === 'medium') return 'text-[#D97706] dark:text-[#FBBF24] font-medium';
    return 'text-[#525B66] dark:text-[#9BA3AF]';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t.tasks.title}</h1>
          <p className="mt-1 text-sm text-[#525B66] dark:text-[#9BA3AF]">
            {t.tasks.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-[#3B7A57] hover:bg-[#2F6447] text-white transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{t.tasks.newTask}</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div
          className="inline-flex items-center p-1 rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] overflow-x-auto max-w-full"
          role="tablist"
        >
          {(['all', 'today', 'upcoming', 'completed'] as TaskFilterView[]).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={view === tab}
              onClick={() => setView(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                view === tab
                  ? 'bg-[#3B7A57] text-white'
                  : 'text-[#525B66] dark:text-[#9BA3AF] hover:text-[#14171A] dark:hover:text-[#ECEFF4]'
              }`}
            >
              {t.tasks.views[tab]}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#7A838E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.tasks.searchPlaceholder}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] text-[#14171A] dark:text-[#ECEFF4] placeholder:text-[#7A838E] focus:outline-none focus:ring-2 focus:ring-[#3B7A57]"
            />
          </div>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'all' | TaskPriority)}
            aria-label={t.tasks.priorityFilter}
            className="px-3 py-2 text-sm rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] text-[#14171A] dark:text-[#ECEFF4] focus:outline-none focus:ring-2 focus:ring-[#3B7A57]"
          >
            <option value="all">{t.tasks.priorityFilter}: {t.common.all}</option>
            <option value="high">{t.tasks.priorities.high}</option>
            <option value="medium">{t.tasks.priorities.medium}</option>
            <option value="low">{t.tasks.priorities.low}</option>
          </select>
        </div>
      </div>

      {/* Task List */}
      <div className="rounded-lg border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F]">
        {loading ? (
          <div className="p-6 space-y-3">
            <div className="h-10 rounded bg-[#F0F2F4] dark:bg-[#22262C] animate-pulse" />
            <div className="h-10 rounded bg-[#F0F2F4] dark:bg-[#22262C] animate-pulse" />
            <div className="h-10 rounded bg-[#F0F2F4] dark:bg-[#22262C] animate-pulse" />
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#14171A] dark:text-[#ECEFF4]">
              {t.tasks.emptyTitle}
            </p>
            <p className="mt-1 text-sm text-[#7A838E] dark:text-[#8E96A3]">
              {t.tasks.emptyDescription}
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-[#3B7A57] hover:bg-[#2F6447] text-white transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{t.tasks.newTask}</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#E2E5E9] dark:divide-[#282D34]">
            {filteredTasks.map((task) => {
              const isCompleted = task.status === 'completed';
              const isOverdue =
                !isCompleted && task.dueDate !== null && task.dueDate < todayStr;
              return (
                <div
                  key={task.id}
                  className="px-5 py-3.5 flex items-start justify-between gap-4 hover:bg-[#F6F7F8] dark:hover:bg-[#1F2328] transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateTask(task.id, {
                          status: isCompleted ? 'pending' : 'completed',
                        })
                      }
                      aria-label={
                        isCompleted ? t.tasks.reopenTask : t.tasks.markCompleted
                      }
                      title={
                        isCompleted ? t.tasks.reopenTask : t.tasks.markCompleted
                      }
                      className="mt-0.5 text-[#7A838E] hover:text-[#3B7A57] shrink-0"
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-[#3B7A57] dark:text-[#63B587]" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-sm font-medium break-words ${
                          isCompleted
                            ? 'line-through text-[#7A838E] dark:text-[#6B7280]'
                            : 'text-[#14171A] dark:text-[#ECEFF4]'
                        }`}
                      >
                        {task.title}
                      </div>
                      {task.description && (
                        <p className="mt-1 text-xs text-[#525B66] dark:text-[#9BA3AF] whitespace-pre-wrap break-words">
                          {task.description}
                        </p>
                      )}
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#7A838E] dark:text-[#8E96A3]">
                        <span className={priorityTextColor(task.priority)}>
                          {t.tasks.priorities[task.priority]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {task.dueDate
                            ? task.dueDate === todayStr
                              ? t.common.today
                              : formatShortDate(task.dueDate, language)
                            : t.common.noDate}
                        </span>
                        {isOverdue && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#DC2626] dark:text-[#F87171] font-medium">
                              {t.tasks.overdue}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(task)}
                      aria-label={t.common.edit}
                      title={t.common.edit}
                      className="p-2 rounded-md text-[#525B66] dark:text-[#9BA3AF] hover:bg-[#E9ECEF] dark:hover:bg-[#272C33] hover:text-[#14171A] dark:hover:text-[#ECEFF4] transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(task)}
                      aria-label={t.common.delete}
                      title={t.common.delete}
                      className="p-2 rounded-md text-[#525B66] dark:text-[#9BA3AF] hover:bg-[#FEE2E2] dark:hover:bg-[#3B1D1D] hover:text-[#DC2626] dark:hover:text-[#F87171] transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        title={editingTask ? t.tasks.editTask : t.tasks.newTask}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#525B66] dark:text-[#9BA3AF] mb-1.5">
              {t.tasks.fields.title}
            </label>
            <input
              type="text"
              required
              maxLength={240}
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder={t.tasks.fields.titlePlaceholder}
              className="w-full px-3 py-2 text-sm rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-[#F6F7F8] dark:bg-[#111315] text-[#14171A] dark:text-[#ECEFF4] focus:outline-none focus:ring-2 focus:ring-[#3B7A57]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#525B66] dark:text-[#9BA3AF] mb-1.5">
              {t.tasks.fields.description}
            </label>
            <textarea
              rows={3}
              maxLength={4000}
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder={t.tasks.fields.descriptionPlaceholder}
              className="w-full px-3 py-2 text-sm rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-[#F6F7F8] dark:bg-[#111315] text-[#14171A] dark:text-[#ECEFF4] focus:outline-none focus:ring-2 focus:ring-[#3B7A57]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#525B66] dark:text-[#9BA3AF] mb-1.5">
                {t.tasks.fields.priority}
              </label>
              <select
                value={formPriority}
                onChange={(e) => setFormPriority(e.target.value as TaskPriority)}
                className="w-full px-3 py-2 text-sm rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-[#F6F7F8] dark:bg-[#111315] text-[#14171A] dark:text-[#ECEFF4] focus:outline-none focus:ring-2 focus:ring-[#3B7A57]"
              >
                <option value="low">{t.tasks.priorities.low}</option>
                <option value="medium">{t.tasks.priorities.medium}</option>
                <option value="high">{t.tasks.priorities.high}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#525B66] dark:text-[#9BA3AF] mb-1.5">
                {t.tasks.fields.dueDate}
              </label>
              <input
                type="date"
                value={formDueDate}
                onChange={(e) => setFormDueDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-[#F6F7F8] dark:bg-[#111315] text-[#14171A] dark:text-[#ECEFF4] focus:outline-none focus:ring-2 focus:ring-[#3B7A57]"
              />
            </div>
          </div>

          {formError && (
            <p className="text-xs text-[#DC2626] dark:text-[#F87171]">{formError}</p>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm font-medium rounded-md border border-[#E2E5E9] dark:border-[#282D34] hover:bg-[#F0F2F4] dark:hover:bg-[#23272E]"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-medium rounded-md bg-[#3B7A57] hover:bg-[#2F6447] text-white disabled:opacity-50"
            >
              {editingTask ? t.common.save : t.common.create}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t.tasks.deleteConfirmTitle}
        body={t.tasks.deleteConfirmBody}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
