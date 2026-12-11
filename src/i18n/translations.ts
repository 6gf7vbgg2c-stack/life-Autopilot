import type {
  ActivityEventType,
  Language,
  MemoryCategory,
  NavSection,
  SmartActionType,
  TaskPriority,
} from '../shared/types';

export interface TranslationDictionary {
  brand: {
    name: string;
    tagline: string;
    subtitle: string;
  };
  nav: Record<NavSection, string>;
  common: {
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    create: string;
    confirm: string;
    close: string;
    search: string;
    all: string;
    loading: string;
    retry: string;
    back: string;
    approve: string;
    dismiss: string;
    approved: string;
    dismissed: string;
    today: string;
    noDate: string;
    important: string;
    optional: string;
    clear: string;
    open: string;
  };
  greetings: {
    morning: string;
    afternoon: string;
    evening: string;
    night: string;
  };
  home: {
    dailyOverviewTitle: string;
    dailyOverviewSummary: string;
    quickAssistantTitle: string;
    quickAssistantPlaceholder: string;
    quickAssistantButton: string;
    openAssistant: string;
    importantTasksTitle: string;
    upcomingTasksTitle: string;
    recentActivityTitle: string;
    productivityTitle: string;
    pendingLabel: string;
    completedLabel: string;
    dueTodayLabel: string;
    memoriesSavedLabel: string;
    completionRateLabel: string;
    noImportantTasks: string;
    noUpcomingTasks: string;
    noRecentActivity: string;
    viewAllTasks: string;
    viewAllActivity: string;
    addTask: string;
  };
  assistant: {
    title: string;
    subtitle: string;
    conversationsTitle: string;
    newConversation: string;
    clearHistory: string;
    clearConversationConfirmTitle: string;
    clearConversationConfirmBody: string;
    clearAllConfirmTitle: string;
    clearAllConfirmBody: string;
    emptyChatTitle: string;
    emptyChatDescription: string;
    inputPlaceholder: string;
    send: string;
    thinking: string;
    enterHint: string;
    missingKeyTitle: string;
    missingKeyBody: string;
    smartActionsTitle: string;
    smartActions: Record<SmartActionType, { label: string; description: string }>;
    goalPromptPlaceholder: string;
    goalPromptSubmit: string;
    suggestedMemoryLabel: string;
    suggestedTaskLabel: string;
    approveMemory: string;
    approveTask: string;
    memorySavedBadge: string;
    taskCreatedBadge: string;
    voiceInputButton: string;
    voiceListening: string;
    voiceUnsupportedHint: string;
    noConversations: string;
  };
  tasks: {
    title: string;
    subtitle: string;
    newTask: string;
    editTask: string;
    deleteConfirmTitle: string;
    deleteConfirmBody: string;
    searchPlaceholder: string;
    views: {
      all: string;
      today: string;
      upcoming: string;
      completed: string;
    };
    priorityFilter: string;
    priorities: Record<TaskPriority, string>;
    fields: {
      title: string;
      titlePlaceholder: string;
      description: string;
      descriptionPlaceholder: string;
      priority: string;
      dueDate: string;
    };
    markCompleted: string;
    reopenTask: string;
    emptyTitle: string;
    emptyDescription: string;
    overdue: string;
  };
  memory: {
    title: string;
    subtitle: string;
    addMemory: string;
    editMemory: string;
    deleteConfirmTitle: string;
    deleteConfirmBody: string;
    searchPlaceholder: string;
    allCategories: string;
    importantOnly: string;
    categories: Record<MemoryCategory, string>;
    fields: {
      title: string;
      titlePlaceholder: string;
      content: string;
      contentPlaceholder: string;
      category: string;
      important: string;
    };
    privacyRuleNote: string;
    emptyTitle: string;
    emptyDescription: string;
    createdLabel: string;
    updatedLabel: string;
  };
  activity: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyDescription: string;
    eventLabels: Record<ActivityEventType, string>;
  };
  settings: {
    title: string;
    subtitle: string;
    appearanceSection: string;
    languageLabel: string;
    languageDescription: string;
    themeLabel: string;
    themeDescription: string;
    themeDark: string;
    themeLight: string;
    aiSection: string;
    aiStatusLabel: string;
    aiConnected: string;
    aiNotConfigured: string;
    aiModelLabel: string;
    aiConfigHint: string;
    dataSection: string;
    manageMemoryButton: string;
    clearConversationsButton: string;
    voiceSection: string;
    voiceAvailableTitle: string;
    voiceAvailableBody: string;
    voicePlannedTitle: string;
    voicePlannedBody: string;
    privacySection: string;
    privacyPoints: string[];
    roadmapSection: string;
    roadmapNote: string;
    roadmapItems: string[];
    versionLabel: string;
  };
}

export const translations: Record<Language, TranslationDictionary> = {
  ru: {
    brand: {
      name: 'LIFE AUTOPILOT',
      tagline: 'Ваша жизнь. Ваш интеллект. Ваш контроль.',
      subtitle: 'Персональная интеллектуальная система',
    },
    nav: {
      home: 'Главная',
      assistant: 'Ассистент',
      tasks: 'Задачи',
      memory: 'Память',
      activity: 'Активность',
      settings: 'Настройки',
    },
    common: {
      save: 'Сохранить',
      cancel: 'Отмена',
      delete: 'Удалить',
      edit: 'Изменить',
      create: 'Создать',
      confirm: 'Подтвердить',
      close: 'Закрыть',
      search: 'Поиск',
      all: 'Все',
      loading: 'Загрузка...',
      retry: 'Повторить',
      back: 'Назад',
      approve: 'Подтвердить',
      dismiss: 'Отклонить',
      approved: 'Подтверждено',
      dismissed: 'Отклонено',
      today: 'Сегодня',
      noDate: 'Без срока',
      important: 'Важное',
      optional: 'Необязательно',
      clear: 'Очистить',
      open: 'Открыть',
    },
    greetings: {
      morning: 'Доброе утро',
      afternoon: 'Добрый день',
      evening: 'Добрый вечер',
      night: 'Доброй ночи',
    },
    home: {
      dailyOverviewTitle: 'Дневной обзор',
      dailyOverviewSummary: 'Актуальное состояние ваших задач, памяти и системной активности.',
      quickAssistantTitle: 'Быстрый запрос к ассистенту',
      quickAssistantPlaceholder: 'Спросите, попросите составить план дня или разобрать задачу...',
      quickAssistantButton: 'Отправить',
      openAssistant: 'Открыть ассистента',
      importantTasksTitle: 'Важные задачи',
      upcomingTasksTitle: 'Ближайшие задачи',
      recentActivityTitle: 'Последняя активность',
      productivityTitle: 'Обзор продуктивности',
      pendingLabel: 'Активные',
      completedLabel: 'Выполнено',
      dueTodayLabel: 'На сегодня',
      memoriesSavedLabel: 'Записи памяти',
      completionRateLabel: 'Выполнение',
      noImportantTasks: 'Нет активных задач с высоким приоритетом.',
      noUpcomingTasks: 'Нет запланированных предстоящих задач.',
      noRecentActivity: 'Событий пока нет. Начните с создания задачи, памяти или диалога.',
      viewAllTasks: 'Все задачи',
      viewAllActivity: 'Вся активность',
      addTask: 'Новая задача',
    },
    assistant: {
      title: 'Интеллектуальное ядро',
      subtitle: 'Персональный ассистент с учётом подтверждённой памяти и задач',
      conversationsTitle: 'Диалоги',
      newConversation: 'Новый диалог',
      clearHistory: 'Очистить историю',
      clearConversationConfirmTitle: 'Удалить текущий диалог?',
      clearConversationConfirmBody: 'Все сообщения в этом диалоге будут безвозвратно удалены.',
      clearAllConfirmTitle: 'Очистить всю историю диалогов?',
      clearAllConfirmBody: 'Все сохранённые диалоги и сообщения будут удалены. Задачи и память сохранятся.',
      emptyChatTitle: 'Начните рабочий диалог',
      emptyChatDescription: 'Задайте вопрос, попросите разбить цель на шаги, составить план дня или организовать задачи.',
      inputPlaceholder: 'Напишите сообщение для LIFE AUTOPILOT...',
      send: 'Отправить',
      thinking: 'Ассистент формирует ответ...',
      enterHint: 'Enter — отправить · Shift+Enter — новая строка',
      missingKeyTitle: 'Подключение Gemini не настроено',
      missingKeyBody: 'На сервере отсутствует переменная окружения GEMINI_API_KEY. Добавьте ключ в настройках секретов среды или в .env на сервере, после чего перезапустите приложение.',
      smartActionsTitle: 'Быстрые действия',
      smartActions: {
        daily_plan: {
          label: 'План на день',
          description: 'Составить практичный план по текущим задачам и памяти',
        },
        suggest_priorities: {
          label: 'Расставить приоритеты',
          description: 'Определить, с каких задач лучше начать сейчас',
        },
        summarize_memories: {
          label: 'Обобщить память',
          description: 'Краткий обзор сохранённых фактов и целей',
        },
        organize_tasks: {
          label: 'Упорядочить задачи',
          description: 'Сгруппировать и уточнить текущие задачи',
        },
        goal_breakdown: {
          label: 'Разбить цель',
          description: 'Превратить большую цель в конкретные шаги',
        },
      },
      goalPromptPlaceholder: 'Опишите цель, которую нужно разбить на шаги...',
      goalPromptSubmit: 'Разбить цель',
      suggestedMemoryLabel: 'Предложение для памяти (требует подтверждения)',
      suggestedTaskLabel: 'Черновик задачи (требует подтверждения)',
      approveMemory: 'Сохранить в память',
      approveTask: 'Создать задачу',
      memorySavedBadge: 'Сохранено в память',
      taskCreatedBadge: 'Задача создана',
      voiceInputButton: 'Голосовой ввод',
      voiceListening: 'Идёт запись речи...',
      voiceUnsupportedHint: 'Голосовой ввод не поддерживается в этом браузере.',
      noConversations: 'Диалогов пока нет',
    },
    tasks: {
      title: 'Управление задачами',
      subtitle: 'Планируйте дела, сроки и приоритеты с сохранением в локальной базе',
      newTask: 'Новая задача',
      editTask: 'Редактировать задачу',
      deleteConfirmTitle: 'Удалить задачу?',
      deleteConfirmBody: 'Эта задача будет удалена из списка без возможности восстановления.',
      searchPlaceholder: 'Поиск по названию или описанию...',
      views: {
        all: 'Все',
        today: 'Сегодня',
        upcoming: 'Предстоящие',
        completed: 'Выполненные',
      },
      priorityFilter: 'Приоритет',
      priorities: {
        low: 'Низкий',
        medium: 'Средний',
        high: 'Высокий',
      },
      fields: {
        title: 'Название задачи',
        titlePlaceholder: 'Например: Подготовить недельный отчёт',
        description: 'Описание',
        descriptionPlaceholder: 'Контекст, заметки или критерии готовности...',
        priority: 'Приоритет',
        dueDate: 'Срок выполнения',
      },
      markCompleted: 'Отметить выполненной',
      reopenTask: 'Вернуть в работу',
      emptyTitle: 'Задач по выбранному фильтру нет',
      emptyDescription: 'Создайте первую задачу или измените параметры фильтрации.',
      overdue: 'Просрочено',
    },
    memory: {
      title: 'Персональная память',
      subtitle: 'Управляйте фактами, целями и предпочтениями, которые может учитывать ассистент',
      addMemory: 'Добавить память',
      editMemory: 'Редактировать запись',
      deleteConfirmTitle: 'Удалить запись памяти?',
      deleteConfirmBody: 'Ассистент больше не сможет использовать эту информацию в контексте.',
      searchPlaceholder: 'Поиск по заголовку и содержанию...',
      allCategories: 'Все категории',
      importantOnly: 'Только важное',
      categories: {
        preferences: 'Личные предпочтения',
        goals: 'Цели',
        education: 'Обучение',
        work: 'Работа и проекты',
        routines: 'Привычки и режим',
        other: 'Другое',
      },
      fields: {
        title: 'Заголовок',
        titlePlaceholder: 'Например: Утренний фокус-блок',
        content: 'Содержание',
        contentPlaceholder: 'Точная формулировка факта, предпочтения или цели...',
        category: 'Категория',
        important: 'Отметить как важное',
      },
      privacyRuleNote: 'Память сохраняется только по вашему явному подтверждению. Не сохраняйте пароли, ключи API и банковские данные.',
      emptyTitle: 'Память пока пуста',
      emptyDescription: 'Добавьте важные цели, предпочтения или рабочие детали — ассистент будет учитывать их при планировании.',
      createdLabel: 'Создано',
      updatedLabel: 'Обновлено',
    },
    activity: {
      title: 'Журнал активности',
      subtitle: 'Хронология реальных действий в системе',
      emptyTitle: 'Активность не зафиксирована',
      emptyDescription: 'Здесь появятся записи о создании и выполнении задач, изменении памяти и настройках.',
      eventLabels: {
        task_created: 'Создана задача',
        task_edited: 'Изменена задача',
        task_completed: 'Задача выполнена',
        task_reopened: 'Задача возвращена в работу',
        task_deleted: 'Удалена задача',
        memory_added: 'Добавлена память',
        memory_edited: 'Изменена память',
        memory_deleted: 'Удалена память',
        conversation_started: 'Начат новый диалог',
        conversation_cleared: 'Очищена история диалогов',
        settings_changed: 'Изменены настройки',
      },
    },
    settings: {
      title: 'Настройки системы',
      subtitle: 'Локализация, оформление, состояние ИИ и параметры конфиденциальности',
      appearanceSection: 'Язык и оформление',
      languageLabel: 'Язык интерфейса',
      languageDescription: 'Изменяет все надписи интерфейса и предпочитаемый язык ассистента.',
      themeLabel: 'Тема оформления',
      themeDescription: 'Переключение между тёмной графитовой и светлой нейтральной темой.',
      themeDark: 'Тёмная',
      themeLight: 'Светлая',
      aiSection: 'Подключение ИИ (Gemini)',
      aiStatusLabel: 'Состояние подключения',
      aiConnected: 'Подключено (серверный ключ настроен)',
      aiNotConfigured: 'Не настроено (отсутствует GEMINI_API_KEY)',
      aiModelLabel: 'Активная модель',
      aiConfigHint: 'Ключ GEMINI_API_KEY хранится исключительно на сервере в переменных окружения и никогда не передаётся в браузер.',
      dataSection: 'Управление данными',
      manageMemoryButton: 'Открыть управление памятью',
      clearConversationsButton: 'Удалить все диалоги',
      voiceSection: 'Голосовая архитектура',
      voiceAvailableTitle: 'Распознавание речи в браузере доступно (опционально)',
      voiceAvailableBody: 'Ваш браузер поддерживает Web Speech API для ручного ввода по кнопке микрофона в окне ассистента. Фоновое прослушивание и постоянная активация отключены.',
      voicePlannedTitle: 'Голосовое взаимодействие (запланировано)',
      voicePlannedBody: 'Полный голосовой режим (распознавание речи, озвучивание ответов, поддержка русского, узбекского и английского языков) запланирован для следующих версий. В текущей среде браузерное распознавание недоступно.',
      privacySection: 'Конфиденциальность и безопасность',
      privacyPoints: [
        'Ассистент никогда не сохраняет память и не создаёт задачи автоматически без вашего подтверждения.',
        'Ключи API обрабатываются только на серверной стороне и не попадают в клиентский код или localStorage.',
        'Система не выполняет произвольные команды ОС и не имеет неконтролируемого доступа к личным файлам.',
        'Данные MVP хранятся локально в базе SQLite через модульный слой хранения, готовый к будущей облачной синхронизации.',
      ],
      roadmapSection: 'Запланировано для следующих версий',
      roadmapNote: 'Следующие возможности намеренно не активны в MVP и зарезервированы в архитектуре:',
      roadmapItems: [
        'Мобильные приложения iOS и Android на базе того же REST API',
        'Облачная синхронизация и аутентификация пользователей',
        'Интеграция с календарём, почтой и облачным хранилищем по разрешениям',
        'Двусторонние голосовые диалоги для RU / UZ / EN',
        'Контролируемое взаимодействие с приложениями и файлами по явному согласию',
      ],
      versionLabel: 'Версия приложения',
    },
  },
  uz: {
    brand: {
      name: 'LIFE AUTOPILOT',
      tagline: 'Sizning hayotingiz. Sizning intellektingiz. Sizning nazoratingiz.',
      subtitle: 'Shaxsiy intellektual tizim',
    },
    nav: {
      home: 'Bosh sahifa',
      assistant: 'Assistent',
      tasks: 'Vazifalar',
      memory: 'Xotira',
      activity: 'Faollik',
      settings: 'Sozlamalar',
    },
    common: {
      save: 'Saqlash',
      cancel: 'Bekor qilish',
      delete: 'O‘chirish',
      edit: 'Tahrirlash',
      create: 'Yaratish',
      confirm: 'Tasdiqlash',
      close: 'Yopish',
      search: 'Qidirish',
      all: 'Barchasi',
      loading: 'Yuklanmoqda...',
      retry: 'Qayta urinish',
      back: 'Orqaga',
      approve: 'Tasdiqlash',
      dismiss: 'Rad etish',
      approved: 'Tasdiqlandi',
      dismissed: 'Rad etildi',
      today: 'Bugun',
      noDate: 'Muddatsiz',
      important: 'Muhim',
      optional: 'Ixtiyoriy',
      clear: 'Tozalash',
      open: 'Ochish',
    },
    greetings: {
      morning: 'Xayrli tong',
      afternoon: 'Xayrli kun',
      evening: 'Xayrli kech',
      night: 'Xayrli tun',
    },
    home: {
      dailyOverviewTitle: 'Kunlik sharh',
      dailyOverviewSummary: 'Vazifalar, xotira va tizim faoliyatining joriy holati.',
      quickAssistantTitle: 'Assistentga tezkor murojaat',
      quickAssistantPlaceholder: 'Savol bering, kunlik reja tuzishni yoki vazifani bo‘lishni so‘rang...',
      quickAssistantButton: 'Yuborish',
      openAssistant: 'Assistentni ochish',
      importantTasksTitle: 'Muhim vazifalar',
      upcomingTasksTitle: 'Yaqinlashayotgan vazifalar',
      recentActivityTitle: 'So‘nggi faollik',
      productivityTitle: 'Samaradorlik ko‘rsatkichi',
      pendingLabel: 'Faol',
      completedLabel: 'Bajarildi',
      dueTodayLabel: 'Bugungi',
      memoriesSavedLabel: 'Xotira yozuvlari',
      completionRateLabel: 'Bajarilish',
      noImportantTasks: 'Yuqori ustuvorlikdagi faol vazifalar yo‘q.',
      noUpcomingTasks: 'Rejalashtirilgan keyingi vazifalar yo‘q.',
      noRecentActivity: 'Hozircha hodisalar yo‘q. Vazifa, xotira yoki suhbatdan boshlang.',
      viewAllTasks: 'Barcha vazifalar',
      viewAllActivity: 'Barcha faollik',
      addTask: 'Yangi vazifa',
    },
    assistant: {
      title: 'Intellektual yadro',
      subtitle: 'Tasdiqlangan xotira va vazifalarga asoslangan shaxsiy assistent',
      conversationsTitle: 'Suhbatlar',
      newConversation: 'Yangi suhbat',
      clearHistory: 'Tarixni tozalash',
      clearConversationConfirmTitle: 'Joriy suhbat o‘chirilsinmi?',
      clearConversationConfirmBody: 'Ushbu suhbatdagi barcha xabarlar butunlay o‘chiriladi.',
      clearAllConfirmTitle: 'Barcha suhbat tarixi tozalansinmi?',
      clearAllConfirmBody: 'Saqlangan barcha suhbatlar va xabarlar o‘chiriladi. Vazifa va xotira saqlanib qoladi.',
      emptyChatTitle: 'Ishchi suhbatni boshlang',
      emptyChatDescription: 'Savol bering, maqsadni qadamlarga bo‘lishni, kunlik reja tuzishni yoki vazifalarni tartiblashni so‘rang.',
      inputPlaceholder: 'LIFE AUTOPILOT uchun xabar yozing...',
      send: 'Yuborish',
      thinking: 'Assistent javob tayyorlamoqda...',
      enterHint: 'Enter — yuborish · Shift+Enter — yangi qator',
      missingKeyTitle: 'Gemini ulanishi sozlanmagan',
      missingKeyBody: 'Serverda GEMINI_API_KEY muhit o‘zgaruvchisi topilmadi. Kalitni muhit sirlariga yoki serverdagi .env fayliga qo‘shib ilovani qayta ishga tushiring.',
      smartActionsTitle: 'Aqlli amallar',
      smartActions: {
        daily_plan: {
          label: 'Kunlik reja',
          description: 'Joriy vazifalar va xotira asosida amaliy reja tuzish',
        },
        suggest_priorities: {
          label: 'Ustuvorlik berish',
          description: 'Hozir qaysi vazifalardan boshlash ma’qulligini aniqlash',
        },
        summarize_memories: {
          label: 'Xotirani umumlashtirish',
          description: 'Saqlangan ma’lumotlar va maqsadlarning qisqa sharhi',
        },
        organize_tasks: {
          label: 'Vazifalarni tartiblash',
          description: 'Mavjud vazifalarni guruhlash va aniqlashtirish',
        },
        goal_breakdown: {
          label: 'Maqsadni bo‘lish',
          description: 'Katta maqsadni aniq qadamlarga aylantirish',
        },
      },
      goalPromptPlaceholder: 'Qadamlarga bo‘linadigan maqsadni yozing...',
      goalPromptSubmit: 'Bo‘lish',
      suggestedMemoryLabel: 'Xotira uchun taklif (tasdiq talab qilinadi)',
      suggestedTaskLabel: 'Vazifa qoralamasi (tasdiq talab qilinadi)',
      approveMemory: 'Xotiraga saqlash',
      approveTask: 'Vazifa yaratish',
      memorySavedBadge: 'Xotiraga saqlandi',
      taskCreatedBadge: 'Vazifa yaratildi',
      voiceInputButton: 'Ovozli kiritish',
      voiceListening: 'Nutq yozib olinmoqda...',
      voiceUnsupportedHint: 'Bu brauzerda ovozli kiritish qo‘llab-quvvatlanmaydi.',
      noConversations: 'Hozircha suhbatlar yo‘q',
    },
    tasks: {
      title: 'Vazifalarni boshqarish',
      subtitle: 'Ishlar, muddatlar va ustuvorliklarni mahalliy bazada saqlab rejalashtiring',
      newTask: 'Yangi vazifa',
      editTask: 'Vazifani tahrirlash',
      deleteConfirmTitle: 'Vazifa o‘chirilsinmi?',
      deleteConfirmBody: 'Ushbu vazifa ro‘yxatdan butunlay o‘chiriladi.',
      searchPlaceholder: 'Sarlavha yoki tavsif bo‘yicha qidirish...',
      views: {
        all: 'Barchasi',
        today: 'Bugun',
        upcoming: 'Kelgusi',
        completed: 'Bajarilgan',
      },
      priorityFilter: 'Ustuvorlik',
      priorities: {
        low: 'Past',
        medium: 'O‘rta',
        high: 'Yuqori',
      },
      fields: {
        title: 'Vazifa nomi',
        titlePlaceholder: 'Masalan: Haftalik hisobotni tayyorlash',
        description: 'Tavsif',
        descriptionPlaceholder: 'Kontekst, eslatmalar yoki bajarish mezonlari...',
        priority: 'Ustuvorlik',
        dueDate: 'Tugash muddati',
      },
      markCompleted: 'Bajarildi deb belgilash',
      reopenTask: 'Qayta ochish',
      emptyTitle: 'Tanlangan filtr bo‘yicha vazifalar yo‘q',
      emptyDescription: 'Birinchi vazifani yarating yoki filtr shartlarini o‘zgartiring.',
      overdue: 'Muddati o‘tgan',
    },
    memory: {
      title: 'Shaxsiy xotira',
      subtitle: 'Assistent hisobga olishi mumkin bo‘lgan ma’lumotlar, maqsadlar va odatlarni boshqaring',
      addMemory: 'Xotira qo‘shish',
      editMemory: 'Xotirani tahrirlash',
      deleteConfirmTitle: 'Xotira yozuvi o‘chirilsinmi?',
      deleteConfirmBody: 'Assistent endi bu ma’lumotni kontekstda ishlata olmaydi.',
      searchPlaceholder: 'Sarlavha va mazmun bo‘yicha qidirish...',
      allCategories: 'Barcha toifalar',
      importantOnly: 'Faqat muhim',
      categories: {
        preferences: 'Shaxsiy afzalliklar',
        goals: 'Maqsadlar',
        education: 'Ta’lim',
        work: 'Ish va loyihalar',
        routines: 'Odatlar va tartib',
        other: 'Boshqa',
      },
      fields: {
        title: 'Sarlavha',
        titlePlaceholder: 'Masalan: Ertalabki diqqat vaqti',
        content: 'Mazmuni',
        contentPlaceholder: 'Fakt, afzallik yoki maqsadning aniq matni...',
        category: 'Toifa',
        important: 'Muhim deb belgilash',
      },
      privacyRuleNote: 'Xotira faqat sizning aniq tasdig‘ingiz bilan saqlanadi. Parollar, API kalitlari yoki bank ma’lumotlarini saqlamang.',
      emptyTitle: 'Xotira hozircha bo‘sh',
      emptyDescription: 'Muhim maqsadlar, afzalliklar yoki ish tafsilotlarini qo‘shing — assistent rejalashtirishda ulardan foydalanadi.',
      createdLabel: 'Yaratilgan',
      updatedLabel: 'Yangilangan',
    },
    activity: {
      title: 'Faollik markazi',
      subtitle: 'Tizimdagi haqiqiy amallar xronologiyasi',
      emptyTitle: 'Faollik hali qayd etilmagan',
      emptyDescription: 'Vazifa yaratish, bajarish, xotirani tahrirlash va sozlamalar o‘zgarishlari shu yerda ko‘rinadi.',
      eventLabels: {
        task_created: 'Vazifa yaratildi',
        task_edited: 'Vazifa tahrirlandi',
        task_completed: 'Vazifa bajarildi',
        task_reopened: 'Vazifa qayta ochildi',
        task_deleted: 'Vazifa o‘chirildi',
        memory_added: 'Xotira qo‘shildi',
        memory_edited: 'Xotira tahrirlandi',
        memory_deleted: 'Xotira o‘chirildi',
        conversation_started: 'Yangi suhbat boshlandi',
        conversation_cleared: 'Suhbat tarixi tozalandi',
        settings_changed: 'Sozlamalar o‘zgartirildi',
      },
    },
    settings: {
      title: 'Tizim sozlamalari',
      subtitle: 'Til, mavzu, AI ulanish holati va maxfiylik ma’lumotlari',
      appearanceSection: 'Til va ko‘rinish',
      languageLabel: 'Interfeys tili',
      languageDescription: 'Barcha interfeys yorliqlarini va assistentning asosiy tilini o‘zgartiradi.',
      themeLabel: 'Mavzu',
      themeDescription: 'To‘q grafit va yorug‘ neytral mavzu o‘rtasida almashish.',
      themeDark: 'To‘q',
      themeLight: 'Yorug‘',
      aiSection: 'AI ulanishi (Gemini)',
      aiStatusLabel: 'Ulanish holati',
      aiConnected: 'Ulangan (server kaliti sozlangan)',
      aiNotConfigured: 'Sozlanmagan (GEMINI_API_KEY yo‘q)',
      aiModelLabel: 'Faol model',
      aiConfigHint: 'GEMINI_API_KEY faqat server muhit o‘zgaruvchilarida saqlanadi va brauzerga hech qachon yuborilmaydi.',
      dataSection: 'Ma’lumotlarni boshqarish',
      manageMemoryButton: 'Xotira boshqaruvini ochish',
      clearConversationsButton: 'Barcha suhbatlarni o‘chirish',
      voiceSection: 'Ovozli arxitektura',
      voiceAvailableTitle: 'Brauzerda nutqni aniqlash mavjud (ixtiyoriy)',
      voiceAvailableBody: 'Brauzeringiz assistent oynasida qo‘lda mikrofon tugmasi orqali kiritish uchun Web Speech API ni qo‘llab-quvvatlaydi. Fon rejimida tinglash o‘chirilgan.',
      voicePlannedTitle: 'Ovozli boshqaruv (rejalashtirilgan)',
      voicePlannedBody: 'To‘liq ovozli muloqot (ovozli kiritish, ovozli javoblar, rus, o‘zbek va ingliz tillari) keyingi versiyalar uchun rejalashtirilgan. Hozirgi muhitda brauzer nutq API si mavjud emas.',
      privacySection: 'Maxfiylik va xavfsizlik',
      privacyPoints: [
        'Assistent sizning aniq tasdig‘ingizsiz xotirani avtomatik saqlamaydi va vazifa yaratmaydi.',
        'API kalitlari faqat server tomonida ishlatiladi va brauzer yoki localStorage da saqlanmaydi.',
        'Tizim ruxsatsiz buyruqlarni bajarmaydi va shaxsiy fayllarga avtomatik kirmaydi.',
        'MVP ma’lumotlari mahalliy SQLite bazasida modulli qatlam orqali saqlanadi va kelajakdagi bulut sinxronizatsiyasiga tayyor.',
      ],
      roadmapSection: 'Kelajakdagi rivojlantirish',
      roadmapNote: 'Quyidagi imkoniyatlar MVP da ataylab faollashtirilmagan va keyingi bosqichlar uchun saqlangan:',
      roadmapItems: [
        'Shu REST API asosidagi iOS va Android mobil ilovalari',
        'Bulutli sinxronizatsiya va foydalanuvchi autentifikatsiyasi',
        'Ruxsatga asoslangan taqvim, pochta va bulut xotirasi integratsiyasi',
        'RU / UZ / EN tillarida ikki tomonlama ovozli suhbatlar',
        'Foydalanuvchi roziligi bilan boshqariladigan dastur va fayl amallari',
      ],
      versionLabel: 'Ilova versiyasi',
    },
  },
  en: {
    brand: {
      name: 'LIFE AUTOPILOT',
      tagline: 'Your life. Your intelligence. Your control.',
      subtitle: 'Personal Intelligence System',
    },
    nav: {
      home: 'Home',
      assistant: 'Assistant',
      tasks: 'Tasks',
      memory: 'Memory',
      activity: 'Activity',
      settings: 'Settings',
    },
    common: {
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      create: 'Create',
      confirm: 'Confirm',
      close: 'Close',
      search: 'Search',
      all: 'All',
      loading: 'Loading...',
      retry: 'Retry',
      back: 'Back',
      approve: 'Approve',
      dismiss: 'Dismiss',
      approved: 'Approved',
      dismissed: 'Dismissed',
      today: 'Today',
      noDate: 'No due date',
      important: 'Important',
      optional: 'Optional',
      clear: 'Clear',
      open: 'Open',
    },
    greetings: {
      morning: 'Good morning',
      afternoon: 'Good afternoon',
      evening: 'Good evening',
      night: 'Good night',
    },
    home: {
      dailyOverviewTitle: 'Daily overview',
      dailyOverviewSummary: 'Live summary of your tasks, saved memory, and recent activity.',
      quickAssistantTitle: 'Quick assistant prompt',
      quickAssistantPlaceholder: 'Ask a question, draft a daily plan, or break down a goal...',
      quickAssistantButton: 'Send',
      openAssistant: 'Open Assistant',
      importantTasksTitle: 'Important tasks',
      upcomingTasksTitle: 'Upcoming tasks',
      recentActivityTitle: 'Recent activity',
      productivityTitle: 'Productivity overview',
      pendingLabel: 'Pending',
      completedLabel: 'Completed',
      dueTodayLabel: 'Due today',
      memoriesSavedLabel: 'Saved memories',
      completionRateLabel: 'Completion rate',
      noImportantTasks: 'No pending high-priority tasks.',
      noUpcomingTasks: 'No upcoming scheduled tasks.',
      noRecentActivity: 'No activity recorded yet. Start by adding a task, memory, or conversation.',
      viewAllTasks: 'All tasks',
      viewAllActivity: 'All activity',
      addTask: 'New task',
    },
    assistant: {
      title: 'AI Core',
      subtitle: 'Personal assistant grounded in your approved memory and task list',
      conversationsTitle: 'Conversations',
      newConversation: 'New conversation',
      clearHistory: 'Clear history',
      clearConversationConfirmTitle: 'Delete this conversation?',
      clearConversationConfirmBody: 'All messages in this conversation will be permanently removed.',
      clearAllConfirmTitle: 'Clear all conversation history?',
      clearAllConfirmBody: 'All saved conversations and messages will be deleted. Your tasks and memories remain untouched.',
      emptyChatTitle: 'Start an intelligent session',
      emptyChatDescription: 'Ask for explanations, draft a daily plan, organize priorities, or break down a goal into actionable tasks.',
      inputPlaceholder: 'Message LIFE AUTOPILOT...',
      send: 'Send',
      thinking: 'Assistant is thinking...',
      enterHint: 'Enter to send · Shift+Enter for new line',
      missingKeyTitle: 'Gemini connection is not configured',
      missingKeyBody: 'GEMINI_API_KEY is missing on the server. Add GEMINI_API_KEY to your server environment or Secrets panel and restart the application.',
      smartActionsTitle: 'Smart actions',
      smartActions: {
        daily_plan: {
          label: 'Draft daily plan',
          description: 'Build a realistic plan from your current tasks and memory',
        },
        suggest_priorities: {
          label: 'Suggest priorities',
          description: 'Identify what deserves immediate focus and why',
        },
        summarize_memories: {
          label: 'Summarize memory',
          description: 'Concise overview of saved facts and goals',
        },
        organize_tasks: {
          label: 'Organize tasks',
          description: 'Group and clarify your active task backlog',
        },
        goal_breakdown: {
          label: 'Break down goal',
          description: 'Turn a large objective into concrete task drafts',
        },
      },
      goalPromptPlaceholder: 'Describe the goal you want to break into steps...',
      goalPromptSubmit: 'Break down',
      suggestedMemoryLabel: 'Suggested memory (requires approval)',
      suggestedTaskLabel: 'Task draft (requires confirmation)',
      approveMemory: 'Save to memory',
      approveTask: 'Create task',
      memorySavedBadge: 'Saved to memory',
      taskCreatedBadge: 'Task created',
      voiceInputButton: 'Voice input',
      voiceListening: 'Listening...',
      voiceUnsupportedHint: 'Speech recognition is not supported in this browser.',
      noConversations: 'No conversations yet',
    },
    tasks: {
      title: 'Task management',
      subtitle: 'Organize tasks, due dates, and priorities with persistent local storage',
      newTask: 'New task',
      editTask: 'Edit task',
      deleteConfirmTitle: 'Delete task?',
      deleteConfirmBody: 'This task will be permanently deleted from your workspace.',
      searchPlaceholder: 'Search by title or description...',
      views: {
        all: 'All',
        today: 'Today',
        upcoming: 'Upcoming',
        completed: 'Completed',
      },
      priorityFilter: 'Priority',
      priorities: {
        low: 'Low',
        medium: 'Medium',
        high: 'High',
      },
      fields: {
        title: 'Task title',
        titlePlaceholder: 'e.g. Prepare weekly project summary',
        description: 'Description',
        descriptionPlaceholder: 'Context, notes, or completion criteria...',
        priority: 'Priority',
        dueDate: 'Due date',
      },
      markCompleted: 'Mark completed',
      reopenTask: 'Reopen task',
      emptyTitle: 'No tasks match this view',
      emptyDescription: 'Create a new task or adjust your active filters.',
      overdue: 'Overdue',
    },
    memory: {
      title: 'Personal memory',
      subtitle: 'Curate facts, goals, and routines that the assistant can reference with your approval',
      addMemory: 'Add memory',
      editMemory: 'Edit memory',
      deleteConfirmTitle: 'Delete memory?',
      deleteConfirmBody: 'The assistant will no longer have access to this memory item.',
      searchPlaceholder: 'Search title or content...',
      allCategories: 'All categories',
      importantOnly: 'Important only',
      categories: {
        preferences: 'Personal preferences',
        goals: 'Goals',
        education: 'Education',
        work: 'Work & projects',
        routines: 'Routines',
        other: 'Other',
      },
      fields: {
        title: 'Title',
        titlePlaceholder: 'e.g. Deep work schedule',
        content: 'Content',
        contentPlaceholder: 'Clear statement of the preference, goal, or fact...',
        category: 'Category',
        important: 'Mark as important',
      },
      privacyRuleNote: 'Memories are never saved automatically without your approval. Do not store passwords, API keys, or financial secrets.',
      emptyTitle: 'No memories saved yet',
      emptyDescription: 'Add personal preferences, goals, or routines so the assistant can tailor its guidance.',
      createdLabel: 'Created',
      updatedLabel: 'Updated',
    },
    activity: {
      title: 'Activity center',
      subtitle: 'Chronological record of real system events',
      emptyTitle: 'No activity recorded yet',
      emptyDescription: 'Task updates, memory changes, conversation events, and settings updates will appear here.',
      eventLabels: {
        task_created: 'Task created',
        task_edited: 'Task edited',
        task_completed: 'Task completed',
        task_reopened: 'Task reopened',
        task_deleted: 'Task deleted',
        memory_added: 'Memory added',
        memory_edited: 'Memory edited',
        memory_deleted: 'Memory deleted',
        conversation_started: 'Conversation started',
        conversation_cleared: 'Conversation cleared',
        settings_changed: 'Settings changed',
      },
    },
    settings: {
      title: 'System settings',
      subtitle: 'Language, appearance, AI connection status, and privacy controls',
      appearanceSection: 'Language & appearance',
      languageLabel: 'Interface language',
      languageDescription: 'Updates all interface labels and guides the assistant response language.',
      themeLabel: 'Theme',
      themeDescription: 'Switch between dark graphite and light neutral surfaces.',
      themeDark: 'Dark',
      themeLight: 'Light',
      aiSection: 'AI connection (Gemini)',
      aiStatusLabel: 'Connection status',
      aiConnected: 'Connected (server key configured)',
      aiNotConfigured: 'Not configured (GEMINI_API_KEY missing)',
      aiModelLabel: 'Active model',
      aiConfigHint: 'GEMINI_API_KEY is read strictly on the server from environment variables and is never exposed to the browser.',
      dataSection: 'Data management',
      manageMemoryButton: 'Manage personal memory',
      clearConversationsButton: 'Clear all conversations',
      voiceSection: 'Voice architecture',
      voiceAvailableTitle: 'Browser speech input available (optional)',
      voiceAvailableBody: 'Your browser supports the Web Speech API for manual microphone dictation inside the Assistant. Continuous background listening is disabled.',
      voicePlannedTitle: 'Voice interaction (planned feature)',
      voicePlannedBody: 'Full voice conversations (spoken input, synthesized replies, and Russian, Uzbek, and English coverage) are planned for future releases. Browser speech recognition is unavailable in this environment.',
      privacySection: 'Privacy & security',
      privacyPoints: [
        'The assistant never saves memories or creates tasks automatically without your explicit approval.',
        'API credentials remain exclusively on the server and are never stored in browser code or localStorage.',
        'The application does not execute arbitrary system commands or access private files without permission.',
        'MVP data is persisted in a local SQLite database behind a modular API ready for future cloud sync.',
      ],
      roadmapSection: 'Reserved for future development',
      roadmapNote: 'These capabilities are intentionally omitted from the MVP and scoped for future iterations:',
      roadmapItems: [
        'Native iOS and Android clients sharing the same backend API',
        'Cloud synchronization and user authentication',
        'Permission-scoped calendar, email, and cloud storage integrations',
        'Full voice conversations in Russian, Uzbek, and English',
        'Controlled application and file actions with explicit authorization',
      ],
      versionLabel: 'Application version',
    },
  },
};
