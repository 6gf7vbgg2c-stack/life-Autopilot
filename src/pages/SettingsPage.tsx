import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { AiStatus, Language, NavSection, Theme } from '../shared/types';
import type { TranslationDictionary } from '../i18n/translations';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface SettingsPageProps {
  language: Language;
  theme: Theme;
  aiStatus: AiStatus | null;
  t: TranslationDictionary;
  onChangeLanguage: (lang: Language) => void;
  onChangeTheme: (theme: Theme) => void;
  onNavigate: (section: NavSection) => void;
  onClearAllConversations: () => Promise<void>;
}

export function SettingsPage({
  language,
  theme,
  aiStatus,
  t,
  onChangeLanguage,
  onChangeTheme,
  onNavigate,
  onClearAllConversations,
}: SettingsPageProps) {
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [clearing, setClearing] = useState(false);

  const speechSupported = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const win = window as unknown as {
      SpeechRecognition?: unknown;
      webkitSpeechRecognition?: unknown;
    };
    return Boolean(win.SpeechRecognition ?? win.webkitSpeechRecognition);
  }, []);

  const handleConfirmClear = async () => {
    setClearing(true);
    try {
      await onClearAllConversations();
      setConfirmClearOpen(false);
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t.settings.title}</h1>
        <p className="mt-1 text-sm text-[#525B66] dark:text-[#9BA3AF]">
          {t.settings.subtitle}
        </p>
      </div>

      {/* Appearance & Localization */}
      <section className="rounded-lg border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] divide-y divide-[#E2E5E9] dark:divide-[#282D34]">
        <div className="px-5 py-3.5">
          <h2 className="text-sm font-semibold">{t.settings.appearanceSection}</h2>
        </div>

        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium">{t.settings.languageLabel}</div>
            <p className="mt-0.5 text-xs text-[#525B66] dark:text-[#9BA3AF]">
              {t.settings.languageDescription}
            </p>
          </div>
          <div className="inline-flex items-center p-1 rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-[#F6F7F8] dark:bg-[#111315] shrink-0">
            {(
              [
                { id: 'ru', label: 'Русский' },
                { id: 'uz', label: 'O‘zbek' },
                { id: 'en', label: 'English' },
              ] as Array<{ id: Language; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeLanguage(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  language === opt.id
                    ? 'bg-[#3B7A57] text-white'
                    : 'text-[#525B66] dark:text-[#9BA3AF] hover:text-[#14171A] dark:hover:text-[#ECEFF4]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium">{t.settings.themeLabel}</div>
            <p className="mt-0.5 text-xs text-[#525B66] dark:text-[#9BA3AF]">
              {t.settings.themeDescription}
            </p>
          </div>
          <div className="inline-flex items-center p-1 rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-[#F6F7F8] dark:bg-[#111315] shrink-0">
            <button
              type="button"
              onClick={() => onChangeTheme('dark')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                theme === 'dark'
                  ? 'bg-[#3B7A57] text-white'
                  : 'text-[#525B66] dark:text-[#9BA3AF]'
              }`}
            >
              {t.settings.themeDark}
            </button>
            <button
              type="button"
              onClick={() => onChangeTheme('light')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                theme === 'light'
                  ? 'bg-[#3B7A57] text-white'
                  : 'text-[#525B66] dark:text-[#9BA3AF]'
              }`}
            >
              {t.settings.themeLight}
            </button>
          </div>
        </div>
      </section>

      {/* AI Connection Status */}
      <section className="rounded-lg border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] divide-y divide-[#E2E5E9] dark:divide-[#282D34]">
        <div className="px-5 py-3.5">
          <h2 className="text-sm font-semibold">{t.settings.aiSection}</h2>
        </div>

        <div className="p-5 space-y-3 text-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-[#525B66] dark:text-[#9BA3AF]">
              {t.settings.aiStatusLabel}
            </span>
            <span className="inline-flex items-center gap-2 font-medium">
              {aiStatus?.configured ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#3B7A57] dark:text-[#63B587]" />
                  <span className="text-[#2E6B49] dark:text-[#63B587]">
                    {t.settings.aiConnected}
                  </span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-[#D97706] dark:text-[#FBBF24]" />
                  <span className="text-[#D97706] dark:text-[#FBBF24]">
                    {t.settings.aiNotConfigured}
                  </span>
                </>
              )}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-[#525B66] dark:text-[#9BA3AF]">
              {t.settings.aiModelLabel}
            </span>
            <span className="font-mono text-xs">{aiStatus?.model ?? 'gemini-4-hydrogen'}</span>
          </div>

          <p className="text-xs text-[#7A838E] dark:text-[#8E96A3] leading-relaxed">
            {t.settings.aiConfigHint}
          </p>
        </div>
      </section>

      {/* Data & Shortcuts */}
      <section className="rounded-lg border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] divide-y divide-[#E2E5E9] dark:divide-[#282D34]">
        <div className="px-5 py-3.5">
          <h2 className="text-sm font-semibold">{t.settings.dataSection}</h2>
        </div>
        <div className="p-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('memory')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md border border-[#E2E5E9] dark:border-[#282D34] hover:bg-[#F0F2F4] dark:hover:bg-[#23272E] transition-colors"
          >
            <span>{t.settings.manageMemoryButton}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md border border-[#DC2626]/40 text-[#DC2626] dark:text-[#F87171] hover:bg-[#FEE2E2]/40 dark:hover:bg-[#3B1D1D]/40 transition-colors"
          >
            <span>{t.settings.clearConversationsButton}</span>
          </button>
        </div>
      </section>

      {/* Voice Architecture Readiness */}
      <section className="rounded-lg border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] divide-y divide-[#E2E5E9] dark:divide-[#282D34]">
        <div className="px-5 py-3.5">
          <h2 className="text-sm font-semibold">{t.settings.voiceSection}</h2>
        </div>
        <div className="p-5">
          <div className="text-sm font-medium">
            {speechSupported
              ? t.settings.voiceAvailableTitle
              : t.settings.voicePlannedTitle}
          </div>
          <p className="mt-1 text-xs text-[#525B66] dark:text-[#9BA3AF] leading-relaxed">
            {speechSupported
              ? t.settings.voiceAvailableBody
              : t.settings.voicePlannedBody}
          </p>
        </div>
      </section>

      {/* Privacy & Roadmap */}
      <section className="rounded-lg border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] divide-y divide-[#E2E5E9] dark:divide-[#282D34]">
        <div className="px-5 py-3.5">
          <h2 className="text-sm font-semibold">{t.settings.privacySection}</h2>
        </div>
        <ul className="p-5 space-y-2 text-xs text-[#525B66] dark:text-[#9BA3AF] list-disc pl-8">
          {t.settings.privacyPoints.map((point, idx) => (
            <li key={idx} className="leading-relaxed">
              {point}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-lg border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] divide-y divide-[#E2E5E9] dark:divide-[#282D34]">
        <div className="px-5 py-3.5 flex items-center justify-between">
          <h2 className="text-sm font-semibold">{t.settings.roadmapSection}</h2>
          <span className="text-xs font-mono text-[#7A838E]">
            {t.settings.versionLabel}: 1.0.0-mvp
          </span>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#525B66] dark:text-[#9BA3AF]">
            {t.settings.roadmapNote}
          </p>
          <ul className="mt-2.5 space-y-1.5 text-xs text-[#525B66] dark:text-[#9BA3AF] list-disc pl-5">
            {t.settings.roadmapItems.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <ConfirmDialog
        open={confirmClearOpen}
        title={t.assistant.clearAllConfirmTitle}
        body={t.assistant.clearAllConfirmBody}
        confirmLabel={t.assistant.clearHistory}
        cancelLabel={t.common.cancel}
        busy={clearing}
        onConfirm={() => void handleConfirmClear()}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
