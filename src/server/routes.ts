import express from 'express';
import type { Request, Response } from 'express';
import {
  appendMessage,
  clearAllConversations,
  createConversation,
  createMemory,
  createTask,
  deleteConversation,
  deleteMemory,
  deleteTask,
  getConversationById,
  getSettings,
  listActivity,
  listConversations,
  listMemories,
  listMessages,
  listTasks,
  updateConversationTitle,
  updateMemory,
  updateMessageSuggestionStatus,
  updateSettings,
  updateTask,
} from './db.ts';
import {
  AiConfigurationError,
  buildSmartActionPrompt,
  generateAssistantResponse,
  getAiStatus,
} from './geminiService.ts';
import type {
  Language,
  MemoryCategory,
  SmartActionType,
  TaskPriority,
  TaskStatus,
  Theme,
} from '../shared/types.ts';

const VALID_PRIORITIES = new Set<TaskPriority>(['low', 'medium', 'high']);
const VALID_STATUSES = new Set<TaskStatus>(['pending', 'completed']);
const VALID_CATEGORIES = new Set<MemoryCategory>([
  'preferences',
  'goals',
  'education',
  'work',
  'routines',
  'other',
]);
const VALID_LANGUAGES = new Set<Language>(['ru', 'uz', 'en']);
const VALID_THEMES = new Set<Theme>(['dark', 'light']);
const VALID_SMART_ACTIONS = new Set<SmartActionType>([
  'daily_plan',
  'suggest_priorities',
  'summarize_memories',
  'organize_tasks',
  'goal_breakdown',
]);

function isValidDateString(val: unknown): val is string {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val.trim());
}

function badRequest(res: Response, error: string) {
  return res.status(400).json({ error });
}

export function createApiRouter(): express.Router {
  const router = express.Router();

  // Health & AI status
  router.get('/health', (_req: Request, res: Response) => {
    res.json({ ok: true, ai: getAiStatus() });
  });

  router.get('/ai/status', (_req: Request, res: Response) => {
    res.json(getAiStatus());
  });

  // Settings
  router.get('/settings', (_req: Request, res: Response) => {
    res.json(getSettings());
  });

  router.patch('/settings', (req: Request, res: Response) => {
    const { language, theme } = req.body ?? {};
    const patch: { language?: Language; theme?: Theme } = {};

    if (language !== undefined) {
      if (!VALID_LANGUAGES.has(language)) {
        return badRequest(res, 'Invalid language. Allowed: ru, uz, en.');
      }
      patch.language = language;
    }
    if (theme !== undefined) {
      if (!VALID_THEMES.has(theme)) {
        return badRequest(res, 'Invalid theme. Allowed: dark, light.');
      }
      patch.theme = theme;
    }

    const updated = updateSettings(patch);
    return res.json(updated);
  });

  // Tasks
  router.get('/tasks', (_req: Request, res: Response) => {
    res.json({ tasks: listTasks() });
  });

  router.post('/tasks', (req: Request, res: Response) => {
    const { title, description, priority, dueDate } = req.body ?? {};
    if (typeof title !== 'string' || !title.trim()) {
      return badRequest(res, 'Task title is required.');
    }
    const cleanTitle = title.trim().slice(0, 240);
    const cleanDesc =
      typeof description === 'string' ? description.trim().slice(0, 4000) : '';
    const cleanPriority: TaskPriority = VALID_PRIORITIES.has(priority)
      ? priority
      : 'medium';
    let cleanDueDate: string | null = null;
    if (dueDate !== undefined && dueDate !== null && dueDate !== '') {
      if (!isValidDateString(dueDate)) {
        return badRequest(res, 'dueDate must be formatted as YYYY-MM-DD.');
      }
      cleanDueDate = dueDate.trim();
    }

    const task = createTask({
      title: cleanTitle,
      description: cleanDesc,
      priority: cleanPriority,
      dueDate: cleanDueDate,
    });
    return res.status(201).json({ task });
  });

  router.patch('/tasks/:id', (req: Request, res: Response) => {
    const id = String(req.params.id ?? '');
    const { title, description, priority, status, dueDate } = req.body ?? {};
    const patch: {
      title?: string;
      description?: string;
      priority?: TaskPriority;
      status?: TaskStatus;
      dueDate?: string | null;
    } = {};

    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        return badRequest(res, 'Task title cannot be empty.');
      }
      patch.title = title.trim().slice(0, 240);
    }
    if (description !== undefined) {
      if (typeof description !== 'string') {
        return badRequest(res, 'Description must be a string.');
      }
      patch.description = description.trim().slice(0, 4000);
    }
    if (priority !== undefined) {
      if (!VALID_PRIORITIES.has(priority)) {
        return badRequest(res, 'Invalid priority.');
      }
      patch.priority = priority;
    }
    if (status !== undefined) {
      if (!VALID_STATUSES.has(status)) {
        return badRequest(res, 'Invalid status.');
      }
      patch.status = status;
    }
    if (dueDate !== undefined) {
      if (dueDate === null || dueDate === '') {
        patch.dueDate = null;
      } else if (isValidDateString(dueDate)) {
        patch.dueDate = dueDate.trim();
      } else {
        return badRequest(res, 'dueDate must be YYYY-MM-DD or null.');
      }
    }

    const updated = updateTask(id, patch);
    if (!updated) {
      return res.status(404).json({ error: 'Task not found.' });
    }
    return res.json({ task: updated });
  });

  router.delete('/tasks/:id', (req: Request, res: Response) => {
    const id = String(req.params.id ?? '');
    const deleted = deleteTask(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Task not found.' });
    }
    return res.json({ deleted: true });
  });

  // Memories
  router.get('/memories', (_req: Request, res: Response) => {
    res.json({ memories: listMemories() });
  });

  router.post('/memories', (req: Request, res: Response) => {
    const { title, content, category, important } = req.body ?? {};
    if (typeof title !== 'string' || !title.trim()) {
      return badRequest(res, 'Memory title is required.');
    }
    if (typeof content !== 'string' || !content.trim()) {
      return badRequest(res, 'Memory content is required.');
    }
    const cleanCategory: MemoryCategory = VALID_CATEGORIES.has(category)
      ? category
      : 'other';

    const memory = createMemory({
      title: title.trim().slice(0, 200),
      content: content.trim().slice(0, 4000),
      category: cleanCategory,
      important: Boolean(important),
    });
    return res.status(201).json({ memory });
  });

  router.patch('/memories/:id', (req: Request, res: Response) => {
    const id = String(req.params.id ?? '');
    const { title, content, category, important } = req.body ?? {};
    const patch: {
      title?: string;
      content?: string;
      category?: MemoryCategory;
      important?: boolean;
    } = {};

    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        return badRequest(res, 'Memory title cannot be empty.');
      }
      patch.title = title.trim().slice(0, 200);
    }
    if (content !== undefined) {
      if (typeof content !== 'string' || !content.trim()) {
        return badRequest(res, 'Memory content cannot be empty.');
      }
      patch.content = content.trim().slice(0, 4000);
    }
    if (category !== undefined) {
      if (!VALID_CATEGORIES.has(category)) {
        return badRequest(res, 'Invalid memory category.');
      }
      patch.category = category;
    }
    if (important !== undefined) {
      patch.important = Boolean(important);
    }

    const updated = updateMemory(id, patch);
    if (!updated) {
      return res.status(404).json({ error: 'Memory not found.' });
    }
    return res.json({ memory: updated });
  });

  router.delete('/memories/:id', (req: Request, res: Response) => {
    const id = String(req.params.id ?? '');
    const deleted = deleteMemory(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Memory not found.' });
    }
    return res.json({ deleted: true });
  });

  // Activity
  router.get('/activity', (_req: Request, res: Response) => {
    res.json({ events: listActivity(150) });
  });

  // Conversations & Assistant Chat
  router.get('/conversations', (_req: Request, res: Response) => {
    res.json({ conversations: listConversations() });
  });

  router.post('/conversations', (req: Request, res: Response) => {
    const rawTitle = req.body?.title;
    const title =
      typeof rawTitle === 'string' && rawTitle.trim()
        ? rawTitle.trim().slice(0, 120)
        : 'New conversation';
    const conversation = createConversation(title);
    res.status(201).json({ conversation });
  });

  router.get('/conversations/:id/messages', (req: Request, res: Response) => {
    const id = String(req.params.id ?? '');
    const conversation = getConversationById(id);
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found.' });
    }
    return res.json({ conversation, messages: listMessages(id) });
  });

  router.delete('/conversations/:id', (req: Request, res: Response) => {
    const id = String(req.params.id ?? '');
    const deleted = deleteConversation(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Conversation not found.' });
    }
    return res.json({ deleted: true });
  });

  router.delete('/conversations', (_req: Request, res: Response) => {
    const count = clearAllConversations();
    return res.json({ cleared: count });
  });

  router.post('/assistant/chat', async (req: Request, res: Response) => {
    const { conversationId, message, smartAction, goalText } = req.body ?? {};

    const settings = getSettings();
    let userText = typeof message === 'string' ? message.trim() : '';

    if (smartAction !== undefined) {
      if (!VALID_SMART_ACTIONS.has(smartAction)) {
        return badRequest(res, 'Invalid smartAction.');
      }
      const cleanGoal = typeof goalText === 'string' ? goalText.trim().slice(0, 500) : undefined;
      userText = buildSmartActionPrompt(smartAction, settings.language, cleanGoal);
    }

    if (!userText) {
      return badRequest(res, 'Message text is required.');
    }
    if (userText.length > 8000) {
      return badRequest(res, 'Message is too long (max 8000 characters).');
    }

    const aiStatus = getAiStatus();
    if (!aiStatus.configured) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server.',
        code: 'MISSING_API_KEY',
      });
    }

    const existingConversation =
      typeof conversationId === 'string' && conversationId.trim()
        ? getConversationById(conversationId.trim())
        : null;

    const existingHistory = existingConversation
      ? listMessages(existingConversation.id)
      : [];
    const memories = listMemories();
    const tasks = listTasks();

    try {
      const aiResult = await generateAssistantResponse({
        userMessage: userText,
        history: existingHistory,
        memories,
        tasks,
        uiLanguage: settings.language,
      });

      const autoTitle = userText.slice(0, 60) + (userText.length > 60 ? '...' : '');
      let targetConversation = existingConversation;
      if (!targetConversation) {
        targetConversation = createConversation(autoTitle);
      } else if (targetConversation.messageCount === 0) {
        updateConversationTitle(targetConversation.id, autoTitle);
        targetConversation.title = autoTitle;
      }

      const userMessageRecord = appendMessage({
        conversationId: targetConversation.id,
        role: 'user',
        content: userText,
      });

      const assistantMessageRecord = appendMessage({
        conversationId: targetConversation.id,
        role: 'assistant',
        content: aiResult.reply,
        suggestedMemories: aiResult.suggestedMemories,
        suggestedTasks: aiResult.suggestedTasks,
      });

      const updatedConv = getConversationById(targetConversation.id) ?? targetConversation;

      return res.json({
        conversation: updatedConv,
        userMessage: userMessageRecord,
        assistantMessage: assistantMessageRecord,
      });
    } catch (err) {
      if (err instanceof AiConfigurationError) {
        return res.status(503).json({ error: err.message, code: 'MISSING_API_KEY' });
      }
      const rawMessage = err instanceof Error ? err.message : 'Failed to generate AI response.';
      console.error('[Gemini API error]', rawMessage);

      if (rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('403') || rawMessage.includes('401')) {
        return res.status(502).json({
          error: 'Gemini API authentication failed. Please check GEMINI_API_KEY in Settings > Secrets.',
          code: 'API_KEY_INVALID',
        });
      }
      if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
        return res.status(429).json({
          error: 'Gemini API quota or rate limit exceeded. Please try again shortly.',
          code: 'RATE_LIMITED',
        });
      }
      return res.status(502).json({
        error: 'Unable to reach the Gemini assistant right now. Please try again.',
        code: 'UPSTREAM_ERROR',
      });
    }
  });

  // Approve or dismiss a suggested memory or task draft from an assistant message
  router.post(
    '/assistant/messages/:messageId/suggestions',
    (req: Request, res: Response) => {
      const messageId = String(req.params.messageId ?? '');
      const { kind, suggestionId, action, payload } = req.body ?? {};

      if (kind !== 'memory' && kind !== 'task') {
        return badRequest(res, 'kind must be "memory" or "task".');
      }
      if (typeof suggestionId !== 'string' || !suggestionId.trim()) {
        return badRequest(res, 'suggestionId is required.');
      }
      if (action !== 'approve' && action !== 'dismiss') {
        return badRequest(res, 'action must be "approve" or "dismiss".');
      }

      if (action === 'dismiss') {
        const updatedMessage = updateMessageSuggestionStatus(
          messageId,
          kind,
          suggestionId,
          'dismissed',
        );
        if (!updatedMessage) {
          return res.status(404).json({ error: 'Message not found.' });
        }
        return res.json({ message: updatedMessage });
      }

      if (kind === 'memory') {
        const title = typeof payload?.title === 'string' ? payload.title.trim() : '';
        const content = typeof payload?.content === 'string' ? payload.content.trim() : '';
        if (!title || !content) {
          return badRequest(res, 'Memory title and content are required to approve.');
        }
        const category: MemoryCategory = VALID_CATEGORIES.has(payload?.category)
          ? payload.category
          : 'other';
        const memory = createMemory({
          title: title.slice(0, 200),
          content: content.slice(0, 4000),
          category,
          important: Boolean(payload?.important),
        });
        const updatedMessage = updateMessageSuggestionStatus(
          messageId,
          'memory',
          suggestionId,
          'approved',
        );
        return res.json({ memory, message: updatedMessage });
      } else {
        const title = typeof payload?.title === 'string' ? payload.title.trim() : '';
        if (!title) {
          return badRequest(res, 'Task title is required to approve.');
        }
        const description =
          typeof payload?.description === 'string' ? payload.description.trim() : '';
        const priority: TaskPriority = VALID_PRIORITIES.has(payload?.priority)
          ? payload.priority
          : 'medium';
        const dueDate = isValidDateString(payload?.dueDate) ? payload.dueDate.trim() : null;
        const task = createTask({
          title: title.slice(0, 240),
          description: description.slice(0, 4000),
          priority,
          dueDate,
        });
        const updatedMessage = updateMessageSuggestionStatus(
          messageId,
          'task',
          suggestionId,
          'approved',
        );
        return res.json({ task, message: updatedMessage });
      }
    },
  );

  return router;
}
