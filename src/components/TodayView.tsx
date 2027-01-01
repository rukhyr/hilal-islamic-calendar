import { ChevronLeft, ChevronRight, LayoutGrid, MoonStar, Sparkles } from 'lucide-react';
import { getEventsForHijriDate, getUpcomingEvents, type ResolvedIslamicEvent } from '../data/events.ts';
import {
  UI_STRINGS,
  formatDigits,
  formatSignedDays,
  getGregorianMonthName,
  getHijriMonthArabic,
  getHijriMonthBadge,
  getHijriMonthName,
  getWeekdayName,
  type AppLanguage,
  type NumeralSystem,
} from '../data/i18n.ts';
import {
  MAX_OFFSET,
  MIN_OFFSET,
  getHijriMonthLength,
  getMoonPhase,
  getWeekday,
  type GregorianDate,
  type HijriDate,
} from '../lib/hijri.ts';
import { MoonPhaseSvg } from './MoonPhaseSvg.tsx';

interface TodayViewProps {
  today: GregorianDate;
  hijriToday: HijriDate;
  moonOffset: number;
  language: AppLanguage;
  numerals: NumeralSystem;
  onChangeOffset: (offset: number) => void;
  onOpenDate: (g: GregorianDate, h: HijriDate) => void;
  onSeeAllEvents: () => void;
  onOpenWidgetSettings: () => void;
}

function formatCountdown(
  days: number,
  t: (typeof UI_STRINGS)[AppLanguage],
  numerals: NumeralSystem
): string {
  if (days === 0) return t.todayIsEvent;
  if (days === 1) return t.tomorrow;
  if (days === -1) return t.yesterday;
  if (days > 0) return t.inDays.replace('{n}', formatDigits(days, numerals));
  return t.daysAgo.replace('{n}', formatDigits(Math.abs(days), numerals));
}

export function TodayView({
  today,
  hijriToday,
  moonOffset,
  language,
  numerals,
  onChangeOffset,
  onOpenDate,
  onSeeAllEvents,
  onOpenWidgetSettings,
}: TodayViewProps) {
  const t = UI_STRINGS[language];
  const weekday = getWeekday(today);
  const isFriday = weekday === 5;
  const monthLength = getHijriMonthLength(hijriToday.year, hijriToday.month, moonOffset);
  const phase = getMoonPhase(hijriToday.day, monthLength);
  const todayEvents = getEventsForHijriDate(hijriToday);
  const upcomingEvents = getUpcomingEvents(hijriToday.year, moonOffset, today, 4);
  const nextEvent: ResolvedIslamicEvent | undefined = upcomingEvents[0];
  const otherUpcoming = upcomingEvents.slice(1, 4);
  const progressPct = Math.min(100, Math.round((hijriToday.day / monthLength) * 100));
  const remainingDays = Math.max(0, monthLength - hijriToday.day);

  const offsets = [MIN_OFFSET, -1, 0, 1, MAX_OFFSET];
  const Chevron = language === 'ur' ? ChevronLeft : ChevronRight;

  const moonHint =
    moonOffset === 0
      ? t.moonStandardHint
      : moonOffset < 0
        ? t.moonMinusHint.replace('{n}', formatDigits(Math.abs(moonOffset), numerals))
        : t.moonPlusHint.replace('{n}', formatDigits(moonOffset, numerals));

  return (
    <div className="animate-fade-rise space-y-4">
      {/* Main Hero Arch Card */}
      <section className="islamic-hero rounded-3xl p-5 text-[#F6F1E4]">
        <div className="islamic-lattice-overlay" />

        {/* Subtle arched gold hairline */}
        <div
          className="pointer-events-none absolute inset-x-6 top-0 h-20 rounded-b-full border-x border-b border-[#E5C268]/20"
          aria-hidden="true"
        />

        <div className="relative flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C268]/35 bg-white/10 px-3 py-1 text-xs font-semibold text-[#F5E1A4]">
            <MoonStar className="h-3.5 w-3.5" />
            <span>{isFriday ? t.jumuahBadge : t.todayBadge}</span>
          </span>

          <span className="font-arabic-display text-sm tracking-wide text-[#F2D98B]/90">
            بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
          </span>
        </div>

        {/* Center Hero Layout */}
        <div className="relative mt-5 flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-[#CBE0D6]">
              {getWeekdayName(weekday, language)}
            </p>

            <div className="mt-1 flex items-baseline gap-2.5">
              <span className="font-sans-num gold-text text-6xl font-extrabold leading-none tracking-tight sm:text-7xl">
                {formatDigits(hijriToday.day, numerals)}
              </span>
              <span className="font-arabic-display text-xl text-[#F4E1A6] sm:text-2xl">
                {getHijriMonthArabic(hijriToday.month)}
              </span>
            </div>

            <h1 className="mt-1.5 text-xl font-bold leading-snug text-white sm:text-[26px]">
              {getHijriMonthName(hijriToday.month, language)}{' '}
              <span className="font-sans-num whitespace-nowrap text-[#E9C96E]">
                {formatDigits(hijriToday.year, numerals)} {t.ahSuffix}
              </span>
            </h1>

            <p className="mt-2 text-sm text-[#D6E6DF]">
              {formatDigits(today.day, numerals)} {getGregorianMonthName(today.month, language)}{' '}
              {formatDigits(today.year, numerals)}
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-center">
            <MoonPhaseSvg phase={phase} size={108} className="drop-shadow-lg sm:h-[118px] sm:w-[118px]" />
            <span className="mt-1 max-w-[118px] text-center text-[11px] font-semibold leading-tight text-[#F0D68A]">
              {language === 'ur' ? phase.labelUr : phase.labelEn}
            </span>
          </div>
        </div>

        {/* Contextual pill row inside hero */}
        {phase.isAyyamAlBeed || todayEvents.length > 0 ? (
          <div className="relative mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3.5">
            {phase.isAyyamAlBeed ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5C268]/20 px-3 py-1 text-xs font-semibold text-[#F8E7AF] ring-1 ring-[#E5C268]/40">
                <Sparkles className="h-3.5 w-3.5" />
                {t.ayyamAlBeed}
              </span>
            ) : null}
            {todayEvents.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => onOpenDate(today, hijriToday)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/25"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#F2D98B]" />
                {language === 'ur' ? ev.titleUr : ev.titleEn}
              </button>
            ))}
          </div>
        ) : null}
      </section>

      {/* Quick Moon Sighting Adjuster */}
      <section className="islamic-card rounded-3xl p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[var(--text)]">{t.moonAdjustLabel}</h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">{moonHint}</p>
          </div>
          <span
            dir="ltr"
            className="shrink-0 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-bold text-[var(--accent)]"
          >
            {formatSignedDays(moonOffset, language, numerals)}
          </span>
        </div>

        <div
          dir="ltr"
          className="mt-3 grid grid-cols-5 gap-1.5 rounded-2xl bg-[var(--surface-subtle)] p-1"
          role="group"
          aria-label={t.moonAdjustLabel}
        >
          {offsets.map((val) => {
            const active = val === moonOffset;
            const label =
              val === 0
                ? formatDigits(0, numerals)
                : val > 0
                  ? `+${formatDigits(val, numerals)}`
                  : `−${formatDigits(Math.abs(val), numerals)}`;
            return (
              <button
                key={val}
                type="button"
                dir="ltr"
                aria-pressed={active}
                onClick={() => onChangeOffset(val)}
                className={`font-sans-num flex min-h-[44px] items-center justify-center rounded-xl text-sm font-bold transition-all ${
                  active
                    ? 'bg-[var(--primary-btn)] text-[var(--primary-fg)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Next Islamic Event Featured Card */}
      {nextEvent ? (
        <section>
          <button
            type="button"
            onClick={() => onOpenDate(nextEvent.gregorian, nextEvent.hijri)}
            className="islamic-card group flex w-full items-center gap-3.5 rounded-3xl p-4 text-start transition-transform active:scale-[0.99]"
          >
            <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/25">
              <span className="font-sans-num text-xl font-extrabold leading-none">
                {formatDigits(nextEvent.hijri.day, numerals)}
              </span>
              <span className="mt-0.5 max-w-[50px] truncate text-[10px] font-bold">
                {getHijriMonthBadge(nextEvent.hijri.month, language)}
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold tracking-wide text-[var(--accent)] uppercase">
                  {t.nextEvent}
                </span>
                <span className="rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--primary)]">
                  {formatCountdown(nextEvent.daysFromToday, t, numerals)}
                </span>
              </div>
              <p className="mt-0.5 truncate text-base font-bold text-[var(--text)]">
                {language === 'ur' ? nextEvent.titleUr : nextEvent.titleEn}
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                {formatDigits(nextEvent.gregorian.day, numerals)}{' '}
                {getGregorianMonthName(nextEvent.gregorian.month, language, true)}{' '}
                {formatDigits(nextEvent.gregorian.year, numerals)} •{' '}
                {getWeekdayName(getWeekday(nextEvent.gregorian), language)}
              </p>
            </div>

            <Chevron className="h-5 w-5 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5" />
          </button>
        </section>
      ) : null}

      {/* Lunar Month Progress Card */}
      <section className="islamic-card rounded-3xl p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-sm font-bold text-[var(--text)]">{t.monthProgress}</h2>
          <span className="font-sans-num text-xs font-semibold text-[var(--text-muted)]">
            {t.dayOf} {formatDigits(hijriToday.day, numerals)} {t.ofTotal}{' '}
            {formatDigits(monthLength, numerals)}
          </span>
        </div>

        <div className="relative mt-3 h-3 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${progressPct}%`,
              background: 'linear-gradient(90deg, var(--primary) 0%, var(--accent-bright) 100%)',
            }}
          />
          {/* Ayyam al-Beed zone marker (13-15) */}
          <div
            className="pointer-events-none absolute top-0 bottom-0 border-x border-[var(--accent)]/60 bg-[var(--accent)]/15"
            style={{
              insetInlineStart: `${(12 / monthLength) * 100}%`,
              width: `${(3 / monthLength) * 100}%`,
            }}
            title={t.ayyamAlBeed}
          />
        </div>

        <div className="mt-2.5 flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>
            {getHijriMonthName(hijriToday.month, language)} ({formatDigits(progressPct, numerals)}%)
          </span>
          <span>
            {remainingDays === 0
              ? language === 'ur'
                ? 'آخری دن'
                : 'Final day'
              : language === 'ur'
                ? `${formatDigits(remainingDays, numerals)} دن باقی`
                : `${formatDigits(remainingDays, numerals)} days left`}
          </span>
        </div>
      </section>

      {/* Quick shortcut to Home Screen Widget & Status Bar Date setup */}
      <section>
        <button
          type="button"
          onClick={onOpenWidgetSettings}
          className="islamic-card group flex w-full items-center gap-3.5 rounded-3xl p-4 text-start transition-transform active:scale-[0.99]"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
            <LayoutGrid className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold leading-snug text-[var(--text)]">
              {t.todayWidgetShortcut}
            </p>
            <p className="mt-0.5 text-xs leading-snug text-[var(--text-muted)]">
              {t.todayWidgetShortcutSub}
            </p>
          </div>
          <Chevron className="h-5 w-5 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5" />
        </button>
      </section>

      {/* Upcoming Observances Preview */}
      {otherUpcoming.length > 0 ? (
        <section className="islamic-card rounded-3xl p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[var(--text)]">{t.upcomingEvents}</h2>
            <button
              type="button"
              onClick={onSeeAllEvents}
              className="min-h-[36px] rounded-xl px-2.5 text-xs font-bold text-[var(--primary)] hover:bg-[var(--primary-soft)]"
            >
              {t.seeAll}
            </button>
          </div>

          <div className="divide-y divide-[var(--border)]">
            {otherUpcoming.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => onOpenDate(ev.gregorian, ev.hijri)}
                className="flex min-h-[56px] w-full items-center justify-between gap-3 py-2.5 text-start transition-colors first:pt-0 last:pb-0 hover:opacity-85"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--text)]">
                    {language === 'ur' ? ev.titleUr : ev.titleEn}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {formatDigits(ev.hijri.day, numerals)}{' '}
                    {getHijriMonthName(ev.hijri.month, language)} •{' '}
                    {formatDigits(ev.gregorian.day, numerals)}{' '}
                    {getGregorianMonthName(ev.gregorian.month, language, true)}{' '}
                    {formatDigits(ev.gregorian.year, numerals)}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[var(--surface-subtle)] px-2.5 py-1 text-[11px] font-bold text-[var(--text-muted)]">
                  {formatCountdown(ev.daysFromToday, t, numerals)}
                </span>
              </button>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
