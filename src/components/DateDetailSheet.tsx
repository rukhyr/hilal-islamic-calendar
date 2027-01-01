import { useEffect, useState } from 'react';
import { Check, Copy, MoonStar, Sparkles, X } from 'lucide-react';
import { getEventsForHijriDate } from '../data/events.ts';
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
  getHijriMonthLength,
  getMoonPhase,
  getWeekday,
  type GregorianDate,
  type HijriDate,
} from '../lib/hijri.ts';
import { MoonPhaseSvg } from './MoonPhaseSvg.tsx';

interface DateDetailSheetProps {
  gregorian: GregorianDate;
  hijri: HijriDate;
  moonOffset: number;
  language: AppLanguage;
  numerals: NumeralSystem;
  onClose: () => void;
}

export function DateDetailSheet({
  gregorian,
  hijri,
  moonOffset,
  language,
  numerals,
  onClose,
}: DateDetailSheetProps) {
  const t = UI_STRINGS[language];
  const [copied, setCopied] = useState(false);

  const weekday = getWeekday(gregorian);
  const monthLen = getHijriMonthLength(hijri.year, hijri.month, moonOffset);
  const phase = getMoonPhase(hijri.day, monthLen);
  const events = getEventsForHijriDate(hijri);

  const hijriFormatted = `${formatDigits(hijri.day, numerals)} ${getHijriMonthName(hijri.month, language)} ${formatDigits(hijri.year, numerals)} ${t.ahSuffix}`;
  const gregorianFormatted = `${formatDigits(gregorian.day, numerals)} ${getGregorianMonthName(gregorian.month, language)} ${formatDigits(gregorian.year, numerals)}`;
  const weekdayLabel = getWeekdayName(weekday, language);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleCopy = async () => {
    const text = `${weekdayLabel} — ${hijriFormatted} (${getHijriMonthArabic(hijri.month)}) | ${gregorianFormatted}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for older WebViews
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      } finally {
        document.body.removeChild(ta);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.dateDetails}
    >
      <div
        className="animate-fade-rise islamic-card-elevated relative w-full max-w-lg rounded-t-3xl px-5 pt-4 pb-6 sm:rounded-3xl"
        style={{ paddingBottom: 'max(1.5rem, var(--safe-bottom))' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--border-strong)] sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[var(--accent)] uppercase">
              {t.dateDetails}
            </p>
            <h2 className="mt-0.5 text-xl font-bold text-[var(--text)]">{weekdayLabel}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text)] transition-colors hover:bg-[var(--primary-soft)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Hero summary inside sheet */}
        <div className="islamic-hero mt-4 rounded-2xl p-4 text-[#F6F1E4]">
          <div className="islamic-lattice-overlay" />
          <div className="relative flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-arabic-display text-lg text-[#F2D98B]">
                {getHijriMonthArabic(hijri.month)}
              </p>
              <p className="mt-0.5 text-2xl font-extrabold leading-tight">
                {hijriFormatted}
              </p>
              <p className="mt-1.5 text-sm text-[#D8E5DF]">{gregorianFormatted}</p>
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#E5C268]/30 bg-white/10 px-2.5 py-0.5 text-xs font-medium text-[#F5E1A4]">
                <MoonStar className="h-3.5 w-3.5" />
                <span>{language === 'ur' ? phase.labelUr : phase.labelEn}</span>
              </p>
            </div>
            <MoonPhaseSvg phase={phase} size={86} className="shrink-0" />
          </div>
        </div>

        {/* Ayyam al-Beed badge */}
        {phase.isAyyamAlBeed ? (
          <div className="mt-3.5 rounded-2xl border border-[var(--accent)]/35 bg-[var(--accent-soft)] p-3.5">
            <p className="text-sm font-bold text-[var(--accent)]">{t.ayyamAlBeed}</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
              {t.ayyamAlBeedDesc}
            </p>
          </div>
        ) : null}

        {/* Events on this date */}
        <div className="mt-4 space-y-2.5">
          {events.length > 0 ? (
            events.map((ev) => (
              <div
                key={ev.id}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5"
              >
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[var(--text)]">
                      {language === 'ur' ? ev.titleUr : ev.titleEn}
                    </p>
                    <p className="font-arabic-display text-xs text-[var(--accent)]">{ev.titleAr}</p>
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
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="rounded-2xl border border-dashed border-[var(--border)] px-4 py-3 text-center text-xs text-[var(--text-muted)]">
              {t.noEventOnDay}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="mt-5 flex gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--primary-btn)] px-4 text-sm font-bold text-[var(--primary-fg)] transition-opacity hover:opacity-95"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? t.copied : t.shareDate}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] px-5 text-sm font-semibold text-[var(--text)]"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}
