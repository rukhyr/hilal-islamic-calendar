import { useEffect, useMemo, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { BottomNav, type AppTab } from './components/BottomNav.tsx';
import { CalendarView, type CalendarMode } from './components/CalendarView.tsx';
import { DateDetailSheet } from './components/DateDetailSheet.tsx';
import { EventsView } from './components/EventsView.tsx';
import { PrayerView } from './components/PrayerView.tsx';
import { SettingsView } from './components/SettingsView.tsx';
import { TodayView } from './components/TodayView.tsx';
import { UI_STRINGS } from './data/i18n.ts';
import {
  getTodayGregorian,
  gregorianToHijri,
  gregorianToIso,
  type GregorianDate,
  type HijriDate,
} from './lib/hijri.ts';
import { consumeNativeLaunchDetails, syncNativeWidgetAndStatus } from './lib/hilalNative.ts';
import { hideNativeSplash, lightHaptic, syncNativeChrome } from './lib/native.ts';
import {
  createNote,
  loadNotes,
  saveNotes,
  type PersonalNote,
  type PersonalNoteRecurrence,
} from './lib/notes.ts';
import { loadSettings, saveSettings, type AppSettings } from './lib/storage.ts';

function resolveIsDark(pref: AppSettings['theme']): boolean {
  if (pref === 'dark') return true;
  if (pref === 'light') return false;
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return true;
}

export function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [notes, setNotes] = useState<PersonalNote[]>(() => loadNotes());
  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [calendarMode, setCalendarMode] = useState<CalendarMode>('hijri');
  const [today, setToday] = useState<GregorianDate>(() => getTodayGregorian());

  const hijriToday = useMemo(
    () => gregorianToHijri(today, settings.moonOffset),
    [today, settings.moonOffset]
  );

  const [activeHijriMonth, setActiveHijriMonth] = useState(() => ({
    year: hijriToday.year,
    month: hijriToday.month,
  }));
  const [activeGregorianMonth, setActiveGregorianMonth] = useState(() => ({
    year: today.year,
    month: today.month,
  }));
  const [selectedIso, setSelectedIso] = useState(() => gregorianToIso(today));
  const [detailDate, setDetailDate] = useState<{ gregorian: GregorianDate; hijri: HijriDate } | null>(
    null
  );

  const isDark = resolveIsDark(settings.theme);
  const t = UI_STRINGS[settings.language];
  const latestDateRef = useRef({ gregorian: today, hijri: hijriToday });
  latestDateRef.current = { gregorian: today, hijri: hijriToday };

  // Refresh "today" if app stays open across midnight
  useEffect(() => {
    const id = window.setInterval(() => {
      const fresh = getTodayGregorian();
      setToday((prev) =>
        prev.year === fresh.year && prev.month === fresh.month && prev.day === fresh.day
          ? prev
          : fresh
      );
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  // Persist settings & notes
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  // Apply language direction & theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.lang = settings.language;
    root.dir = settings.language === 'ur' ? 'rtl' : 'ltr';
    root.classList.toggle('dark', isDark);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#071612' : '#064E3B');
    }
    void syncNativeChrome(isDark);
  }, [settings.language, isDark]);

  // Listen to OS theme changes when preference is "system"
  useEffect(() => {
    if (settings.theme !== 'system' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      const dark = mq.matches;
      document.documentElement.classList.toggle('dark', dark);
      void syncNativeChrome(dark);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [settings.theme]);

  // Hide native splash screen once mounted
  useEffect(() => {
    void hideNativeSplash();
  }, []);

  // Sync Home Screen Widgets, Status Bar Date & Offline Reminders to native Android
  useEffect(() => {
    void syncNativeWidgetAndStatus({
      language: settings.language,
      moonOffset: settings.moonOffset,
      numerals: settings.numerals,
      theme: isDark ? 'dark' : 'light',
      statusBarEnabled: settings.statusBarEnabled,
      remindersEnabled: settings.remindersEnabled,
      remindDayBefore: settings.remindDayBefore,
      remindSameDay: settings.remindSameDay,
      remindJumuah: settings.remindJumuah,
      remindAyyamAlBeed: settings.remindAyyamAlBeed,
    });
  }, [
    settings.language,
    settings.moonOffset,
    settings.numerals,
    isDark,
    settings.statusBarEnabled,
    settings.remindersEnabled,
    settings.remindDayBefore,
    settings.remindSameDay,
    settings.remindJumuah,
    settings.remindAyyamAlBeed,
    today,
  ]);

  // Open Today's Date Details modal when launched from widget or status-bar notification
  useEffect(() => {
    let active = true;
    const openToday = () => {
      const latest = latestDateRef.current;
      setActiveTab('today');
      setSelectedIso(gregorianToIso(latest.gregorian));
      setDetailDate({ gregorian: latest.gregorian, hijri: latest.hijri });
    };

    void consumeNativeLaunchDetails().then((shouldOpen) => {
      if (active && shouldOpen) openToday();
    });

    const onOpenEvent = () => openToday();
    window.addEventListener('hilalOpenDetails', onOpenEvent);
    return () => {
      active = false;
      window.removeEventListener('hilalOpenDetails', onOpenEvent);
    };
  }, []);

  const updateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    void lightHaptic();
  };

  const handleOpenDate = (gregorian: GregorianDate, hijri: HijriDate) => {
    setSelectedIso(gregorianToIso(gregorian));
    setDetailDate({ gregorian, hijri });
    void lightHaptic();
  };

  const handleJumpToDate = (gregorian: GregorianDate, hijri: HijriDate) => {
    setActiveHijriMonth({ year: hijri.year, month: hijri.month });
    setActiveGregorianMonth({ year: gregorian.year, month: gregorian.month });
    setSelectedIso(gregorianToIso(gregorian));
    setActiveTab('calendar');
    setDetailDate({ gregorian, hijri });
    void lightHaptic();
  };

  const handleJumpToday = () => {
    setActiveHijriMonth({ year: hijriToday.year, month: hijriToday.month });
    setActiveGregorianMonth({ year: today.year, month: today.month });
    setSelectedIso(gregorianToIso(today));
    void lightHaptic();
  };

  const handleAddNote = (params: {
    title: string;
    body: string;
    recurrence: PersonalNoteRecurrence;
    gregorian: GregorianDate;
    hijri: HijriDate;
  }) => {
    const created = createNote(params);
    setNotes((prev) => [created, ...prev]);
    void lightHaptic();
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    void lightHaptic();
  };

  const handleRestoreBackup = (nextSettings: AppSettings | null, restoredNotes: PersonalNote[]) => {
    if (nextSettings) setSettings(nextSettings);
    setNotes(restoredNotes);
    void lightHaptic();
  };

  const pageTitle =
    activeTab === 'today'
      ? t.appName
      : activeTab === 'calendar'
        ? t.calendarTitle
        : activeTab === 'prayer'
          ? t.prayerTitle
          : activeTab === 'events'
            ? t.eventsTitle
            : t.settingsTitle;

  return (
    <div className="min-h-dvh pb-[calc(5.2rem+var(--safe-bottom))]">
      {/* Compact Top App Header */}
      <header
        className="sticky top-0 z-30 border-b border-[var(--border)] backdrop-blur-xl"
        style={{
          backgroundColor: 'var(--nav-bg)',
          paddingTop: 'var(--safe-top)',
        }}
      >
        <div className="mx-auto flex h-16 max-w-lg items-center justify-between gap-2 px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src="./favicon.svg"
              alt=""
              width="36"
              height="36"
              className="h-9 w-9 shrink-0 rounded-xl shadow-sm"
            />
            <div className="min-w-0">
              <p className="truncate text-base font-extrabold leading-tight text-[var(--text)]">
                {pageTitle}
              </p>
              <p className="truncate text-[11px] font-medium text-[var(--text-muted)]">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => updateSettings({ language: settings.language === 'ur' ? 'en' : 'ur' })}
              aria-label={settings.language === 'ur' ? 'Switch to English' : 'اردو میں تبدیل کریں'}
              className="flex min-h-[40px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-bold text-[var(--text)] transition-colors hover:bg-[var(--primary-soft)]"
            >
              {settings.language === 'ur' ? 'EN' : 'اردو'}
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ theme: isDark ? 'light' : 'dark' })}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--accent)] transition-colors hover:bg-[var(--primary-soft)]"
            >
              {isDark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-lg px-4 pt-4">
        {activeTab === 'today' ? (
          <TodayView
            today={today}
            hijriToday={hijriToday}
            moonOffset={settings.moonOffset}
            language={settings.language}
            numerals={settings.numerals}
            onChangeOffset={(moonOffset) => updateSettings({ moonOffset })}
            onOpenDate={handleOpenDate}
            onSeeAllEvents={() => {
              setActiveTab('events');
              void lightHaptic();
            }}
            onOpenWidgetSettings={() => {
              setActiveTab('settings');
              void lightHaptic();
            }}
          />
        ) : null}

        {activeTab === 'calendar' ? (
          <CalendarView
            today={today}
            hijriToday={hijriToday}
            moonOffset={settings.moonOffset}
            weekStart={settings.weekStart}
            showWhiteDays={settings.showWhiteDays}
            language={settings.language}
            numerals={settings.numerals}
            notes={notes}
            mode={calendarMode}
            activeHijriMonth={activeHijriMonth}
            activeGregorianMonth={activeGregorianMonth}
            selectedIso={selectedIso}
            onModeChange={setCalendarMode}
            onHijriMonthChange={setActiveHijriMonth}
            onGregorianMonthChange={setActiveGregorianMonth}
            onJumpToday={handleJumpToday}
            onSelectDate={handleOpenDate}
          />
        ) : null}

        {activeTab === 'prayer' ? (
          <PrayerView
            today={today}
            hijriToday={hijriToday}
            language={settings.language}
            numerals={settings.numerals}
            cityId={settings.cityId}
            customLocation={settings.customLocation}
            prayerMethod={settings.prayerMethod}
            asrSchool={settings.asrSchool}
            onChangeCity={(cityId) => updateSettings({ cityId })}
            onSetCustomLocation={(customLocation) => updateSettings({ customLocation })}
            onChangeMethod={(prayerMethod) => updateSettings({ prayerMethod })}
            onChangeAsr={(asrSchool) => updateSettings({ asrSchool })}
          />
        ) : null}

        {activeTab === 'events' ? (
          <EventsView
            today={today}
            currentHijriYear={hijriToday.year}
            moonOffset={settings.moonOffset}
            language={settings.language}
            numerals={settings.numerals}
            onJumpToDate={handleJumpToDate}
          />
        ) : null}

        {activeTab === 'settings' ? (
          <SettingsView
            today={today}
            hijriToday={hijriToday}
            isDark={isDark}
            settings={settings}
            notes={notes}
            onUpdate={updateSettings}
            onRestoreBackup={handleRestoreBackup}
            onOpenTodayDetails={() => handleOpenDate(today, hijriToday)}
          />
        ) : null}
      </main>

      <BottomNav
        activeTab={activeTab}
        onSelect={(tab) => {
          setActiveTab(tab);
          void lightHaptic();
        }}
        language={settings.language}
      />

      {detailDate ? (
        <DateDetailSheet
          gregorian={detailDate.gregorian}
          hijri={detailDate.hijri}
          moonOffset={settings.moonOffset}
          language={settings.language}
          numerals={settings.numerals}
          notes={notes}
          onAddNote={handleAddNote}
          onDeleteNote={handleDeleteNote}
          onClose={() => setDetailDate(null)}
        />
      ) : null}
    </div>
  );
}

export default App;
