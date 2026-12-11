import { useMemo, useState } from 'react';
import { Bookmark, Pencil, Plus, Search, ShieldCheck, Trash2 } from 'lucide-react';
import type { Language, MemoryCategory, MemoryItem } from '../shared/types';
import type { TranslationDictionary } from '../i18n/translations';
import { formatTimestamp } from '../i18n';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface MemoryPageProps {
  language: Language;
  t: TranslationDictionary;
  memories: MemoryItem[];
  loading: boolean;
  onCreateMemory: (input: {
    title: string;
    content: string;
    category: MemoryCategory;
    important: boolean;
  }) => Promise<void>;
  onUpdateMemory: (
    id: string,
    patch: {
      title?: string;
      content?: string;
      category?: MemoryCategory;
      important?: boolean;
    },
  ) => Promise<void>;
  onDeleteMemory: (id: string) => Promise<void>;
}

const CATEGORIES: MemoryCategory[] = [
  'preferences',
  'goals',
  'education',
  'work',
  'routines',
  'other',
];

export function MemoryPage({
  language,
  t,
  memories,
  loading,
  onCreateMemory,
  onUpdateMemory,
  onDeleteMemory,
}: MemoryPageProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | MemoryCategory>('all');
  const [importantOnly, setImportantOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMemory, setEditingMemory] = useState<MemoryItem | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formCategory, setFormCategory] = useState<MemoryCategory>('preferences');
  const [formImportant, setFormImportant] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<MemoryItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreateModal = () => {
    setEditingMemory(null);
    setFormTitle('');
    setFormContent('');
    setFormCategory('preferences');
    setFormImportant(false);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (memory: MemoryItem) => {
    setEditingMemory(memory);
    setFormTitle(memory.title);
    setFormContent(memory.content);
    setFormCategory(memory.category);
    setFormImportant(memory.important);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formContent.trim()) {
      setFormError(`${t.memory.fields.title} / ${t.memory.fields.content}`);
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      if (editingMemory) {
        await onUpdateMemory(editingMemory.id, {
          title: formTitle.trim(),
          content: formContent.trim(),
          category: formCategory,
          important: formImportant,
        });
      } else {
        await onCreateMemory({
          title: formTitle.trim(),
          content: formContent.trim(),
          category: formCategory,
          important: formImportant,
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
      await onDeleteMemory(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const filteredMemories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return memories.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }
      if (importantOnly && !item.important) {
        return false;
      }
      if (q) {
        const hay = `${item.title} ${item.content}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [memories, categoryFilter, importantOnly, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t.memory.title}</h1>
          <p className="mt-1 text-sm text-[#525B66] dark:text-[#9BA3AF]">
            {t.memory.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-[#3B7A57] hover:bg-[#2F6447] text-white transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{t.memory.addMemory}</span>
        </button>
      </div>

      {/* Explicit Approval & Privacy Note */}
      <div className="rounded-lg border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] px-4 py-3 flex items-start gap-3 text-xs text-[#525B66] dark:text-[#9BA3AF]">
        <ShieldCheck className="w-4 h-4 text-[#3B7A57] dark:text-[#63B587] shrink-0 mt-0.5" />
        <span>{t.memory.privacyRuleNote}</span>
      </div>

      {/* Search & Category Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'all' | MemoryCategory)}
            aria-label={t.memory.fields.category}
            className="px-3 py-2 text-sm rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] text-[#14171A] dark:text-[#ECEFF4] focus:outline-none focus:ring-2 focus:ring-[#3B7A57]"
          >
            <option value="all">{t.memory.allCategories}</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {t.memory.categories[cat]}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setImportantOnly((v) => !v)}
            className={`inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
              importantOnly
                ? 'border-[#3B7A57] bg-[#3B7A57]/12 text-[#2E6B49] dark:text-[#63B587]'
                : 'border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] text-[#525B66] dark:text-[#9BA3AF]'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            <span>{t.memory.importantOnly}</span>
          </button>
        </div>

        <div className="relative lg:w-72">
          <Search className="w-4 h-4 text-[#7A838E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.memory.searchPlaceholder}
            className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] text-[#14171A] dark:text-[#ECEFF4] placeholder:text-[#7A838E] focus:outline-none focus:ring-2 focus:ring-[#3B7A57]"
          />
        </div>
      </div>

      {/* Memory List */}
      <div className="rounded-lg border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F]">
        {loading ? (
          <div className="p-6 space-y-3">
            <div className="h-16 rounded bg-[#F0F2F4] dark:bg-[#22262C] animate-pulse" />
            <div className="h-16 rounded bg-[#F0F2F4] dark:bg-[#22262C] animate-pulse" />
          </div>
        ) : filteredMemories.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#14171A] dark:text-[#ECEFF4]">
              {t.memory.emptyTitle}
            </p>
            <p className="mt-1 text-sm text-[#7A838E] dark:text-[#8E96A3] max-w-md mx-auto">
              {t.memory.emptyDescription}
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-[#3B7A57] hover:bg-[#2F6447] text-white transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{t.memory.addMemory}</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#E2E5E9] dark:divide-[#282D34]">
            {filteredMemories.map((item) => (
              <div
                key={item.id}
                className="px-5 py-4 flex items-start justify-between gap-4 hover:bg-[#F6F7F8] dark:hover:bg-[#1F2328] transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-[#14171A] dark:text-[#ECEFF4] break-words">
                      {item.title}
                    </h3>
                    {item.important && (
                      <span className="text-xs font-medium text-[#2E6B49] dark:text-[#63B587]">
                        · {t.common.important}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-[#525B66] dark:text-[#9BA3AF] whitespace-pre-wrap break-words leading-relaxed">
                    {item.content}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#7A838E] dark:text-[#8E96A3]">
                    <span>{t.memory.categories[item.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {t.memory.updatedLabel}: {formatTimestamp(item.updatedAt, language)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[11px]">{item.id.slice(0, 8)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateMemory(item.id, { important: !item.important })
                    }
                    aria-label={t.memory.fields.important}
                    title={t.memory.fields.important}
                    className={`p-2 rounded-md transition-colors ${
                      item.important
                        ? 'text-[#2E6B49] dark:text-[#63B587] bg-[#3B7A57]/10'
                        : 'text-[#525B66] dark:text-[#9BA3AF] hover:bg-[#E9ECEF] dark:hover:bg-[#272C33]'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    aria-label={t.common.edit}
                    title={t.common.edit}
                    className="p-2 rounded-md text-[#525B66] dark:text-[#9BA3AF] hover:bg-[#E9ECEF] dark:hover:bg-[#272C33] hover:text-[#14171A] dark:hover:text-[#ECEFF4] transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    aria-label={t.common.delete}
                    title={t.common.delete}
                    className="p-2 rounded-md text-[#525B66] dark:text-[#9BA3AF] hover:bg-[#FEE2E2] dark:hover:bg-[#3B1D1D] hover:text-[#DC2626] dark:hover:text-[#F87171] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        title={editingMemory ? t.memory.editMemory : t.memory.addMemory}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#525B66] dark:text-[#9BA3AF] mb-1.5">
              {t.memory.fields.title}
            </label>
            <input
              type="text"
              required
              maxLength={200}
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder={t.memory.fields.titlePlaceholder}
              className="w-full px-3 py-2 text-sm rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-[#F6F7F8] dark:bg-[#111315] text-[#14171A] dark:text-[#ECEFF4] focus:outline-none focus:ring-2 focus:ring-[#3B7A57]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#525B66] dark:text-[#9BA3AF] mb-1.5">
              {t.memory.fields.category}
            </label>
            <select
              value={formCategory}
              onChange={(e) => setFormCategory(e.target.value as MemoryCategory)}
              className="w-full px-3 py-2 text-sm rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-[#F6F7F8] dark:bg-[#111315] text-[#14171A] dark:text-[#ECEFF4] focus:outline-none focus:ring-2 focus:ring-[#3B7A57]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t.memory.categories[cat]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#525B66] dark:text-[#9BA3AF] mb-1.5">
              {t.memory.fields.content}
            </label>
            <textarea
              rows={4}
              required
              maxLength={4000}
              value={formContent}
              onChange={(e) => setFormContent(e.target.value)}
              placeholder={t.memory.fields.contentPlaceholder}
              className="w-full px-3 py-2 text-sm rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-[#F6F7F8] dark:bg-[#111315] text-[#14171A] dark:text-[#ECEFF4] focus:outline-none focus:ring-2 focus:ring-[#3B7A57]"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm cursor-pointer select-none">
            <input
              type="checkbox"
              checked={formImportant}
              onChange={(e) => setFormImportant(e.target.checked)}
              className="w-4 h-4 rounded border-[#E2E5E9] dark:border-[#282D34] accent-[#3B7A57]"
            />
            <span>{t.memory.fields.important}</span>
          </label>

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
              {editingMemory ? t.common.save : t.common.create}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t.memory.deleteConfirmTitle}
        body={t.memory.deleteConfirmBody}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
