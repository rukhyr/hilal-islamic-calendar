import { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { resolveEventsForYear, type EventCategory, type ResolvedIslamicEvent } from '../data/events.ts';
import {
  UI_STRINGS,
  formatDigits,
  getGregorianMonthName,
  getHijriMonthBadge,
  getWeekdayName,
  type AppLanguage,
  type NumeralSystem,
} from '../data/i18n.ts';
import { getWeekday, type GregorianDate, type HijriDate } from '../lib/hijri.ts';

interface EventsViewProps {
  today: GregorianDate;
  currentHijriYear: number;
  moonOffset: number;
  language: AppLanguage;
  numerals: NumeralSystem;
  onJumpToDate: (g: GregorianDate, h: HijriDate) => void;
}

type FilterOption = 'all' | EventCategory;

export function EventsView({
  today,
  currentHijriYear,
  moonOffset,
  language,
  numerals,
  onJumpToDate,
}: EventsViewProps) {
  const t = UI_STRINGS[language];
  const [year, setYear] = useState(currentHijriYear);
  const [filter, setFilter] = useState<FilterOption>('all');

  const events = useMemo(
    () => resolveEventsForYear(year, moonOffset, today),
    [year, moonOffset, today]
  );

  const filtered = useMemo(() => {
    if (filter === 'all') return events;
    if (filter === 'ahlulbayt') return events.filter((e) => e.category === 'ahlulbayt' || e.isAhlulBayt);
    return events.filter((e) => e.category === filter);
  }, [events, filter]);

  const categories: { id: FilterOption; label: string }[] = [
    { id: 'all', label: t.filterAll },
    { id: 'ahlulbayt', label: t.filterAhlulBayt },
    { id: 'eid', label: t.filterEid },
    { id: 'ramadan', label: t.filterRamadan },
    { id: 'sacred', label: t.filterSacred },
    { id: 'fasting', label: t.filterFasting },
    { id: 'historic', label: t.filterHistoric },
  ];

  const PrevIcon = language === 'ur' ? ChevronRight : ChevronLeft;
  const NextIcon = language === 'ur' ? ChevronLeft : ChevronRight;

  const formatStatus = (ev: ResolvedIslamicEvent): string => {
    if (ev.daysFromToday === 0) return t.todayIsEvent;
    if (ev.daysFromToday === 1) return t.tomorrow;
    if (ev.daysFromToday === -1) return t.yesterday;
    if (ev.daysFromToday > 0) {
      return t.inDays.replace('{n}', formatDigits(ev.daysFromToday, numerals));
    }
    return t.daysAgo.replace('{n}', formatDigits(Math.abs(ev.daysFromToday), numerals));
  };

  return (
    <div className="animate-fade-rise space-y-4">
      {/* Year Selector Header */}
      <section className="islamic-card flex items-center justify-between gap-2 rounded-3xl p-3">
        <button
          type="button"
          onClick={() => setYear((y) => y - 1)}
          aria-label={language === 'ur' ? 'پچھلا ہجری سال' : 'Previous Hijri year'}
          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text)] hover:bg-[var(--primary-soft)]"
        >
          <PrevIcon className="h-5 w-5" />
        </button>

        <div className="text-center">
          <p className="text-[11px] font-bold tracking-wider text-[var(--accent)] uppercase">
            {t.yearLabel}
          </p>
          <h2 className="font-sans-num text-xl font-extrabold text-[var(--text)]">
            {formatDigits(year, numerals)} {t.ahSuffix}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setYear((y) => y + 1)}
          aria-label={language === 'ur' ? 'اگلا ہجری سال' : 'Next Hijri year'}
          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text)] hover:bg-[var(--primary-soft)]"
        >
          <NextIcon className="h-5 w-5" />
        </button>
      </section>

      {/* Category Filter Pills */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => {
          const active = filter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(cat.id)}
              className={`min-h-[40px] shrink-0 rounded-full border px-4 text-xs font-bold transition-colors ${
                active
                  ? 'border-[var(--primary-btn)] bg-[var(--primary-btn)] text-[var(--primary-fg)] shadow-sm'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Event Cards */}
      {filtered.length === 0 ? (
        <div className="islamic-card rounded-3xl p-8 text-center text-sm text-[var(--text-muted)]">
          {t.noEventsFound}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((ev) => {
            const isPast = ev.daysFromToday < 0;
            const isToday = ev.daysFromToday === 0;
            return (
              <article
                key={`${year}-${ev.id}`}
                className={`islamic-card rounded-3xl p-4 transition-opacity ${
                  isPast ? 'opacity-75' : ''
                } ${ev.isMajor ? 'ring-1 ring-[var(--accent)]/30' : ''}`}
              >
                <div className="flex items-start gap-3.5">
                  {/* Date badge */}
                  <div
                    className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl ${
                      isToday
                        ? 'bg-[var(--primary-btn)] text-[var(--primary-fg)]'
                        : ev.isMajor
                          ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'bg-[var(--surface-subtle)] text-[var(--text)]'
                    }`}
                  >
                    <span className="font-sans-num text-xl font-extrabold leading-none">
                      {formatDigits(ev.hijri.day, numerals)}
                    </span>
                    <span className="mt-0.5 max-w-[50px] truncate text-[10px] font-bold">
                      {getHijriMonthBadge(ev.hijri.month, language)}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-[var(--text)]">
                        {language === 'ur' ? ev.titleUr : ev.titleEn}
                      </h3>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          isToday
                            ? 'bg-[var(--primary-btn)] text-[var(--primary-fg)]'
                            : isPast
                              ? 'bg-[var(--surface-subtle)] text-[var(--text-muted)]'
                              : 'bg-[var(--primary-soft)] text-[var(--primary)]'
                        }`}
                      >
                        {ev.isMajor && !isPast ? <Sparkles className="h-3 w-3" /> : null}
                        {formatStatus(ev)}
                      </span>
                    </div>

                    <p className="font-arabic-display mt-0.5 text-xs text-[var(--accent)]">
                      {ev.titleAr}
                    </p>

                    {ev.kind === 'wiladat' || ev.kind === 'shahadat' ? (
                      <span
                        className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                          ev.kind === 'wiladat'
                            ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                            : 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        }`}
                      >
                        {ev.kind === 'wiladat' ? t.kindWiladat : t.kindShahadat}
                      </span>
                    ) : null}

                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                      {language === 'ur' ? ev.descriptionUr : ev.descriptionEn}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5">
                      <span className="text-xs font-semibold text-[var(--text)]">
                        {getWeekdayName(getWeekday(ev.gregorian), language)},{' '}
                        {formatDigits(ev.gregorian.day, numerals)}{' '}
                        {getGregorianMonthName(ev.gregorian.month, language)}{' '}
                        {formatDigits(ev.gregorian.year, numerals)}
                      </span>

                      <button
                        type="button"
                        onClick={() => onJumpToDate(ev.gregorian, ev.hijri)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[var(--surface-subtle)] px-3 text-xs font-bold text-[var(--primary)] transition hover:bg-[var(--primary-soft)]"
                      >
                        <CalendarDays className="h-3.5 w-3.5" />
                        <span>{t.tabCalendar}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
