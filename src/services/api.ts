import type {
  ActivityEvent,
  AiStatus,
  AppSettings,
  ChatMessage,
  Conversation,
  Language,
  MemoryCategory,
  MemoryItem,
  SmartActionType,
  Task,
  TaskPriority,
  TaskStatus,
  Theme,
} from '../shared/types';

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await res.json().catch(() => null) : null;

  if (!res.ok) {
    const errMsg =
      (data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : null) || `Request failed (${res.status})`;
    const errCode =
      data && typeof data === 'object' && 'code' in data && typeof data.code === 'string'
        ? data.code
        : undefined;
    throw new ApiError(errMsg, res.status, errCode);
  }

  if (!isJson || !data || typeof data !== 'object') {
    throw new ApiError('Unexpected non-JSON response from API server.', res.status);
  }

  return data as T;
}

export const api = {
  getAiStatus: () => request<AiStatus>('/api/ai/status'),

  getSettings: () => request<AppSettings>('/api/settings'),
  updateSettings: (patch: { language?: Language; theme?: Theme }) =>
    request<AppSettings>('/api/settings', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  listTasks: () =>
    request<{ tasks?: Task[] }>('/api/tasks').then((d) =>
      Array.isArray(d.tasks) ? d.tasks.filter((t): t is Task => Boolean(t?.id)) : [],
    ),
  createTask: (input: {
    title: string;
    description?: string;
    priority?: TaskPriority;
    dueDate?: string | null;
  }) =>
    request<{ task?: Task }>('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(input),
    }).then((d) => {
      if (!d.task?.id) throw new ApiError('Invalid task response from server.', 500);
      return d.task;
    }),
  updateTask: (
    id: string,
    patch: {
      title?: string;
      description?: string;
      priority?: TaskPriority;
      status?: TaskStatus;
      dueDate?: string | null;
    },
  ) =>
    request<{ task?: Task }>(`/api/tasks/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }).then((d) => {
      if (!d.task?.id) throw new ApiError('Invalid task response from server.', 500);
      return d.task;
    }),
  deleteTask: (id: string) =>
    request<{ deleted: boolean }>(`/api/tasks/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  listMemories: () =>
    request<{ memories?: MemoryItem[] }>('/api/memories').then((d) =>
      Array.isArray(d.memories)
        ? d.memories.filter((m): m is MemoryItem => Boolean(m?.id))
        : [],
    ),
  createMemory: (input: {
    title: string;
    content: string;
    category: MemoryCategory;
    important: boolean;
  }) =>
    request<{ memory?: MemoryItem }>('/api/memories', {
      method: 'POST',
      body: JSON.stringify(input),
    }).then((d) => {
      if (!d.memory?.id) throw new ApiError('Invalid memory response from server.', 500);
      return d.memory;
    }),
  updateMemory: (
    id: string,
    patch: {
      title?: string;
      content?: string;
      category?: MemoryCategory;
      important?: boolean;
    },
  ) =>
    request<{ memory?: MemoryItem }>(`/api/memories/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }).then((d) => {
      if (!d.memory?.id) throw new ApiError('Invalid memory response from server.', 500);
      return d.memory;
    }),
  deleteMemory: (id: string) =>
    request<{ deleted: boolean }>(`/api/memories/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  listActivity: () =>
    request<{ events?: ActivityEvent[] }>('/api/activity').then((d) =>
      Array.isArray(d.events)
        ? d.events.filter((e): e is ActivityEvent => Boolean(e?.id))
        : [],
    ),

  listConversations: () =>
    request<{ conversations?: Conversation[] }>('/api/conversations').then((d) =>
      Array.isArray(d.conversations)
        ? d.conversations.filter((c): c is Conversation => Boolean(c?.id))
        : [],
    ),
  createConversation: (title?: string) =>
    request<{ conversation?: Conversation }>('/api/conversations', {
      method: 'POST',
      body: JSON.stringify({ title }),
    }).then((d) => {
      if (!d.conversation?.id) {
        throw new ApiError('Invalid conversation response from server.', 500);
      }
      return d.conversation;
    }),
  getConversationMessages: (id: string) =>
    request<{ conversation?: Conversation; messages?: ChatMessage[] }>(
      `/api/conversations/${encodeURIComponent(id)}/messages`,
    ).then((d) => ({
      conversation: d.conversation,
      messages: Array.isArray(d.messages)
        ? d.messages.filter((m): m is ChatMessage => Boolean(m?.id))
        : [],
    })),
  deleteConversation: (id: string) =>
    request<{ deleted: boolean }>(`/api/conversations/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  clearAllConversations: () =>
    request<{ cleared: number }>('/api/conversations', {
      method: 'DELETE',
    }),

  sendChatMessage: (payload: {
    conversationId?: string | null;
    message?: string;
    smartAction?: SmartActionType;
    goalText?: string;
  }) =>
    request<{
      conversation?: Conversation;
      userMessage?: ChatMessage;
      assistantMessage?: ChatMessage;
    }>('/api/assistant/chat', {
      method: 'POST',
      body: JSON.stringify(payload),
    }).then((d) => {
      if (!d.conversation?.id || !d.userMessage?.id || !d.assistantMessage?.id) {
        throw new ApiError('Incomplete assistant response from server.', 502);
      }
      return {
        conversation: d.conversation,
        userMessage: d.userMessage,
        assistantMessage: d.assistantMessage,
      };
    }),

  resolveSuggestion: (
    messageId: string,
    body: {
      kind: 'memory' | 'task';
      suggestionId: string;
      action: 'approve' | 'dismiss';
      payload?: Record<string, unknown>;
    },
  ) =>
    request<{
      message?: ChatMessage;
      memory?: MemoryItem;
      task?: Task;
    }>(`/api/assistant/messages/${encodeURIComponent(messageId)}/suggestions`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
};
