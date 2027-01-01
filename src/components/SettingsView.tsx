import { Globe, Monitor, Moon, MoonStar, RotateCcw, ShieldCheck, Sun } from 'lucide-react';
import {
  UI_STRINGS,
  formatDigits,
  formatSignedDays,
  type NumeralSystem,
} from '../data/i18n.ts';
import { MAX_OFFSET, MIN_OFFSET, getActiveCalendarMethod, type GregorianDate, type HijriDate } from '../lib/hijri.ts';
import type { AppSettings, ThemePreference } from '../lib/storage.ts';
import { WidgetSettingsSection } from './WidgetSettingsSection.tsx';

interface SettingsViewProps {
  today: GregorianDate;
  hijriToday: HijriDate;
  isDark: boolean;
  settings: AppSettings;
  onUpdate: (patch: Partial<AppSettings>) => void;
  onOpenTodayDetails: () => void;
}

export function SettingsView({
  today,
  hijriToday,
  isDark,
  settings,
  onUpdate,
  onOpenTodayDetails,
}: SettingsViewProps) {
  const t = UI_STRINGS[settings.language];
  const engine = getActiveCalendarMethod();
  const offsets = [MIN_OFFSET, -1, 0, 1, MAX_OFFSET];

  const themeOptions: { id: ThemePreference; label: string; icon: typeof Moon }[] = [
    { id: 'dark', label: t.themeDark, icon: Moon },
    { id: 'light', label: t.themeLight, icon: Sun },
    { id: 'system', label: t.themeSystem, icon: Monitor },
  ];

  const weekStartOptions: { value: 6 | 0 | 1; label: string }[] = [
    { value: 6, label: t.weekSat },
    { value: 0, label: t.weekSun },
    { value: 1, label: t.weekMon },
  ];

  const numeralOptions: { value: NumeralSystem; label: string }[] = [
    { value: 'latin', label: t.numeralsLatin },
    { value: 'arabic', label: t.numeralsArabic },
  ];

  return (
    <div className="animate-fade-rise space-y-4">
      {/* Home Screen Widget & Status Bar Islamic Date */}
      <WidgetSettingsSection
        today={today}
        hijriToday={hijriToday}
        language={settings.language}
        numerals={settings.numerals}
        isDark={isDark}
        statusBarEnabled={settings.statusBarEnabled}
        onToggleStatusBar={(statusBarEnabled) => onUpdate({ statusBarEnabled })}
        onOpenDetails={onOpenTodayDetails}
      />

      {/* Language */}
      <section className="islamic-card rounded-3xl p-4">
        <div className="flex items-center gap-2">
          <Globe className="h-4.5 w-4.5 text-[var(--accent)]" />
          <h2 className="text-sm font-bold text-[var(--text)]">{t.languageSection}</h2>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          {(
            [
              { code: 'ur', label: 'اردو (RTL)' },
              { code: 'en', label: 'English (LTR)' },
            ] as const
          ).map((item) => {
            const active = settings.language === item.code;
            return (
              <button
                key={item.code}
                type="button"
                aria-pressed={active}
                onClick={() => onUpdate({ language: item.code })}
                className={`min-h-[46px] rounded-2xl border text-sm font-bold transition-all ${
                  active
                    ? 'border-[var(--primary-btn)] bg-[var(--primary-btn)] text-[var(--primary-fg)]'
                    : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text)] hover:bg-[var(--primary-soft)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Theme */}
      <section className="islamic-card rounded-3xl p-4">
        <h2 className="text-sm font-bold text-[var(--text)]">{t.themeSection}</h2>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {themeOptions.map((item) => {
            const Icon = item.icon;
            const active = settings.theme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => onUpdate({ theme: item.id })}
                className={`flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-2xl border px-2 text-xs font-bold transition-all ${
                  active
                    ? 'border-[var(--primary-btn)] bg-[var(--primary-btn)] text-[var(--primary-fg)]'
                    : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text)] hover:bg-[var(--primary-soft)]'
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Moon Sighting Adjustment */}
      <section className="islamic-card rounded-3xl p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <MoonStar className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[var(--accent)]" />
            <div>
              <h2 className="text-sm font-bold text-[var(--text)]">{t.sightingSection}</h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">{t.moonAdjustHint}</p>
            </div>
          </div>
          {settings.moonOffset !== 0 ? (
            <button
              type="button"
              onClick={() => onUpdate({ moonOffset: 0 })}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl bg-[var(--surface-subtle)] px-2.5 text-[11px] font-bold text-[var(--primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.sightingReset}</span>
            </button>
          ) : null}
        </div>

        <div dir="ltr" className="mt-3 grid grid-cols-5 gap-1.5 rounded-2xl bg-[var(--surface-subtle)] p-1">
          {offsets.map((val) => {
            const active = settings.moonOffset === val;
            const label =
              val === 0
                ? formatDigits(0, settings.numerals)
                : val > 0
                  ? `+${formatDigits(val, settings.numerals)}`
                  : `−${formatDigits(Math.abs(val), settings.numerals)}`;
            return (
              <button
                key={val}
                type="button"
                dir="ltr"
                aria-pressed={active}
                onClick={() => onUpdate({ moonOffset: val })}
                className={`font-sans-num min-h-[44px] rounded-xl text-sm font-bold transition-all ${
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
        <p dir="ltr" className="mt-2 text-center text-xs font-semibold text-[var(--accent)]">
          {formatSignedDays(settings.moonOffset, settings.language, settings.numerals)}
        </p>
      </section>

      {/* Numerals & Week Start */}
      <section className="islamic-card space-y-4 rounded-3xl p-4">
        <div>
          <h2 className="text-sm font-bold text-[var(--text)]">{t.numeralsSection}</h2>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            {numeralOptions.map((item) => {
              const active = settings.numerals === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdate({ numerals: item.value })}
                  className={`min-h-[44px] rounded-2xl border text-xs font-bold transition-all sm:text-sm ${
                    active
                      ? 'border-[var(--primary-btn)] bg-[var(--primary-btn)] text-[var(--primary-fg)]'
                      : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-[var(--border)] pt-4">
          <h2 className="text-sm font-bold text-[var(--text)]">{t.weekStartSection}</h2>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {weekStartOptions.map((item) => {
              const active = settings.weekStart === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdate({ weekStart: item.value })}
                  className={`min-h-[44px] rounded-2xl border text-xs font-bold transition-all ${
                    active
                      ? 'border-[var(--primary-btn)] bg-[var(--primary-btn)] text-[var(--primary-fg)]'
                      : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Display Toggle */}
      <section className="islamic-card rounded-3xl p-4">
        <h2 className="text-sm font-bold text-[var(--text)]">{t.displaySection}</h2>
        <button
          type="button"
          role="switch"
          aria-checked={settings.showWhiteDays}
          onClick={() => onUpdate({ showWhiteDays: !settings.showWhiteDays })}
          className="mt-3 flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl bg-[var(--surface-subtle)] p-3 text-start"
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--text)]">{t.showWhiteDaysLabel}</p>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">{t.showWhiteDaysDesc}</p>
          </div>
          <span
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
              settings.showWhiteDays ? 'bg-[var(--primary-btn)]' : 'bg-[var(--border-strong)]'
            }`}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                settings.showWhiteDays ? 'start-6' : 'start-1'
              }`}
            />
          </span>
        </button>
      </section>

      {/* About */}
      <section className="islamic-card rounded-3xl p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[var(--text)]">{t.aboutTitle}</h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">{t.aboutDesc}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--primary-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--primary)]">
            <ShieldCheck className="h-3.5 w-3.5" />
            {t.offlineBadge}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs text-[var(--text-muted)]">
          <span>{t.engineLabel}</span>
          <span className="font-bold text-[var(--text)]">
            {engine === 'islamic-umalqura' ? t.engineUmmAlQura : t.engineTabular}
          </span>
        </div>
      </section>
    </div>
  );
}
