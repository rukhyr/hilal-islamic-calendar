import { useEffect, useState } from 'react';
import { Bell, LayoutGrid, Plus, Smartphone, Wifi } from 'lucide-react';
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
  getNativeWidgetStatus,
  isAndroidNative,
  requestPinHomeWidget,
  requestStatusBarPermission,
  type NativeWidgetStatus,
} from '../lib/hilalNative.ts';
import { getWeekday, type GregorianDate, type HijriDate } from '../lib/hijri.ts';

interface WidgetSettingsSectionProps {
  today: GregorianDate;
  hijriToday: HijriDate;
  language: AppLanguage;
  numerals: NumeralSystem;
  isDark: boolean;
  statusBarEnabled: boolean;
  onToggleStatusBar: (enabled: boolean) => void;
  onOpenDetails: () => void;
}

export function WidgetSettingsSection({
  today,
  hijriToday,
  language,
  numerals,
  isDark,
  statusBarEnabled,
  onToggleStatusBar,
  onOpenDetails,
}: WidgetSettingsSectionProps) {
  const t = UI_STRINGS[language];
  const [nativeStatus, setNativeStatus] = useState<NativeWidgetStatus | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [clockText, setClockText] = useState(() => formatNowTime());

  useEffect(() => {
    const id = window.setInterval(() => setClockText(formatNowTime()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let active = true;
    void getNativeWidgetStatus().then((status) => {
      if (active && status) setNativeStatus(status);
    });
    return () => {
      active = false;
    };
  }, [statusBarEnabled]);

  const weekday = getWeekdayName(getWeekday(today), language, true);
  const gregorianText = `${weekday}${language === 'ur' ? '، ' : ', '}${formatDigits(today.day, numerals)} ${getGregorianMonthName(today.month, language, true)} ${formatDigits(today.year, numerals)}`;
  const hijriFull = `${formatDigits(hijriToday.day, numerals)} ${getHijriMonthName(hijriToday.month, language)} ${formatDigits(hijriToday.year, numerals)} ${t.ahSuffix}`;

  const handleToggleStatusBar = async () => {
    setFeedback(null);
    if (statusBarEnabled) {
      onToggleStatusBar(false);
      return;
    }

    if (isAndroidNative()) {
      const res = await requestStatusBarPermission();
      if (res && !res.granted) {
        onToggleStatusBar(false);
        setFeedback(t.statusBarPermissionDenied);
        return;
      }
      if (res) setNativeStatus(res);
    }
    onToggleStatusBar(true);
  };

  const handleAddWidget = async () => {
    setFeedback(null);
    const res = await requestPinHomeWidget();
    if (res.supported && res.requested) {
      setFeedback(t.widgetAddedToast);
      return;
    }
    setFeedback(t.widgetManualHint);
  };

  return (
    <section className="islamic-card space-y-4 rounded-3xl p-4">
      <div className="flex items-start gap-2.5">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
          <LayoutGrid className="h-4.5 w-4.5" />
        </div>
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-[var(--text)]">{t.widgetSectionTitle}</h2>
          <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-muted)]">
            {t.widgetSectionDesc}
          </p>
        </div>
      </div>

      {/* Status Bar Mock Preview */}
      <div>
        <p className="mb-1.5 text-[11px] font-bold tracking-wide text-[var(--text-muted)]">
          {t.statusBarPreviewLabel}
        </p>
        <button
          type="button"
          onClick={onOpenDetails}
          className="w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[#06241B] text-start text-white transition hover:opacity-95"
        >
          <div dir="ltr" className="flex items-center justify-between px-3.5 py-2 text-[11px] font-semibold">
            <div className="flex items-center gap-2">
              <span className="font-sans-num">{clockText}</span>
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-[5px] border-[1.5px] border-white px-1 text-[10px] font-extrabold leading-none">
                {formatDigits(hijriToday.day, 'latin')}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-white/85">
              <Wifi className="h-3.5 w-3.5" />
              <span className="inline-block h-2.5 w-4.5 rounded-[3px] border border-white/80 p-[1px]">
                <span className="block h-full w-3/4 rounded-[1px] bg-white" />
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-[#0A3528] px-3.5 py-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-[#F5E1A4]">{hijriFull}</p>
              <p className="truncate text-[10.5px] text-[#CDE0D7]">{gregorianText}</p>
            </div>
            <Bell className="h-3.5 w-3.5 shrink-0 text-[#E5C268]" />
          </div>
        </button>
      </div>

      {/* Status Bar Toggle */}
      <button
        type="button"
        role="switch"
        aria-checked={statusBarEnabled}
        onClick={() => void handleToggleStatusBar()}
        className="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl bg-[var(--surface-subtle)] p-3 text-start"
      >
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[var(--text)]">{t.statusBarToggleLabel}</p>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">{t.statusBarToggleDesc}</p>
        </div>
        <span
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
            statusBarEnabled ? 'bg-[var(--primary-btn)]' : 'bg-[var(--border-strong)]'
          }`}
        >
          <span
            className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
              statusBarEnabled ? 'start-6' : 'start-1'
            }`}
          />
        </span>
      </button>

      {/* Home Screen Widget Live Preview */}
      <div>
        <p className="mb-1.5 text-[11px] font-bold tracking-wide text-[var(--text-muted)]">
          {t.widgetPreviewLabel}
        </p>
        <button
          type="button"
          onClick={onOpenDetails}
          className={`flex w-full items-center justify-between gap-3 rounded-3xl border px-4 py-3.5 text-start shadow-md transition-transform active:scale-[0.99] ${
            isDark
              ? 'border-[#E0BF6A]/40 bg-gradient-to-br from-[#0C4735] via-[#072D22] to-[#041B14] text-white'
              : 'border-[#065F46]/20 bg-gradient-to-br from-white to-[#F3ECE0] text-[#0D261D]'
          }`}
        >
          <div className="min-w-0 flex-1">
            <p
              dir="ltr"
              className="font-sans-num inline-block text-2xl font-extrabold leading-none tracking-tight"
            >
              {clockText}
            </p>
            <p
              className={`mt-1 truncate text-xs ${
                isDark ? 'text-[#CFE0D8]' : 'text-[#4B6158]'
              }`}
            >
              {gregorianText}
            </p>
            <p
              className={`mt-1.5 truncate text-sm font-bold ${
                isDark ? 'text-[#F2D98B]' : 'text-[#065F46]'
              }`}
            >
              {hijriFull}
            </p>
          </div>

          <div
            className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl border ${
              isDark
                ? 'border-[#E5C268]/45 bg-[#E5C268]/15 text-[#F8E7AF]'
                : 'border-[#065F46]/25 bg-[#065F46]/10 text-[#065F46]'
            }`}
          >
            <span className="font-sans-num text-2xl font-extrabold leading-none">
              {formatDigits(hijriToday.day, numerals)}
            </span>
            <span
              className={`font-arabic-display text-[11px] leading-tight ${
                isDark ? 'text-[#F2D98B]' : 'text-[#9A6E16]'
              }`}
            >
              {getHijriMonthArabic(hijriToday.month)}
            </span>
          </div>
        </button>
      </div>

      {/* Add Widget Button */}
      <button
        type="button"
        onClick={() => void handleAddWidget()}
        className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--primary-btn)] px-4 text-sm font-bold text-[var(--primary-fg)] transition hover:opacity-95"
      >
        <Plus className="h-4.5 w-4.5" />
        <span>{t.addWidgetBtn}</span>
      </button>

      <p className="text-center text-[11px] leading-relaxed text-[var(--text-muted)]">
        {t.widgetSizesHint}
      </p>

      {nativeStatus && nativeStatus.widgetCount > 0 ? (
        <p className="flex items-center justify-center gap-1.5 text-center text-xs font-semibold text-[var(--primary)]">
          <Smartphone className="h-3.5 w-3.5" />
          <span>
            {t.widgetCountActive.replace('{n}', formatDigits(nativeStatus.widgetCount, numerals))}
          </span>
        </p>
      ) : null}

      {feedback ? (
        <p className="rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text)]">
          {feedback}
        </p>
      ) : null}
    </section>
  );
}

function formatNowTime(): string {
  const now = new Date();
  let h = now.getHours();
  const m = String(now.getMinutes()).padStart(2, '0');
  const suffix = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${m} ${suffix}`;
}
