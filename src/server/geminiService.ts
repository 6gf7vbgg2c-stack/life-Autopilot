import crypto from 'node:crypto';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  AiStatus,
  ChatMessage,
  Language,
  MemoryCategory,
  MemoryItem,
  SmartActionType,
  SuggestedMemoryDraft,
  SuggestedTaskDraft,
  Task,
  TaskPriority,
} from '../shared/types.ts';

const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.5-flash-lite';

function getApiKey(): string | null {
  const raw = process.env.GEMINI_API_KEY?.trim();
  if (!raw || raw === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return raw;
}

export function getAiStatus(): AiStatus {
  const configured = Boolean(getApiKey());
  return {
    configured,
    model: PRIMARY_MODEL,
    status: configured ? 'ready' : 'missing_key',
  };
}

function createClient(): GoogleGenAI | null {
  const apiKey = getApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildSmartActionPrompt(action: SmartActionType, language: Language, customGoal?: string): string {
  const prompts: Record<SmartActionType, Record<Language, string>> = {
    daily_plan: {
      ru: 'Составь практичный план на сегодняшний день на основе моих текущих задач и сохранённой памяти. Выдели главные приоритеты и предложи недостающие подзадачи, если они нужны.',
      uz: 'Joriy vazifalarim va saqlangan xotira asosida bugungi kun uchun amaliy reja tuzib ber. Asosiy ustuvorliklarni ajratib ko‘rsat va kerak bo‘lsa qo‘shimcha vazifalar taklif qil.',
      en: 'Draft a practical plan for today based on my current tasks and saved memories. Highlight top priorities and propose any helpful task drafts if needed.',
    },
    suggest_priorities: {
      ru: 'Проанализируй мои текущие невыполненные задачи и предложи разумную расстановку приоритетов: с чего начать сейчас, что можно отложить и почему.',
      uz: 'Hozirgi bajarilmagan vazifalarimni tahlil qil va ustuvorliklarni oqilona belgilashni taklif qil: hozir nimadan boshlash kerak, nimani keyinga qoldirish mumkin va nima uchun.',
      en: 'Analyze my current pending tasks and suggest clear priorities: what to tackle first, what can wait, and why.',
    },
    summarize_memories: {
      ru: 'Кратко и структурированно обобщи всю мою сохранённую персональную память по категориям и подскажи, какие полезные привычки или цели сейчас в фокусе.',
      uz: 'Saqlangan barcha shaxsiy xotiralarimni toifalar bo‘yicha qisqa va tizimli umumlashtirib ber hamda hozir qaysi maqsad yoki odatlar diqqat markazida ekanini ayt.',
      en: 'Summarize my saved personal memories concisely by category and highlight the key goals or routines currently in focus.',
    },
    organize_tasks: {
      ru: 'Помоги навести порядок в моих задачах: сгруппируй их по смыслу и срочности, отметь дубли или расплывчатые формулировки и предложи чёткие формулировки новых шагов.',
      uz: 'Vazifalarimni tartibga solishga yordam ber: ularni mazmuni va shoshilinchligi bo‘yicha guruhla, noaniq joylarini ko‘rsat va aniqroq qadamlar taklif qil.',
      en: 'Help organize my existing tasks: group them by theme and urgency, point out vague items, and propose clearer next steps.',
    },
    goal_breakdown: {
      ru: customGoal
        ? `Разбей эту цель на конкретные, выполнимые шаги и предложи черновики задач: ${customGoal}`
        : 'Помоги разбить мою главную цель на конкретные шаги и предложи черновики задач.',
      uz: customGoal
        ? `Ushbu maqsadni aniq, bajariladigan bosqichlarga bo‘l va vazifa qoralamalarini taklif qil: ${customGoal}`
        : 'Asosiy maqsadimni aniq bosqichlarga bo‘lishga yordam ber va vazifa qoralamalarini taklif qil.',
      en: customGoal
        ? `Break this goal down into concrete, actionable steps and propose task drafts: ${customGoal}`
        : 'Help break down my primary goal into concrete steps and propose task drafts.',
    },
  };

  return prompts[action][language] || prompts[action].en;
}

export { buildSmartActionPrompt };

const VALID_CATEGORIES = new Set<MemoryCategory>([
  'preferences',
  'goals',
  'education',
  'work',
  'routines',
  'other',
]);

const VALID_PRIORITIES = new Set<TaskPriority>(['low', 'medium', 'high']);

function normalizeDate(input: string | null | undefined): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  return null;
}

function isTransientCapacityError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  const status = (err as { status?: number })?.status;
  return (
    status === 503 ||
    status === 429 ||
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand')
  );
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function generateAssistantResponse(params: {
  userMessage: string;
  history: ChatMessage[];
  memories: MemoryItem[];
  tasks: Task[];
  uiLanguage: Language;
}): Promise<{
  reply: string;
  suggestedMemories: SuggestedMemoryDraft[];
  suggestedTasks: SuggestedTaskDraft[];
}> {
  const ai = createClient();
  if (!ai) {
    throw new AiConfigurationError(
      'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY to your environment or AI Studio Secrets panel.',
    );
  }

  const todayStr = new Date().toISOString().slice(0, 10);

  const memoryBlock =
    params.memories.length > 0
      ? params.memories
          .slice(0, 40)
          .map(
            (m) =>
              `- [${m.category}${m.important ? ', important' : ''}] ${m.title}: ${m.content}`,
          )
          .join('\n')
      : 'No saved user memories yet.';

  const pendingTasks = params.tasks.filter((t) => t.status === 'pending');
  const completedCount = params.tasks.length - pendingTasks.length;

  const taskBlock =
    pendingTasks.length > 0
      ? pendingTasks
          .slice(0, 40)
          .map(
            (t) =>
              `- [${t.priority}${t.dueDate ? `, due ${t.dueDate}` : ''}] ${t.title}${t.description ? ` — ${t.description}` : ''}`,
          )
          .join('\n')
      : 'No pending tasks.';

  const systemInstruction = `You are LIFE AUTOPILOT, a calm, intelligent, practical personal operating system assistant.
Today's date is ${todayStr}.
The user's interface language is "${params.uiLanguage}" (ru = Russian, uz = Uzbek, en = English). Always reply in the language the user wrote in, or fall back to "${params.uiLanguage}" if ambiguous.

Communication principles:
- Natural, calm, clear, helpful, and context-aware.
- Concise by default, detailed when planning or breaking down complex goals.
- Help the user organize everyday life, prioritize tasks, break goals into steps, summarize approved information, and draft messages/plans.
- NEVER invent facts about the user or claim to have already saved a memory or created a task — you only propose drafts for explicit user approval.
- NEVER suggest saving passwords, API keys, tokens, financial account numbers, or sensitive secrets in suggestedMemories.
- Only include entries in "suggestedMemories" when the user shares genuinely useful long-term context (preferences, goals, education, work/projects, routines) that is not already in saved memories.
- Only include entries in "suggestedTasks" when the user asks to create tasks, plan a day, organize work, or break a goal into actionable steps. Keep task titles clear and concise, and use YYYY-MM-DD for dueDate if appropriate (or empty string if none).

User-approved saved memories (verified context):
${memoryBlock}

User's current pending tasks (${pendingTasks.length} pending, ${completedCount} completed):
${taskBlock}`;

  const recentHistory = params.history.slice(-16).map((msg) => ({
    role: msg.role === 'user' ? ('user' as const) : ('model' as const),
    parts: [{ text: msg.content }],
  }));

  const contents = [
    ...recentHistory,
    {
      role: 'user' as const,
      parts: [{ text: params.userMessage }],
    },
  ];

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      reply: {
        type: Type.STRING,
        description: 'Main conversational reply to the user in their language.',
      },
      suggestedMemories: {
        type: Type.ARRAY,
        description:
          'Optional memory drafts proposed for explicit user approval. Leave empty unless the user shared useful long-term personal context.',
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            content: { type: Type.STRING },
            category: {
              type: Type.STRING,
              description: 'One of: preferences, goals, education, work, routines, other',
            },
            important: { type: Type.BOOLEAN },
          },
          required: ['title', 'content', 'category', 'important'],
        },
      },
      suggestedTasks: {
        type: Type.ARRAY,
        description:
          'Optional task drafts proposed for explicit user approval when planning or breaking down goals.',
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            priority: {
              type: Type.STRING,
              description: 'One of: low, medium, high',
            },
            dueDate: {
              type: Type.STRING,
              description: 'Optional YYYY-MM-DD date or empty string',
            },
          },
          required: ['title', 'description', 'priority'],
        },
      },
    },
    required: ['reply'],
  };

  let response;
  try {
    response = await ai.models.generateContent({
      model: PRIMARY_MODEL,
      contents,
      config: {
        systemInstruction,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
        responseMimeType: 'application/json',
        responseSchema,
      },
    });
  } catch (primaryErr) {
    if (!isTransientCapacityError(primaryErr)) {
      throw primaryErr;
    }
    await delay(450);
    try {
      response = await ai.models.generateContent({
        model: PRIMARY_MODEL,
        contents,
        config: {
          systemInstruction,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
          responseMimeType: 'application/json',
          responseSchema,
        },
      });
    } catch (retryErr) {
      if (!isTransientCapacityError(retryErr)) {
        throw retryErr;
      }
      response = await ai.models.generateContent({
        model: FALLBACK_MODEL,
        contents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema,
        },
      });
    }
  }

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('Empty response received from Gemini API.');
  }

  let parsed: {
    reply?: string;
    suggestedMemories?: Array<{
      title?: string;
      content?: string;
      category?: string;
      important?: boolean;
    }>;
    suggestedTasks?: Array<{
      title?: string;
      description?: string;
      priority?: string;
      dueDate?: string;
    }>;
  };

  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      reply: rawText,
      suggestedMemories: [],
      suggestedTasks: [],
    };
  }

  const reply = (parsed.reply ?? '').trim() || rawText;

  const suggestedMemories: SuggestedMemoryDraft[] = (parsed.suggestedMemories ?? [])
    .filter((m) => m && typeof m.title === 'string' && typeof m.content === 'string' && m.title.trim() && m.content.trim())
    .slice(0, 4)
    .map((m) => ({
      id: crypto.randomUUID(),
      title: m.title!.trim().slice(0, 180),
      content: m.content!.trim().slice(0, 1500),
      category: VALID_CATEGORIES.has(m.category as MemoryCategory)
        ? (m.category as MemoryCategory)
        : 'other',
      important: Boolean(m.important),
      status: 'pending',
    }));

  const suggestedTasks: SuggestedTaskDraft[] = (parsed.suggestedTasks ?? [])
    .filter((t) => t && typeof t.title === 'string' && t.title.trim())
    .slice(0, 8)
    .map((t) => ({
      id: crypto.randomUUID(),
      title: t.title!.trim().slice(0, 200),
      description: typeof t.description === 'string' ? t.description.trim().slice(0, 1500) : '',
      priority: VALID_PRIORITIES.has(t.priority as TaskPriority)
        ? (t.priority as TaskPriority)
        : 'medium',
      dueDate: normalizeDate(t.dueDate),
      status: 'pending',
    }));

  return {
    reply,
    suggestedMemories,
    suggestedTasks,
  };
}

export class AiConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AiConfigurationError';
  }
}
