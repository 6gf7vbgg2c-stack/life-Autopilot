import { useState } from 'react';
import {
  Activity,
  Brain,
  CheckSquare,
  Home,
  Menu,
  MessageSquare,
  Moon,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import type { AiStatus, Language, NavSection, Theme } from '../shared/types';
import type { TranslationDictionary } from '../i18n/translations';

interface LayoutProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  theme: Theme;
  onToggleTheme: () => void;
  aiStatus: AiStatus | null;
  t: TranslationDictionary;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: NavSection; icon: typeof Home }> = [
  { id: 'home', icon: Home },
  { id: 'assistant', icon: MessageSquare },
  { id: 'tasks', icon: CheckSquare },
  { id: 'memory', icon: Brain },
  { id: 'activity', icon: Activity },
  { id: 'settings', icon: Settings },
];

const LANGUAGES: Array<{ id: Language; label: string }> = [
  { id: 'ru', label: 'RU' },
  { id: 'uz', label: 'UZ' },
  { id: 'en', label: 'EN' },
];

export function Layout({
  activeSection,
  onSelectSection,
  language,
  onChangeLanguage,
  theme,
  onToggleTheme,
  aiStatus,
  t,
  children,
}: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (section: NavSection) => {
    onSelectSection(section);
    setMobileMenuOpen(false);
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 h-14 flex items-center border-b border-[#E2E5E9] dark:border-[#282D34]">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B7A57] rounded"
        >
          <span className="text-sm font-bold tracking-tight text-[#14171A] dark:text-[#ECEFF4] whitespace-nowrap">
            {t.brand.name}
          </span>
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {NAV_ITEMS.map(({ id, icon: Icon }) => {
          const isActive = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleNav(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B7A57] ${
                isActive
                  ? 'bg-[#3B7A57]/12 text-[#2E6B49] dark:text-[#63B587]'
                  : 'text-[#525B66] dark:text-[#9BA3AF] hover:bg-[#F0F2F4] dark:hover:bg-[#21252B] hover:text-[#14171A] dark:hover:text-[#ECEFF4]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.nav[id]}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#E2E5E9] dark:border-[#282D34] space-y-3">
        <div className="text-xs text-[#7A838E] dark:text-[#8E96A3] leading-snug">
          {t.brand.tagline}
        </div>
        {aiStatus && (
          <div className="flex items-center justify-between text-xs text-[#525B66] dark:text-[#9BA3AF]">
            <span>Gemini</span>
            <span
              className={`font-medium ${
                aiStatus.configured
                  ? 'text-[#2E6B49] dark:text-[#63B587]'
                  : 'text-[#D97706] dark:text-[#FBBF24]'
              }`}
            >
              {aiStatus.configured
                ? language === 'ru'
                  ? 'Готов'
                  : language === 'uz'
                    ? 'Tayyor'
                    : 'Ready'
                : language === 'ru'
                  ? 'Не настроен'
                  : language === 'uz'
                    ? 'Sozlanmagan'
                    : 'Not set'}
            </span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F7F8] dark:bg-[#111315] text-[#14171A] dark:text-[#ECEFF4]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 border-r border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F]">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full bg-white dark:bg-[#181B1F] border-r border-[#E2E5E9] dark:border-[#282D34] flex flex-col">
            <div className="absolute top-3 right-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={t.common.close}
                className="inline-flex items-center justify-center w-8 h-8 rounded-md text-[#525B66] dark:text-[#9BA3AF] hover:bg-[#F0F2F4] dark:hover:bg-[#21252B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 shrink-0 px-4 sm:px-6 border-b border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#E2E5E9] dark:border-[#282D34] text-[#525B66] dark:text-[#9BA3AF] hover:bg-[#F0F2F4] dark:hover:bg-[#21252B]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="lg:hidden font-semibold tracking-tight whitespace-nowrap">
                {t.brand.name}
              </span>
              <span className="lg:hidden text-[#7A838E]" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-[#14171A] dark:text-[#ECEFF4] truncate">
                {t.nav[activeSection]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              className="inline-flex items-center p-0.5 rounded-md border border-[#E2E5E9] dark:border-[#282D34] bg-[#F6F7F8] dark:bg-[#111315]"
              role="group"
              aria-label={t.settings.languageLabel}
            >
              {LANGUAGES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeLanguage(item.id)}
                  className={`px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                    language === item.id
                      ? 'bg-white dark:bg-[#23272E] text-[#14171A] dark:text-[#ECEFF4] shadow-xs'
                      : 'text-[#525B66] dark:text-[#9BA3AF] hover:text-[#14171A] dark:hover:text-[#ECEFF4]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={t.settings.themeLabel}
              title={theme === 'dark' ? t.settings.themeLight : t.settings.themeDark}
              className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#E2E5E9] dark:border-[#282D34] text-[#525B66] dark:text-[#9BA3AF] hover:bg-[#F0F2F4] dark:hover:bg-[#23272E] transition-colors shrink-0"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 min-w-0 overflow-y-auto">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
