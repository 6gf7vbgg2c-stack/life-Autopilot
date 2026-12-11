import type { ActivityEvent, Language } from '../shared/types';
import type { TranslationDictionary } from '../i18n/translations';
import { formatTimestamp } from '../i18n';

interface ActivityPageProps {
  language: Language;
  t: TranslationDictionary;
  events: ActivityEvent[];
  loading: boolean;
}

export function ActivityPage({
  language,
  t,
  events,
  loading,
}: ActivityPageProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t.activity.title}</h1>
        <p className="mt-1 text-sm text-[#525B66] dark:text-[#9BA3AF]">
          {t.activity.subtitle}
        </p>
      </div>

      <div className="rounded-lg border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F]">
        {loading ? (
          <div className="p-6 space-y-3">
            <div className="h-9 rounded bg-[#F0F2F4] dark:bg-[#22262C] animate-pulse" />
            <div className="h-9 rounded bg-[#F0F2F4] dark:bg-[#22262C] animate-pulse" />
            <div className="h-9 rounded bg-[#F0F2F4] dark:bg-[#22262C] animate-pulse" />
          </div>
        ) : events.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#14171A] dark:text-[#ECEFF4]">
              {t.activity.emptyTitle}
            </p>
            <p className="mt-1 text-sm text-[#7A838E] dark:text-[#8E96A3]">
              {t.activity.emptyDescription}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E2E5E9] dark:divide-[#282D34]">
            {events.map((event) => (
              <div
                key={event.id}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0 flex-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                  <span className="font-medium text-[#14171A] dark:text-[#ECEFF4]">
                    {t.activity.eventLabels[event.type]}
                  </span>
                  {event.description && (
                    <>
                      <span className="text-[#7A838E]" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-[#525B66] dark:text-[#9BA3AF] break-words">
                        {event.description}
                      </span>
                    </>
                  )}
                </div>
                <span className="text-xs font-mono tabular-nums text-[#7A838E] dark:text-[#8E96A3] shrink-0">
                  {formatTimestamp(event.createdAt, language)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
