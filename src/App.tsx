import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from './services/api';
import { getDictionary } from './i18n';
import type {
  ActivityEvent,
  AiStatus,
  ChatMessage,
  Conversation,
  Language,
  MemoryCategory,
  MemoryItem,
  NavSection,
  SmartActionType,
  SuggestedMemoryDraft,
  SuggestedTaskDraft,
  Task,
  TaskPriority,
  Theme,
} from './shared/types';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { AssistantPage } from './pages/AssistantPage';
import { TasksPage } from './pages/TasksPage';
import { MemoryPage } from './pages/MemoryPage';
import { ActivityPage } from './pages/ActivityPage';
import { SettingsPage } from './pages/SettingsPage';

function getStoredPreference<T extends string>(key: string, fallback: T): T {
  try {
    const val = localStorage.getItem(key);
    return (val as T) || fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [language, setLanguage] = useState<Language>(() =>
    getStoredPreference<Language>('life_autopilot_lang', 'ru'),
  );
  const [theme, setTheme] = useState<Theme>(() =>
    getStoredPreference<Theme>('life_autopilot_theme', 'dark'),
  );

  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [activity, setActivity] = useState<ActivityEvent[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [loadingCore, setLoadingCore] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sendingChat, setSendingChat] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [taskCreateTrigger, setTaskCreateTrigger] = useState(0);

  const t = getDictionary(language);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('life_autopilot_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem('life_autopilot_lang', language);
    } catch {
      // ignore storage errors
    }
  }, [language]);

  const refreshActivity = useCallback(async () => {
    try {
      const events = await api.listActivity();
      setActivity(events);
    } catch {
      // non-fatal
    }
  }, []);

  const loadMessagesForConversation = useCallback(async (conversationId: string) => {
    setLoadingMessages(true);
    setChatError(null);
    try {
      const res = await api.getConversationMessages(conversationId);
      setMessages(res.messages);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Failed to load messages.');
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  const bootstrap = useCallback(async () => {
    setLoadingCore(true);
    setLoadError(null);
    try {
      const [settings, status, taskList, memoryList, activityList, convList] =
        await Promise.all([
          api.getSettings(),
          api.getAiStatus(),
          api.listTasks(),
          api.listMemories(),
          api.listActivity(),
          api.listConversations(),
        ]);

      setLanguage(settings.language);
      setTheme(settings.theme);
      setAiStatus(status);
      setTasks(taskList);
      setMemories(memoryList);
      setActivity(activityList);
      setConversations(convList);

      if (convList.length > 0) {
        setActiveConversationId(convList[0].id);
        await loadMessagesForConversation(convList[0].id);
      } else {
        setActiveConversationId(null);
        setMessages([]);
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load workspace.');
    } finally {
      setLoadingCore(false);
    }
  }, [loadMessagesForConversation]);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  const handleChangeLanguage = async (nextLang: Language) => {
    setLanguage(nextLang);
    try {
      await api.updateSettings({ language: nextLang });
      await refreshActivity();
    } catch {
      // keep optimistic selection
    }
  };

  const handleChangeTheme = async (nextTheme: Theme) => {
    setTheme(nextTheme);
    try {
      await api.updateSettings({ theme: nextTheme });
      await refreshActivity();
    } catch {
      // keep optimistic selection
    }
  };

  // Tasks handlers
  const handleCreateTask = async (input: {
    title: string;
    description: string;
    priority: TaskPriority;
    dueDate: string | null;
  }) => {
    const created = await api.createTask(input);
    setTasks((prev) => [created, ...prev]);
    await refreshActivity();
  };

  const handleUpdateTask = async (
    id: string,
    patch: {
      title?: string;
      description?: string;
      priority?: TaskPriority;
      status?: 'pending' | 'completed';
      dueDate?: string | null;
    },
  ) => {
    const updated = await api.updateTask(id, patch);
    setTasks((prev) => prev.map((item) => (item.id === id ? updated : item)));
    await refreshActivity();
  };

  const handleDeleteTask = async (id: string) => {
    await api.deleteTask(id);
    setTasks((prev) => prev.filter((item) => item.id !== id));
    await refreshActivity();
  };

  // Memory handlers
  const handleCreateMemory = async (input: {
    title: string;
    content: string;
    category: MemoryCategory;
    important: boolean;
  }) => {
    const created = await api.createMemory(input);
    setMemories((prev) => [created, ...prev]);
    await refreshActivity();
  };

  const handleUpdateMemory = async (
    id: string,
    patch: {
      title?: string;
      content?: string;
      category?: MemoryCategory;
      important?: boolean;
    },
  ) => {
    const updated = await api.updateMemory(id, patch);
    setMemories((prev) => prev.map((item) => (item.id === id ? updated : item)));
    await refreshActivity();
  };

  const handleDeleteMemory = async (id: string) => {
    await api.deleteMemory(id);
    setMemories((prev) => prev.filter((item) => item.id !== id));
    await refreshActivity();
  };

  // Conversation & Assistant handlers
  const handleSelectConversation = (id: string) => {
    setActiveConversationId(id);
    void loadMessagesForConversation(id);
  };

  const handleNewConversation = async () => {
    const conv = await api.createConversation(t.assistant.newConversation);
    setConversations((prev) => [conv, ...prev]);
    setActiveConversationId(conv.id);
    setMessages([]);
    setChatError(null);
    await refreshActivity();
  };

  const handleDeleteConversation = async (id: string) => {
    await api.deleteConversation(id);
    const remaining = conversations.filter((c) => c.id !== id);
    setConversations(remaining);
    if (activeConversationId === id) {
      if (remaining.length > 0) {
        setActiveConversationId(remaining[0].id);
        await loadMessagesForConversation(remaining[0].id);
      } else {
        setActiveConversationId(null);
        setMessages([]);
      }
    }
    await refreshActivity();
  };

  const handleClearAllConversations = async () => {
    await api.clearAllConversations();
    setConversations([]);
    setActiveConversationId(null);
    setMessages([]);
    setChatError(null);
    await refreshActivity();
  };

  const dispatchChat = async (payload: {
    message?: string;
    smartAction?: SmartActionType;
    goalText?: string;
  }) => {
    setSendingChat(true);
    setChatError(null);
    try {
      const res = await api.sendChatMessage({
        conversationId: activeConversationId,
        ...payload,
      });

      setActiveConversationId(res.conversation.id);
      setConversations((prev) => {
        const exists = prev.some((c) => c.id === res.conversation.id);
        if (exists) {
          return [
            res.conversation,
            ...prev.filter((c) => c.id !== res.conversation.id),
          ];
        }
        return [res.conversation, ...prev];
      });

      setMessages((prev) => [...prev, res.userMessage, res.assistantMessage]);
      await refreshActivity();
    } catch (err) {
      if (err instanceof ApiError && err.code === 'MISSING_API_KEY') {
        const status = await api.getAiStatus().catch(() => null);
        if (status) setAiStatus(status);
      }
      setChatError(err instanceof Error ? err.message : 'Assistant request failed.');
    } finally {
      setSendingChat(false);
    }
  };

  const handleSendMessage = async (message: string) => {
    await dispatchChat({ message });
  };

  const handleTriggerSmartAction = async (
    action: SmartActionType,
    goalText?: string,
  ) => {
    await dispatchChat({ smartAction: action, goalText });
  };

  const handleQuickPromptFromHome = (prompt: string) => {
    setActiveSection('assistant');
    void dispatchChat({ message: prompt });
  };

  const handleResolveSuggestion = async (
    messageId: string,
    kind: 'memory' | 'task',
    suggestionId: string,
    action: 'approve' | 'dismiss',
    payload?: SuggestedMemoryDraft | SuggestedTaskDraft,
  ) => {
    const res = await api.resolveSuggestion(messageId, {
      kind,
      suggestionId,
      action,
      payload: payload as unknown as Record<string, unknown>,
    });

    const updatedMessage = res.message;
    if (updatedMessage?.id) {
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? updatedMessage : m)),
      );
    }
    const createdMemory = res.memory;
    if (createdMemory?.id) {
      setMemories((prev) => [createdMemory, ...prev]);
    }
    const createdTask = res.task;
    if (createdTask?.id) {
      setTasks((prev) => [createdTask, ...prev]);
    }
    await refreshActivity();
  };

  return (
    <Layout
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      language={language}
      onChangeLanguage={(lang) => void handleChangeLanguage(lang)}
      theme={theme}
      onToggleTheme={() =>
        void handleChangeTheme(theme === 'dark' ? 'light' : 'dark')
      }
      aiStatus={aiStatus}
      t={t}
    >
      {loadError && (
        <div className="mb-6 rounded-lg border border-[#DC2626]/40 bg-[#FEE2E2]/60 dark:bg-[#3B1D1D]/60 px-4 py-3 flex items-center justify-between gap-4 text-sm text-[#991B1B] dark:text-[#FCA5A5]">
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => void bootstrap()}
            className="px-3 py-1 rounded border border-current text-xs font-medium shrink-0"
          >
            {t.common.retry}
          </button>
        </div>
      )}

      {activeSection === 'home' && (
        <HomePage
          language={language}
          t={t}
          tasks={tasks}
          memories={memories}
          activity={activity}
          onNavigate={setActiveSection}
          onQuickPrompt={handleQuickPromptFromHome}
          onToggleTaskStatus={(task) =>
            void handleUpdateTask(task.id, {
              status: task.status === 'completed' ? 'pending' : 'completed',
            })
          }
          onOpenNewTask={() => {
            setActiveSection('tasks');
            setTaskCreateTrigger((n) => n + 1);
          }}
        />
      )}

      {activeSection === 'assistant' && (
        <AssistantPage
          language={language}
          t={t}
          aiStatus={aiStatus}
          conversations={conversations}
          activeConversationId={activeConversationId}
          messages={messages}
          loadingMessages={loadingMessages}
          sending={sendingChat}
          chatError={chatError}
          onSelectConversation={handleSelectConversation}
          onNewConversation={handleNewConversation}
          onDeleteConversation={handleDeleteConversation}
          onClearAllConversations={handleClearAllConversations}
          onSendMessage={handleSendMessage}
          onTriggerSmartAction={handleTriggerSmartAction}
          onResolveSuggestion={handleResolveSuggestion}
        />
      )}

      {activeSection === 'tasks' && (
        <TasksPage
          language={language}
          t={t}
          tasks={tasks}
          loading={loadingCore}
          onCreateTask={handleCreateTask}
          onUpdateTask={handleUpdateTask}
          onDeleteTask={handleDeleteTask}
          externalCreateTrigger={taskCreateTrigger}
        />
      )}

      {activeSection === 'memory' && (
        <MemoryPage
          language={language}
          t={t}
          memories={memories}
          loading={loadingCore}
          onCreateMemory={handleCreateMemory}
          onUpdateMemory={handleUpdateMemory}
          onDeleteMemory={handleDeleteMemory}
        />
      )}

      {activeSection === 'activity' && (
        <ActivityPage
          language={language}
          t={t}
          events={activity}
          loading={loadingCore}
        />
      )}

      {activeSection === 'settings' && (
        <SettingsPage
          language={language}
          theme={theme}
          aiStatus={aiStatus}
          t={t}
          onChangeLanguage={(lang) => void handleChangeLanguage(lang)}
          onChangeTheme={(next) => void handleChangeTheme(next)}
          onNavigate={setActiveSection}
          onClearAllConversations={handleClearAllConversations}
        />
      )}
    </Layout>
  );
}
