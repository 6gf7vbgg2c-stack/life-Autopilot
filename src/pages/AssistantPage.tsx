import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Brain,
  Check,
  CheckSquare,
  ListTodo,
  MessageSquarePlus,
  Mic,
  MicOff,
  PanelLeft,
  Send,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AiStatus,
  ChatMessage,
  Conversation,
  Language,
  SmartActionType,
  SuggestedMemoryDraft,
  SuggestedTaskDraft,
} from '../shared/types';
import type { TranslationDictionary } from '../i18n/translations';
import { formatShortDate, formatTimestamp } from '../i18n';
import { MarkdownText } from '../components/MarkdownText';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Modal } from '../components/Modal';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstanceLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

const SPEECH_LANG_MAP: Record<Language, string> = {
  ru: 'ru-RU',
  uz: 'uz-UZ',
  en: 'en-US',
};

interface AssistantPageProps {
  language: Language;
  t: TranslationDictionary;
  aiStatus: AiStatus | null;
  conversations: Conversation[];
  activeConversationId: string | null;
  messages: ChatMessage[];
  loadingMessages: boolean;
  sending: boolean;
  chatError: string | null;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => Promise<void>;
  onDeleteConversation: (id: string) => Promise<void>;
  onClearAllConversations: () => Promise<void>;
  onSendMessage: (message: string) => Promise<void>;
  onTriggerSmartAction: (action: SmartActionType, goalText?: string) => Promise<void>;
  onResolveSuggestion: (
    messageId: string,
    kind: 'memory' | 'task',
    suggestionId: string,
    action: 'approve' | 'dismiss',
    payload?: SuggestedMemoryDraft | SuggestedTaskDraft,
  ) => Promise<void>;
}

export function AssistantPage({
  language,
  t,
  aiStatus,
  conversations,
  activeConversationId,
  messages,
  loadingMessages,
  sending,
  chatError,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  onClearAllConversations,
  onSendMessage,
  onTriggerSmartAction,
  onResolveSuggestion,
}: AssistantPageProps) {
  const [input, setInput] = useState('');
  const [showSidebarMobile, setShowSidebarMobile] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);

  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [goalInput, setGoalInput] = useState('');

  const [resolvingKey, setResolvingKey] = useState<string | null>(null);

  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const speechSupported = useMemo(() => Boolean(getSpeechRecognitionCtor()), []);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, sending]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending || !aiStatus?.configured) return;
    setInput('');
    await onSendMessage(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSubmit();
    }
  };

  const handleSmartActionClick = async (action: SmartActionType) => {
    if (sending || !aiStatus?.configured) return;
    if (action === 'goal_breakdown') {
      setGoalInput('');
      setGoalModalOpen(true);
      return;
    }
    await onTriggerSmartAction(action);
  };

  const handleGoalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = goalInput.trim();
    if (!trimmed || sending) return;
    setGoalModalOpen(false);
    setGoalInput('');
    await onTriggerSmartAction('goal_breakdown', trimmed);
  };

  const handleToggleVoice = () => {
    if (!speechSupported) return;
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = SPEECH_LANG_MAP[language];
    rec.interimResults = false;
    rec.continuous = false;
    rec.onresult = (event) => {
      const result = event.results[0]?.[0]?.transcript?.trim();
      if (result) {
        setInput((prev) => (prev ? `${prev} ${result}` : result));
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const handleConfirmDeleteConversation = async () => {
    if (!confirmDeleteId) return;
    setClearing(true);
    try {
      await onDeleteConversation(confirmDeleteId);
      setConfirmDeleteId(null);
    } finally {
      setClearing(false);
    }
  };

  const handleConfirmClearAll = async () => {
    setClearing(true);
    try {
      await onClearAllConversations();
      setConfirmClearAll(false);
    } finally {
      setClearing(false);
    }
  };

  const handleSuggestion = async (
    messageId: string,
    kind: 'memory' | 'task',
    suggestionId: string,
    action: 'approve' | 'dismiss',
    payload?: SuggestedMemoryDraft | SuggestedTaskDraft,
  ) => {
    const key = `${messageId}:${suggestionId}`;
    setResolvingKey(key);
    try {
      await onResolveSuggestion(messageId, kind, suggestionId, action, payload);
    } finally {
      setResolvingKey(null);
    }
  };

  const aiMissing = aiStatus !== null && !aiStatus.configured;

  const smartActionsList: Array<{ id: SmartActionType; icon: typeof ListTodo }> = [
    { id: 'daily_plan', icon: ListTodo },
    { id: 'suggest_priorities', icon: CheckSquare },
    { id: 'summarize_memories', icon: Brain },
    { id: 'organize_tasks', icon: ListTodo },
    { id: 'goal_breakdown', icon: Target },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t.assistant.title}</h1>
          <p className="mt-1 text-sm text-[#525B66] dark:text-[#9BA3AF]">
            {t.assistant.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowSidebarMobile((v) => !v)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F]"
          >
            <PanelLeft className="w-4 h-4" />
            <span>{t.assistant.conversationsTitle}</span>
          </button>

          <button
            type="button"
            onClick={() => void onNewConversation()}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-md bg-[#3B7A57] hover:bg-[#2F6447] text-white transition-colors whitespace-nowrap shrink-0"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>{t.assistant.newConversation}</span>
          </button>

          {conversations.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] text-[#525B66] dark:text-[#9BA3AF] hover:text-[#DC2626] dark:hover:text-[#F87171] transition-colors whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden sm:inline">{t.assistant.clearHistory}</span>
            </button>
          )}
        </div>
      </div>

      {/* Missing API Key Banner */}
      {aiMissing && (
        <div className="rounded-lg border border-[#D97706]/40 bg-[#FEF3C7]/60 dark:bg-[#2B2110] p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#D97706] dark:text-[#FBBF24] shrink-0 mt-0.5" />
          <div className="text-sm">
            <div className="font-semibold text-[#92400E] dark:text-[#FCD34D]">
              {t.assistant.missingKeyTitle}
            </div>
            <p className="mt-1 text-[#78350F] dark:text-[#FDE68A]/90 leading-relaxed">
              {t.assistant.missingKeyBody}
            </p>
          </div>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Conversation List */}
        <aside
          className={`${
            showSidebarMobile ? 'block' : 'hidden'
          } lg:block lg:col-span-4 xl:col-span-3 rounded-lg border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] flex flex-col max-h-[660px]`}
        >
          <div className="px-4 py-3 border-b border-[#E2E5E9] dark:border-[#282D34] flex items-center justify-between">
            <span className="text-xs font-semibold text-[#525B66] dark:text-[#9BA3AF]">
              {t.assistant.conversationsTitle}
            </span>
            <span className="text-xs font-mono tabular-nums text-[#7A838E]">
              {conversations.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#E2E5E9] dark:divide-[#282D34]">
            {conversations.length === 0 ? (
              <p className="p-4 text-xs text-[#7A838E] dark:text-[#8E96A3]">
                {t.assistant.noConversations}
              </p>
            ) : (
              conversations.map((conv) => {
                const isSelected = conv.id === activeConversationId;
                return (
                  <div
                    key={conv.id}
                    className={`group flex items-start justify-between gap-2 px-3.5 py-3 transition-colors ${
                      isSelected
                        ? 'bg-[#3B7A57]/10'
                        : 'hover:bg-[#F6F7F8] dark:hover:bg-[#1F2328]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectConversation(conv.id);
                        setShowSidebarMobile(false);
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div
                        className={`text-sm font-medium truncate ${
                          isSelected
                            ? 'text-[#2E6B49] dark:text-[#63B587]'
                            : 'text-[#14171A] dark:text-[#ECEFF4]'
                        }`}
                      >
                        {conv.title}
                      </div>
                      <div className="mt-0.5 text-[11px] font-mono tabular-nums text-[#7A838E] dark:text-[#8E96A3]">
                        {formatTimestamp(conv.updatedAt, language)}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(conv.id)}
                      aria-label={t.common.delete}
                      className="p-1.5 rounded text-[#7A838E] hover:text-[#DC2626] dark:hover:text-[#F87171] opacity-70 group-hover:opacity-100 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* Chat Thread & Composer */}
        <section className="lg:col-span-8 xl:col-span-9 rounded-lg border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] flex flex-col min-h-[540px] max-h-[680px]">
          {/* Smart Actions Bar */}
          <div className="px-4 py-2.5 border-b border-[#E2E5E9] dark:border-[#282D34] flex items-center gap-2 overflow-x-auto">
            <span className="text-xs font-medium text-[#7A838E] dark:text-[#8E96A3] whitespace-nowrap shrink-0">
              {t.assistant.smartActionsTitle}:
            </span>
            {smartActionsList.map(({ id, icon: Icon }) => (
              <button
                key={id}
                type="button"
                disabled={sending || aiMissing}
                onClick={() => void handleSmartActionClick(id)}
                title={t.assistant.smartActions[id].description}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-[#F6F7F8] dark:bg-[#111315] text-[#14171A] dark:text-[#ECEFF4] hover:border-[#3B7A57] transition-colors whitespace-nowrap shrink-0 disabled:opacity-45 disabled:pointer-events-none"
              >
                <Icon className="w-3.5 h-3.5 text-[#3B7A57] dark:text-[#63B587]" />
                <span>{t.assistant.smartActions[id].label}</span>
              </button>
            ))}
          </div>

          {/* Messages Viewport */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
            {loadingMessages ? (
              <div className="space-y-3">
                <div className="h-12 w-2/3 rounded bg-[#F0F2F4] dark:bg-[#22262C] animate-pulse" />
                <div className="h-20 w-3/4 rounded bg-[#F0F2F4] dark:bg-[#22262C] animate-pulse" />
              </div>
            ) : messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                <h2 className="text-base font-semibold text-[#14171A] dark:text-[#ECEFF4]">
                  {t.assistant.emptyChatTitle}
                </h2>
                <p className="mt-1.5 text-sm text-[#525B66] dark:text-[#9BA3AF] max-w-md leading-relaxed">
                  {t.assistant.emptyChatDescription}
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[90%] sm:max-w-[82%] rounded-lg px-4 py-3 ${
                        isUser
                          ? 'bg-[#3B7A57] text-white'
                          : 'border border-[#E2E5E9] dark:border-[#282D34] bg-[#F6F7F8] dark:bg-[#14171A] text-[#14171A] dark:text-[#ECEFF4]'
                      }`}
                    >
                      {isUser ? (
                        <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                          {msg.content}
                        </p>
                      ) : (
                        <MarkdownText text={msg.content} />
                      )}
                    </div>

                    <span className="mt-1 text-[11px] font-mono tabular-nums text-[#7A838E] dark:text-[#8E96A3]">
                      {formatTimestamp(msg.createdAt, language)}
                    </span>

                    {/* Explicit Approval Cards for Suggested Memories */}
                    {!isUser && msg.suggestedMemories.length > 0 && (
                      <div className="mt-2.5 w-full max-w-[90%] sm:max-w-[82%] space-y-2">
                        {msg.suggestedMemories.map((draft) => {
                          const key = `${msg.id}:${draft.id}`;
                          const isBusy = resolvingKey === key;
                          return (
                            <div
                              key={draft.id}
                              className="rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#1C2025] p-3.5"
                            >
                              <div className="text-xs font-medium text-[#2E6B49] dark:text-[#63B587]">
                                {t.assistant.suggestedMemoryLabel}
                              </div>
                              <div className="mt-1 text-sm font-semibold">
                                {draft.title}
                              </div>
                              <p className="mt-1 text-xs text-[#525B66] dark:text-[#9BA3AF]">
                                {draft.content}
                              </p>
                              <div className="mt-2 text-xs text-[#7A838E]">
                                {t.memory.categories[draft.category]}
                                {draft.important ? ` · ${t.common.important}` : ''}
                              </div>

                              <div className="mt-3 flex items-center gap-2">
                                {draft.status === 'pending' ? (
                                  <>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        void handleSuggestion(
                                          msg.id,
                                          'memory',
                                          draft.id,
                                          'approve',
                                          draft,
                                        )
                                      }
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded bg-[#3B7A57] hover:bg-[#2F6447] text-white disabled:opacity-50"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                      <span>{t.assistant.approveMemory}</span>
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        void handleSuggestion(
                                          msg.id,
                                          'memory',
                                          draft.id,
                                          'dismiss',
                                        )
                                      }
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border border-[#E2E5E9] dark:border-[#282D34] text-[#525B66] dark:text-[#9BA3AF] hover:bg-[#F0F2F4] dark:hover:bg-[#23272E]"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                      <span>{t.common.dismiss}</span>
                                    </button>
                                  </>
                                ) : (
                                  <span className="text-xs font-medium text-[#525B66] dark:text-[#9BA3AF]">
                                    {draft.status === 'approved'
                                      ? t.assistant.memorySavedBadge
                                      : t.common.dismissed}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Explicit Approval Cards for Suggested Tasks */}
                    {!isUser && msg.suggestedTasks.length > 0 && (
                      <div className="mt-2.5 w-full max-w-[90%] sm:max-w-[82%] space-y-2">
                        {msg.suggestedTasks.map((draft) => {
                          const key = `${msg.id}:${draft.id}`;
                          const isBusy = resolvingKey === key;
                          return (
                            <div
                              key={draft.id}
                              className="rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#1C2025] p-3.5"
                            >
                              <div className="text-xs font-medium text-[#2E6B49] dark:text-[#63B587]">
                                {t.assistant.suggestedTaskLabel}
                              </div>
                              <div className="mt-1 text-sm font-semibold">
                                {draft.title}
                              </div>
                              {draft.description && (
                                <p className="mt-1 text-xs text-[#525B66] dark:text-[#9BA3AF]">
                                  {draft.description}
                                </p>
                              )}
                              <div className="mt-2 flex items-center gap-2 text-xs text-[#7A838E]">
                                <span>{t.tasks.priorities[draft.priority]}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  {draft.dueDate
                                    ? formatShortDate(draft.dueDate, language)
                                    : t.common.noDate}
                                </span>
                              </div>

                              <div className="mt-3 flex items-center gap-2">
                                {draft.status === 'pending' ? (
                                  <>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        void handleSuggestion(
                                          msg.id,
                                          'task',
                                          draft.id,
                                          'approve',
                                          draft,
                                        )
                                      }
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded bg-[#3B7A57] hover:bg-[#2F6447] text-white disabled:opacity-50"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                      <span>{t.assistant.approveTask}</span>
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        void handleSuggestion(
                                          msg.id,
                                          'task',
                                          draft.id,
                                          'dismiss',
                                        )
                                      }
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border border-[#E2E5E9] dark:border-[#282D34] text-[#525B66] dark:text-[#9BA3AF] hover:bg-[#F0F2F4] dark:hover:bg-[#23272E]"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                      <span>{t.common.dismiss}</span>
                                    </button>
                                  </>
                                ) : (
                                  <span className="text-xs font-medium text-[#525B66] dark:text-[#9BA3AF]">
                                    {draft.status === 'approved'
                                      ? t.assistant.taskCreatedBadge
                                      : t.common.dismissed}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {sending && (
              <div className="flex items-start">
                <div className="rounded-lg border border-[#E2E5E9] dark:border-[#282D34] bg-[#F6F7F8] dark:bg-[#14171A] px-4 py-3 text-sm text-[#525B66] dark:text-[#9BA3AF]">
                  {t.assistant.thinking}
                </div>
              </div>
            )}

            {chatError && (
              <div className="rounded-md border border-[#DC2626]/40 bg-[#FEE2E2]/60 dark:bg-[#3B1D1D]/60 px-4 py-3 text-sm text-[#991B1B] dark:text-[#FCA5A5]">
                {chatError}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="p-4 border-t border-[#E2E5E9] dark:border-[#282D34] space-y-2"
          >
            <div className="flex items-end gap-2">
              <textarea
                rows={2}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={sending || aiMissing}
                placeholder={t.assistant.inputPlaceholder}
                className="flex-1 min-w-0 resize-none px-3.5 py-2.5 text-sm rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-[#F6F7F8] dark:bg-[#111315] text-[#14171A] dark:text-[#ECEFF4] placeholder:text-[#7A838E] focus:outline-none focus:ring-2 focus:ring-[#3B7A57] disabled:opacity-50"
              />

              {speechSupported && (
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  disabled={sending || aiMissing}
                  aria-label={
                    listening ? t.assistant.voiceListening : t.assistant.voiceInputButton
                  }
                  title={
                    listening ? t.assistant.voiceListening : t.assistant.voiceInputButton
                  }
                  className={`inline-flex items-center justify-center w-10 h-10 rounded-md border transition-colors shrink-0 ${
                    listening
                      ? 'border-[#DC2626] bg-[#DC2626]/10 text-[#DC2626] dark:text-[#F87171]'
                      : 'border-[#E2E5E9] dark:border-[#282D34] text-[#525B66] dark:text-[#9BA3AF] hover:bg-[#F0F2F4] dark:hover:bg-[#23272E]'
                  }`}
                >
                  {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              )}

              <button
                type="submit"
                disabled={!input.trim() || sending || aiMissing}
                className="inline-flex items-center justify-center gap-2 px-4 h-10 text-sm font-medium rounded-md bg-[#3B7A57] hover:bg-[#2F6447] text-white transition-colors whitespace-nowrap shrink-0 disabled:opacity-45 disabled:pointer-events-none"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">{t.assistant.send}</span>
              </button>
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#7A838E] dark:text-[#8E96A3]">
              <span>{t.assistant.enterHint}</span>
              {listening && (
                <span className="text-[#DC2626] dark:text-[#F87171]">
                  {t.assistant.voiceListening}
                </span>
              )}
            </div>
          </form>
        </section>
      </div>

      {/* Goal Breakdown Modal */}
      <Modal
        open={goalModalOpen}
        title={t.assistant.smartActions.goal_breakdown.label}
        onClose={() => setGoalModalOpen(false)}
      >
        <form onSubmit={(e) => void handleGoalSubmit(e)} className="space-y-4">
          <p className="text-sm text-[#525B66] dark:text-[#9BA3AF]">
            {t.assistant.smartActions.goal_breakdown.description}
          </p>
          <textarea
            rows={3}
            required
            maxLength={500}
            value={goalInput}
            onChange={(e) => setGoalInput(e.target.value)}
            placeholder={t.assistant.goalPromptPlaceholder}
            className="w-full px-3 py-2 text-sm rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-[#F6F7F8] dark:bg-[#111315] text-[#14171A] dark:text-[#ECEFF4] focus:outline-none focus:ring-2 focus:ring-[#3B7A57]"
          />
          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setGoalModalOpen(false)}
              className="px-4 py-2 text-sm font-medium rounded-md border border-[#E2E5E9] dark:border-[#282D34]"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              disabled={!goalInput.trim() || sending}
              className="px-4 py-2 text-sm font-medium rounded-md bg-[#3B7A57] hover:bg-[#2F6447] text-white disabled:opacity-50"
            >
              {t.assistant.goalPromptSubmit}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Single Conversation Confirmation */}
      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title={t.assistant.clearConversationConfirmTitle}
        body={t.assistant.clearConversationConfirmBody}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        busy={clearing}
        onConfirm={() => void handleConfirmDeleteConversation()}
        onCancel={() => setConfirmDeleteId(null)}
      />

      {/* Clear All Conversations Confirmation */}
      <ConfirmDialog
        open={confirmClearAll}
        title={t.assistant.clearAllConfirmTitle}
        body={t.assistant.clearAllConfirmBody}
        confirmLabel={t.assistant.clearHistory}
        cancelLabel={t.common.cancel}
        busy={clearing}
        onConfirm={() => void handleConfirmClearAll()}
        onCancel={() => setConfirmClearAll(false)}
      />
    </div>
  );
}
