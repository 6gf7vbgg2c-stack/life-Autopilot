export type Language = 'ru' | 'uz' | 'en';
export type Theme = 'dark' | 'light';
export type NavSection = 'home' | 'assistant' | 'tasks' | 'memory' | 'activity' | 'settings';

export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'completed';
export type TaskFilterView = 'all' | 'today' | 'upcoming' | 'completed';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export type MemoryCategory =
  | 'preferences'
  | 'goals'
  | 'education'
  | 'work'
  | 'routines'
  | 'other';

export interface MemoryItem {
  id: string;
  title: string;
  content: string;
  category: MemoryCategory;
  important: boolean;
  createdAt: string;
  updatedAt: string;
}

export type SuggestionStatus = 'pending' | 'approved' | 'dismissed';

export interface SuggestedMemoryDraft {
  id: string;
  title: string;
  content: string;
  category: MemoryCategory;
  important: boolean;
  status: SuggestionStatus;
}

export interface SuggestedTaskDraft {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string | null;
  status: SuggestionStatus;
}

export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  conversationId: string;
  role: ChatRole;
  content: string;
  suggestedMemories: SuggestedMemoryDraft[];
  suggestedTasks: SuggestedTaskDraft[];
  createdAt: string;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  lastMessagePreview: string;
}

export type ActivityEventType =
  | 'task_created'
  | 'task_edited'
  | 'task_completed'
  | 'task_reopened'
  | 'task_deleted'
  | 'memory_added'
  | 'memory_edited'
  | 'memory_deleted'
  | 'conversation_started'
  | 'conversation_cleared'
  | 'settings_changed';

export interface ActivityEvent {
  id: string;
  type: ActivityEventType;
  description: string;
  entityTitle: string | null;
  createdAt: string;
}

export interface AppSettings {
  language: Language;
  theme: Theme;
  updatedAt: string;
}

export interface AiStatus {
  configured: boolean;
  model: string;
  status: 'ready' | 'missing_key';
}

export type SmartActionType =
  | 'daily_plan'
  | 'suggest_priorities'
  | 'summarize_memories'
  | 'organize_tasks'
  | 'goal_breakdown';
