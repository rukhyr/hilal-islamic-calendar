import { CalendarDays, Compass, MoonStar, Settings2, Sparkles } from 'lucide-react';
import { UI_STRINGS, type AppLanguage } from '../data/i18n.ts';

export type AppTab = 'today' | 'calendar' | 'prayer' | 'events' | 'settings';

interface BottomNavProps {
  activeTab: AppTab;
  onSelect: (tab: AppTab) => void;
  language: AppLanguage;
}

export function BottomNav({ activeTab, onSelect, language }: BottomNavProps) {
  const t = UI_STRINGS[language];

  const items: { id: AppTab; label: string; icon: typeof MoonStar }[] = [
    { id: 'today', label: t.tabToday, icon: MoonStar },
    { id: 'calendar', label: t.tabCalendar, icon: CalendarDays },
    { id: 'prayer', label: t.tabPrayer, icon: Compass },
    { id: 'events', label: t.tabEvents, icon: Sparkles },
    { id: 'settings', label: t.tabSettings, icon: Settings2 },
  ];

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] backdrop-blur-xl"
      style={{
        backgroundColor: 'var(--nav-bg)',
        paddingBottom: 'max(0.5rem, var(--safe-bottom))',
      }}
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 gap-0.5 px-1.5 pt-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`group relative flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1.5 transition-colors duration-200 ${
                isActive
                  ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]'
              }`}
            >
              <Icon
                className={`h-5 w-5 transition-transform duration-200 ${
                  isActive ? 'scale-105 text-[var(--accent)]' : 'group-hover:scale-105'
                }`}
                strokeWidth={isActive ? 2.2 : 1.85}
              />
              <span
                className={`text-[10.5px] leading-tight font-semibold tracking-wide ${
                  language === 'ur' ? 'text-[11.5px] leading-snug' : ''
                }`}
              >
                {item.label}
              </span>
              {isActive ? (
                <span
                  className="absolute top-0 h-0.5 w-7 rounded-full"
                  style={{ backgroundColor: 'var(--accent-bright)' }}
                />
              ) : null}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
