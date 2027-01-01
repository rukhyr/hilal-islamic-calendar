import { useMemo, useState } from 'react';
import { CalendarSearch, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { getEventsForHijriDate } from '../data/events.ts';
import { getNotesForDate, type PersonalNote } from '../lib/notes.ts';
import {
  UI_STRINGS,
  formatDigits,
  getGregorianMonthName,
  getHijriMonthArabic,
  getHijriMonthName,
  getWeekdayName,
  type AppLanguage,
  type NumeralSystem,
} from '../data/i18n.ts';
import {
  buildGregorianMonthGrid,
  buildHijriMonthGrid,
  getGregorianSpanLabelForHijriMonth,
  getHijriSpanForGregorianMonth,
  gregorianToHijri,
  gregorianToIso,
  isoToGregorian,
  shiftGregorianMonth,
  shiftHijriMonth,
  type GregorianDate,
  type HijriDate,
} from '../lib/hijri.ts';

export type CalendarMode = 'hijri' | 'gregorian';

interface CalendarViewProps {
  today: GregorianDate;
  hijriToday: HijriDate;
  moonOffset: number;
  weekStart: 0 | 1 | 6;
  showWhiteDays: boolean;
  language: AppLanguage;
  numerals: NumeralSystem;
  notes: PersonalNote[];
  mode: CalendarMode;
  activeHijriMonth: { year: number; month: number };
  activeGregorianMonth: { year: number; month: number };
  selectedIso: string;
  onModeChange: (mode: CalendarMode) => void;
  onHijriMonthChange: (val: { year: number; month: number }) => void;
  onGregorianMonthChange: (val: { year: number; month: number }) => void;
  onJumpToday: () => void;
  onSelectDate: (g: GregorianDate, h: HijriDate) => void;
}

export function CalendarView({
  today,
  hijriToday,
  moonOffset,
  weekStart,
  showWhiteDays,
  language,
  numerals,
  notes,
  mode,
  activeHijriMonth,
  activeGregorianMonth,
  selectedIso,
  onModeChange,
  onHijriMonthChange,
  onGregorianMonthChange,
  onJumpToday,
  onSelectDate,
}: CalendarViewProps) {
  const t = UI_STRINGS[language];
  const [lookupIso, setLookupIso] = useState(gregorianToIso(today));

  const weekdayOrder = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => (weekStart + i) % 7);
  }, [weekStart]);

  const cells = useMemo(() => {
    if (mode === 'hijri') {
      return buildHijriMonthGrid(
        activeHijriMonth.year,
        activeHijriMonth.month,
        weekStart,
        moonOffset,
        today
      );
    }
    return buildGregorianMonthGrid(
      activeGregorianMonth.year,
      activeGregorianMonth.month,
      weekStart,
      moonOffset,
      today
    );
  }, [mode, activeHijriMonth, activeGregorianMonth, weekStart, moonOffset, today]);

  const headerInfo = useMemo(() => {
    if (mode === 'hijri') {
      const span = getGregorianSpanLabelForHijriMonth(
        activeHijriMonth.year,
        activeHijriMonth.month,
        moonOffset
      );
      let sub = '';
      if (span) {
        const sMonth = getGregorianMonthName(span.start.month, language, true);
        const eMonth = getGregorianMonthName(span.end.month, language, true);
        if (span.start.year === span.end.year) {
          sub =
            span.start.month === span.end.month
              ? `${sMonth} ${formatDigits(span.start.year, numerals)}`
              : `${sMonth} – ${eMonth} ${formatDigits(span.end.year, numerals)}`;
        } else {
          sub = `${sMonth} ${formatDigits(span.start.year, numerals)} – ${eMonth} ${formatDigits(span.end.year, numerals)}`;
        }
      }
      return {
        title: `${getHijriMonthName(activeHijriMonth.month, language)} ${formatDigits(activeHijriMonth.year, numerals)} ${t.ahSuffix}`,
        arabic: getHijriMonthArabic(activeHijriMonth.month),
        subtitle: sub,
      };
    }

    const span = getHijriSpanForGregorianMonth(
      activeGregorianMonth.year,
      activeGregorianMonth.month,
      moonOffset
    );
    const sName = getHijriMonthName(span.start.month, language);
    const eName = getHijriMonthName(span.end.month, language);
    const sub =
      span.start.year === span.end.year
        ? span.start.month === span.end.month
          ? `${sName} ${formatDigits(span.start.year, numerals)} ${t.ahSuffix}`
          : `${sName} – ${eName} ${formatDigits(span.end.year, numerals)} ${t.ahSuffix}`
        : `${sName} ${formatDigits(span.start.year, numerals)} – ${eName} ${formatDigits(span.end.year, numerals)} ${t.ahSuffix}`;

    return {
      title: `${getGregorianMonthName(activeGregorianMonth.month, language)} ${formatDigits(activeGregorianMonth.year, numerals)}`,
      arabic: '',
      subtitle: sub,
    };
  }, [mode, activeHijriMonth, activeGregorianMonth, moonOffset, language, numerals, t.ahSuffix]);

  const isViewingTodayMonth =
    mode === 'hijri'
      ? activeHijriMonth.year === hijriToday.year && activeHijriMonth.month === hijriToday.month
      : activeGregorianMonth.year === today.year && activeGregorianMonth.month === today.month;

  const handleStep = (delta: number) => {
    if (mode === 'hijri') {
      onHijriMonthChange(shiftHijriMonth(activeHijriMonth.year, activeHijriMonth.month, delta));
    } else {
      onGregorianMonthChange(
        shiftGregorianMonth(activeGregorianMonth.year, activeGregorianMonth.month, delta)
      );
    }
  };

  const PrevIcon = language === 'ur' ? ChevronRight : ChevronLeft;
  const NextIcon = language === 'ur' ? ChevronLeft : ChevronRight;

  const lookupResult = useMemo(() => {
    const parsed = isoToGregorian(lookupIso);
    if (!parsed) return null;
    return {
      gregorian: parsed,
      hijri: gregorianToHijri(parsed, moonOffset),
    };
  }, [lookupIso, moonOffset]);

  return (
    <div className="animate-fade-rise space-y-4">
      {/* Mode switch + Today button */}
      <div className="flex items-center justify-between gap-2">
        <div
          className="inline-flex rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1"
          role="group"
          aria-label={t.calendarTitle}
        >
          {(['hijri', 'gregorian'] as const).map((item) => {
            const active = mode === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => onModeChange(item)}
                className={`min-h-[40px] rounded-xl px-4 text-sm font-bold transition-all ${
                  active
                    ? 'bg-[var(--primary-btn)] text-[var(--primary-fg)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {item === 'hijri' ? t.modeHijri : t.modeGregorian}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onJumpToday}
          className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border px-3.5 text-sm font-bold transition-colors ${
            isViewingTodayMonth
              ? 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-muted)]'
              : 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)] hover:opacity-90'
          }`}
        >
          <RotateCcw className="h-4 w-4" />
          <span>{t.jumpToday}</span>
        </button>
      </div>

      {/* Calendar Card */}
      <section className="islamic-card rounded-3xl p-3.5 sm:p-4">
        {/* Month Header */}
        <div className="flex items-center justify-between gap-2 pb-3">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label={language === 'ur' ? 'پچھلا مہینہ' : 'Previous month'}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text)] transition-colors hover:bg-[var(--primary-soft)]"
          >
            <PrevIcon className="h-5 w-5" />
          </button>

          <div className="min-w-0 text-center">
            {headerInfo.arabic ? (
              <p className="font-arabic-display text-sm leading-none text-[var(--accent)]">
                {headerInfo.arabic}
              </p>
            ) : null}
            <h2 className="mt-0.5 truncate text-lg font-extrabold text-[var(--text)] sm:text-xl">
              {headerInfo.title}
            </h2>
            <p className="truncate text-xs font-medium text-[var(--text-muted)]">
              {headerInfo.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label={language === 'ur' ? 'اگلا مہینہ' : 'Next month'}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text)] transition-colors hover:bg-[var(--primary-soft)]"
          >
            <NextIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-1 border-y border-[var(--border)] py-2">
          {weekdayOrder.map((wd) => (
            <div
              key={wd}
              className={`text-center text-[10.5px] font-bold leading-tight ${
                wd === 5 ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
              }`}
            >
              {getWeekdayName(wd, language, true)}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="mt-2 grid grid-cols-7 gap-1">
          {cells.map((cell) => {
            const events = getEventsForHijriDate(cell.hijri);
            const hasEvent = events.length > 0;
            const hasNote = getNotesForDate(notes, cell.gregorian, cell.hijri).length > 0;
            const isSelected = cell.iso === selectedIso;
            const primaryNum = mode === 'hijri' ? cell.hijri.day : cell.gregorian.day;
            const secondaryNum = mode === 'hijri' ? cell.gregorian.day : cell.hijri.day;
            const whiteDay = showWhiteDays && cell.isAyyamAlBeed && cell.isCurrentMonth;

            return (
              <button
                key={cell.iso}
                type="button"
                onClick={() => onSelectDate(cell.gregorian, cell.hijri)}
                aria-label={`${formatDigits(cell.hijri.day, 'latin')} ${getHijriMonthName(cell.hijri.month, 'en')} ${cell.hijri.year} AH / ${cell.iso}`}
                className={`relative flex min-h-[54px] flex-col items-center justify-between rounded-2xl p-1.5 transition-all sm:min-h-[60px] ${
                  cell.isToday
                    ? 'bg-[var(--primary-btn)] text-[var(--primary-fg)] shadow-md'
                    : isSelected
                      ? 'bg-[var(--accent-soft)] text-[var(--text)] ring-2 ring-[var(--accent)]'
                      : whiteDay
                        ? 'bg-[var(--surface-elevated)] text-[var(--text)] ring-1 ring-[var(--accent)]/45 hover:bg-[var(--accent-soft)]'
                        : cell.isCurrentMonth
                          ? 'bg-[var(--surface-elevated)]/60 text-[var(--text)] hover:bg-[var(--primary-soft)]'
                          : 'text-[var(--text-muted)] opacity-40 hover:opacity-75'
                }`}
              >
                <span
                  className={`font-sans-num text-[10px] leading-none font-medium self-end ${
                    cell.isToday ? 'text-[var(--primary-fg)]/80' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {formatDigits(secondaryNum, numerals)}
                </span>

                <span
                  className={`font-sans-num text-base font-extrabold leading-none ${
                    !cell.isToday && cell.isFriday && cell.isCurrentMonth
                      ? 'text-[var(--accent)]'
                      : ''
                  }`}
                >
                  {formatDigits(primaryNum, numerals)}
                </span>

                <div className="flex h-2 items-center justify-center gap-0.5">
                  {hasEvent ? (
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor: cell.isToday ? '#F5DC93' : 'var(--accent-bright)',
                      }}
                    />
                  ) : null}
                  {hasNote ? (
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor: cell.isToday ? '#FFFFFF' : 'var(--primary)',
                      }}
                    />
                  ) : null}
                  {whiteDay && !hasEvent && !hasNote ? (
                    <span
                      className="h-1.5 w-1.5 rounded-full border"
                      style={{
                        borderColor: cell.isToday ? '#F5DC93' : 'var(--accent)',
                      }}
                    />
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 border-t border-[var(--border)] pt-3 text-xs text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--accent-bright)]" />
            {t.legendEvent}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--primary)]" />
            {t.legendNote}
          </span>
          {showWhiteDays ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border border-[var(--accent)]" />
              {t.legendWhiteDays}
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent)]">
            {t.legendFriday}
          </span>
        </div>
      </section>

      {/* Quick Gregorian → Hijri Date Converter / Lookup */}
      <section className="islamic-card rounded-3xl p-4">
        <div className="flex items-center gap-2">
          <CalendarSearch className="h-4.5 w-4.5 text-[var(--accent)]" />
          <h3 className="text-sm font-bold text-[var(--text)]">{t.quickLookup}</h3>
        </div>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="sr-only" htmlFor="gregorian-lookup">
            {t.lookupPlaceholder}
          </label>
          <input
            id="gregorian-lookup"
            type="date"
            value={lookupIso}
            onChange={(e) => setLookupIso(e.target.value)}
            className="font-sans-num min-h-[46px] flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 text-sm font-semibold text-[var(--text)]"
          />

          {lookupResult ? (
            <button
              type="button"
              onClick={() => onSelectDate(lookupResult.gregorian, lookupResult.hijri)}
              className="flex min-h-[46px] items-center justify-center rounded-2xl bg-[var(--primary-soft)] px-4 text-sm font-bold text-[var(--primary)] transition hover:opacity-90"
            >
              {formatDigits(lookupResult.hijri.day, numerals)}{' '}
              {getHijriMonthName(lookupResult.hijri.month, language)}{' '}
              {formatDigits(lookupResult.hijri.year, numerals)} {t.ahSuffix}
            </button>
          ) : null}
        </div>
      </section>
    </div>
  );
}
