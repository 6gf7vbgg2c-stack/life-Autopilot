import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import type {
  ActivityEvent,
  ActivityEventType,
  AppSettings,
  ChatMessage,
  Conversation,
  Language,
  MemoryCategory,
  MemoryItem,
  SuggestedMemoryDraft,
  SuggestedTaskDraft,
  SuggestionStatus,
  Task,
  TaskPriority,
  TaskStatus,
  Theme,
} from '../shared/types.ts';

const configuredDbPath = process.env.DATABASE_PATH?.trim() || './data/life-autopilot.db';
const resolvedDbPath = path.resolve(process.cwd(), configuredDbPath);
const dbDir = path.dirname(resolvedDbPath);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new DatabaseSync(resolvedDbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    priority TEXT NOT NULL DEFAULT 'medium',
    status TEXT NOT NULL DEFAULT 'pending',
    due_date TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    completed_at TEXT
  );

  CREATE TABLE IF NOT EXISTS memories (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'other',
    important INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS conversations (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    conversation_id TEXT NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    suggested_memories_json TEXT NOT NULL DEFAULT '[]',
    suggested_tasks_json TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS activity_events (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    description TEXT NOT NULL,
    entity_title TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    language TEXT NOT NULL DEFAULT 'ru',
    theme TEXT NOT NULL DEFAULT 'dark',
    updated_at TEXT NOT NULL
  );
`);

function nowIso(): string {
  return new Date().toISOString();
}

function newId(): string {
  return crypto.randomUUID();
}

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

// Ensure default settings row exists (Russian default per spec)
const existingSettings = db.prepare('SELECT id FROM settings WHERE id = 1').get();
if (!existingSettings) {
  db.prepare('INSERT INTO settings (id, language, theme, updated_at) VALUES (1, ?, ?, ?)').run(
    'ru',
    'dark',
    nowIso(),
  );
}

// Activity logging
export function recordActivity(
  type: ActivityEventType,
  description: string,
  entityTitle: string | null = null,
): ActivityEvent {
  const event: ActivityEvent = {
    id: newId(),
    type,
    description,
    entityTitle,
    createdAt: nowIso(),
  };
  db.prepare(
    'INSERT INTO activity_events (id, type, description, entity_title, created_at) VALUES (?, ?, ?, ?, ?)',
  ).run(event.id, event.type, event.description, event.entityTitle, event.createdAt);
  return event;
}

export function listActivity(limit = 100): ActivityEvent[] {
  const rows = db
    .prepare(
      'SELECT id, type, description, entity_title, created_at FROM activity_events ORDER BY created_at DESC LIMIT ?',
    )
    .all(limit) as Array<{
    id: string;
    type: ActivityEventType;
    description: string;
    entity_title: string | null;
    created_at: string;
  }>;
  return rows.map((r) => ({
    id: r.id,
    type: r.type,
    description: r.description,
    entityTitle: r.entity_title,
    createdAt: r.created_at,
  }));
}

// Settings
export function getSettings(): AppSettings {
  const row = db
    .prepare('SELECT language, theme, updated_at FROM settings WHERE id = 1')
    .get() as { language: Language; theme: Theme; updated_at: string };
  return {
    language: row.language,
    theme: row.theme,
    updatedAt: row.updated_at,
  };
}

export function updateSettings(patch: { language?: Language; theme?: Theme }): AppSettings {
  const current = getSettings();
  const nextLang = patch.language ?? current.language;
  const nextTheme = patch.theme ?? current.theme;
  const updatedAt = nowIso();
  db.prepare('UPDATE settings SET language = ?, theme = ?, updated_at = ? WHERE id = 1').run(
    nextLang,
    nextTheme,
    updatedAt,
  );
  const changedParts: string[] = [];
  if (patch.language && patch.language !== current.language) {
    changedParts.push(`language: ${patch.language.toUpperCase()}`);
  }
  if (patch.theme && patch.theme !== current.theme) {
    changedParts.push(`theme: ${patch.theme}`);
  }
  if (changedParts.length > 0) {
    recordActivity('settings_changed', changedParts.join(', '), null);
  }
  return {
    language: nextLang,
    theme: nextTheme,
    updatedAt,
  };
}

// Tasks
interface TaskRow {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  due_date: string | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

function mapTask(r: TaskRow): Task {
  return {
    id: r.id,
    title: r.title,
    description: r.description,
    priority: r.priority,
    status: r.status,
    dueDate: r.due_date,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    completedAt: r.completed_at,
  };
}

export function listTasks(): Task[] {
  const rows = db
    .prepare(
      `SELECT id, title, description, priority, status, due_date, created_at, updated_at, completed_at
       FROM tasks
       ORDER BY
         CASE WHEN status = 'pending' THEN 0 ELSE 1 END,
         CASE priority WHEN 'high' THEN 0 WHEN 'medium' THEN 1 ELSE 2 END,
         CASE WHEN due_date IS NULL THEN 1 ELSE 0 END,
         due_date ASC,
         created_at DESC`,
    )
    .all() as unknown as TaskRow[];
  return rows.map(mapTask);
}

export function getTaskById(id: string): Task | null {
  const row = db
    .prepare(
      'SELECT id, title, description, priority, status, due_date, created_at, updated_at, completed_at FROM tasks WHERE id = ?',
    )
    .get(id) as TaskRow | undefined;
  return row ? mapTask(row) : null;
}

export function createTask(input: {
  title: string;
  description?: string;
  priority?: TaskPriority;
  dueDate?: string | null;
}): Task {
  const ts = nowIso();
  const task: Task = {
    id: newId(),
    title: input.title,
    description: input.description ?? '',
    priority: input.priority ?? 'medium',
    status: 'pending',
    dueDate: input.dueDate ?? null,
    createdAt: ts,
    updatedAt: ts,
    completedAt: null,
  };
  db.prepare(
    `INSERT INTO tasks (id, title, description, priority, status, due_date, created_at, updated_at, completed_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    task.id,
    task.title,
    task.description,
    task.priority,
    task.status,
    task.dueDate,
    task.createdAt,
    task.updatedAt,
    task.completedAt,
  );
  recordActivity('task_created', task.title, task.title);
  return task;
}

export function updateTask(
  id: string,
  patch: {
    title?: string;
    description?: string;
    priority?: TaskPriority;
    status?: TaskStatus;
    dueDate?: string | null;
  },
): Task | null {
  const existing = getTaskById(id);
  if (!existing) return null;

  const ts = nowIso();
  const nextStatus = patch.status ?? existing.status;
  let completedAt = existing.completedAt;
  if (nextStatus === 'completed' && existing.status !== 'completed') {
    completedAt = ts;
  } else if (nextStatus === 'pending' && existing.status !== 'pending') {
    completedAt = null;
  }

  const updated: Task = {
    ...existing,
    title: patch.title ?? existing.title,
    description: patch.description ?? existing.description,
    priority: patch.priority ?? existing.priority,
    status: nextStatus,
    dueDate: patch.dueDate !== undefined ? patch.dueDate : existing.dueDate,
    updatedAt: ts,
    completedAt,
  };

  db.prepare(
    `UPDATE tasks
     SET title = ?, description = ?, priority = ?, status = ?, due_date = ?, updated_at = ?, completed_at = ?
     WHERE id = ?`,
  ).run(
    updated.title,
    updated.description,
    updated.priority,
    updated.status,
    updated.dueDate,
    updated.updatedAt,
    updated.completedAt,
    updated.id,
  );

  if (nextStatus === 'completed' && existing.status !== 'completed') {
    recordActivity('task_completed', updated.title, updated.title);
  } else if (nextStatus === 'pending' && existing.status !== 'pending') {
    recordActivity('task_reopened', updated.title, updated.title);
  } else {
    recordActivity('task_edited', updated.title, updated.title);
  }

  return updated;
}

export function deleteTask(id: string): boolean {
  const existing = getTaskById(id);
  if (!existing) return false;
  db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  recordActivity('task_deleted', existing.title, existing.title);
  return true;
}

// Memories
interface MemoryRow {
  id: string;
  title: string;
  content: string;
  category: MemoryCategory;
  important: number;
  created_at: string;
  updated_at: string;
}

function mapMemory(r: MemoryRow): MemoryItem {
  return {
    id: r.id,
    title: r.title,
    content: r.content,
    category: r.category,
    important: r.important === 1,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function listMemories(): MemoryItem[] {
  const rows = db
    .prepare(
      `SELECT id, title, content, category, important, created_at, updated_at
       FROM memories
       ORDER BY important DESC, updated_at DESC`,
    )
    .all() as unknown as MemoryRow[];
  return rows.map(mapMemory);
}

export function getMemoryById(id: string): MemoryItem | null {
  const row = db
    .prepare(
      'SELECT id, title, content, category, important, created_at, updated_at FROM memories WHERE id = ?',
    )
    .get(id) as MemoryRow | undefined;
  return row ? mapMemory(row) : null;
}

export function createMemory(input: {
  title: string;
  content: string;
  category?: MemoryCategory;
  important?: boolean;
}): MemoryItem {
  const ts = nowIso();
  const memory: MemoryItem = {
    id: newId(),
    title: input.title,
    content: input.content,
    category: input.category ?? 'other',
    important: Boolean(input.important),
    createdAt: ts,
    updatedAt: ts,
  };
  db.prepare(
    `INSERT INTO memories (id, title, content, category, important, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    memory.id,
    memory.title,
    memory.content,
    memory.category,
    memory.important ? 1 : 0,
    memory.createdAt,
    memory.updatedAt,
  );
  recordActivity('memory_added', memory.title, memory.title);
  return memory;
}

export function updateMemory(
  id: string,
  patch: {
    title?: string;
    content?: string;
    category?: MemoryCategory;
    important?: boolean;
  },
): MemoryItem | null {
  const existing = getMemoryById(id);
  if (!existing) return null;

  const updated: MemoryItem = {
    ...existing,
    title: patch.title ?? existing.title,
    content: patch.content ?? existing.content,
    category: patch.category ?? existing.category,
    important: patch.important !== undefined ? patch.important : existing.important,
    updatedAt: nowIso(),
  };

  db.prepare(
    `UPDATE memories
     SET title = ?, content = ?, category = ?, important = ?, updated_at = ?
     WHERE id = ?`,
  ).run(
    updated.title,
    updated.content,
    updated.category,
    updated.important ? 1 : 0,
    updated.updatedAt,
    updated.id,
  );

  recordActivity('memory_edited', updated.title, updated.title);
  return updated;
}

export function deleteMemory(id: string): boolean {
  const existing = getMemoryById(id);
  if (!existing) return false;
  db.prepare('DELETE FROM memories WHERE id = ?').run(id);
  recordActivity('memory_deleted', existing.title, existing.title);
  return true;
}

// Conversations & Messages
export function listConversations(): Conversation[] {
  const rows = db
    .prepare(
      `SELECT
         c.id,
         c.title,
         c.created_at,
         c.updated_at,
         COUNT(m.id) AS message_count,
         COALESCE(
           (SELECT content FROM messages m2 WHERE m2.conversation_id = c.id ORDER BY m2.created_at DESC LIMIT 1),
           ''
         ) AS last_preview
       FROM conversations c
       LEFT JOIN messages m ON m.conversation_id = c.id
       GROUP BY c.id
       ORDER BY c.updated_at DESC`,
    )
    .all() as Array<{
    id: string;
    title: string;
    created_at: string;
    updated_at: string;
    message_count: number;
    last_preview: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    messageCount: Number(r.message_count ?? 0),
    lastMessagePreview: r.last_preview.slice(0, 120),
  }));
}

export function getConversationById(id: string): Conversation | null {
  const row = db
    .prepare(
      `SELECT
         c.id,
         c.title,
         c.created_at,
         c.updated_at,
         COUNT(m.id) AS message_count
       FROM conversations c
       LEFT JOIN messages m ON m.conversation_id = c.id
       WHERE c.id = ?
       GROUP BY c.id`,
    )
    .get(id) as
    | {
        id: string;
        title: string;
        created_at: string;
        updated_at: string;
        message_count: number;
      }
    | undefined;

  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    messageCount: Number(row.message_count ?? 0),
    lastMessagePreview: '',
  };
}

export function createConversation(title: string): Conversation {
  const ts = nowIso();
  const conv: Conversation = {
    id: newId(),
    title,
    createdAt: ts,
    updatedAt: ts,
    messageCount: 0,
    lastMessagePreview: '',
  };
  db.prepare(
    'INSERT INTO conversations (id, title, created_at, updated_at) VALUES (?, ?, ?, ?)',
  ).run(conv.id, conv.title, conv.createdAt, conv.updatedAt);
  recordActivity('conversation_started', conv.title, conv.title);
  return conv;
}

export function updateConversationTitle(id: string, title: string): void {
  db.prepare('UPDATE conversations SET title = ?, updated_at = ? WHERE id = ?').run(
    title,
    nowIso(),
    id,
  );
}

export function listMessages(conversationId: string): ChatMessage[] {
  const rows = db
    .prepare(
      `SELECT id, conversation_id, role, content, suggested_memories_json, suggested_tasks_json, created_at
       FROM messages
       WHERE conversation_id = ?
       ORDER BY created_at ASC`,
    )
    .all(conversationId) as Array<{
    id: string;
    conversation_id: string;
    role: 'user' | 'assistant';
    content: string;
    suggested_memories_json: string;
    suggested_tasks_json: string;
    created_at: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    conversationId: r.conversation_id,
    role: r.role,
    content: r.content,
    suggestedMemories: safeParseJson<SuggestedMemoryDraft[]>(r.suggested_memories_json, []),
    suggestedTasks: safeParseJson<SuggestedTaskDraft[]>(r.suggested_tasks_json, []),
    createdAt: r.created_at,
  }));
}

export function appendMessage(input: {
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  suggestedMemories?: SuggestedMemoryDraft[];
  suggestedTasks?: SuggestedTaskDraft[];
}): ChatMessage {
  const msg: ChatMessage = {
    id: newId(),
    conversationId: input.conversationId,
    role: input.role,
    content: input.content,
    suggestedMemories: input.suggestedMemories ?? [],
    suggestedTasks: input.suggestedTasks ?? [],
    createdAt: nowIso(),
  };

  db.prepare(
    `INSERT INTO messages (id, conversation_id, role, content, suggested_memories_json, suggested_tasks_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    msg.id,
    msg.conversationId,
    msg.role,
    msg.content,
    JSON.stringify(msg.suggestedMemories),
    JSON.stringify(msg.suggestedTasks),
    msg.createdAt,
  );

  db.prepare('UPDATE conversations SET updated_at = ? WHERE id = ?').run(
    msg.createdAt,
    msg.conversationId,
  );

  return msg;
}

export function updateMessageSuggestionStatus(
  messageId: string,
  kind: 'memory' | 'task',
  suggestionId: string,
  status: SuggestionStatus,
): ChatMessage | null {
  const row = db
    .prepare(
      `SELECT id, conversation_id, role, content, suggested_memories_json, suggested_tasks_json, created_at
       FROM messages WHERE id = ?`,
    )
    .get(messageId) as
    | {
        id: string;
        conversation_id: string;
        role: 'user' | 'assistant';
        content: string;
        suggested_memories_json: string;
        suggested_tasks_json: string;
        created_at: string;
      }
    | undefined;

  if (!row) return null;

  const memories = safeParseJson<SuggestedMemoryDraft[]>(row.suggested_memories_json, []);
  const tasks = safeParseJson<SuggestedTaskDraft[]>(row.suggested_tasks_json, []);

  if (kind === 'memory') {
    for (const m of memories) {
      if (m.id === suggestionId) {
        m.status = status;
      }
    }
  } else {
    for (const t of tasks) {
      if (t.id === suggestionId) {
        t.status = status;
      }
    }
  }

  db.prepare(
    'UPDATE messages SET suggested_memories_json = ?, suggested_tasks_json = ? WHERE id = ?',
  ).run(JSON.stringify(memories), JSON.stringify(tasks), messageId);

  return {
    id: row.id,
    conversationId: row.conversation_id,
    role: row.role,
    content: row.content,
    suggestedMemories: memories,
    suggestedTasks: tasks,
    createdAt: row.created_at,
  };
}

export function deleteConversation(id: string): boolean {
  const existing = getConversationById(id);
  if (!existing) return false;
  db.prepare('DELETE FROM conversations WHERE id = ?').run(id);
  recordActivity('conversation_cleared', existing.title, existing.title);
  return true;
}

export function clearAllConversations(): number {
  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM conversations').get() as { cnt: number };
  const count = Number(countRow?.cnt ?? 0);
  db.prepare('DELETE FROM conversations').run();
  if (count > 0) {
    recordActivity('conversation_cleared', `${count} conversations`, null);
  }
  return count;
}
