import { DEFAULT_CITY_ID } from '../data/cities.ts';
import type { AppLanguage, NumeralSystem } from '../data/i18n.ts';
import { clampOffset } from './hijri.ts';
import type { AsrSchool, PrayerMethodId } from './prayer.ts';

export type ThemePreference = 'dark' | 'light' | 'system';

export interface CustomGpsLocation {
  lat: number;
  lng: number;
  timezoneOffsetHours: number;
  label: string;
}

export interface AppSettings {
  language: AppLanguage;
  theme: ThemePreference;
  moonOffset: number; // -2..+2
  numerals: NumeralSystem;
  weekStart: 0 | 1 | 6; // 0=Sun, 1=Mon, 6=Sat
  showWhiteDays: boolean;
  statusBarEnabled: boolean;
  // Prayer & Qibla
  cityId: string;
  customLocation: CustomGpsLocation | null;
  prayerMethod: PrayerMethodId;
  asrSchool: AsrSchool;
  // Reminders
  remindersEnabled: boolean;
  remindDayBefore: boolean;
  remindSameDay: boolean;
  remindJumuah: boolean;
  remindAyyamAlBeed: boolean;
}

const STORAGE_KEY = 'hilal_calendar_settings_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'ur',
  theme: 'dark',
  moonOffset: 0,
  numerals: 'latin',
  weekStart: 1,
  showWhiteDays: true,
  statusBarEnabled: true,
  cityId: DEFAULT_CITY_ID,
  customLocation: null,
  prayerMethod: 'karachi',
  asrSchool: 'hanafi',
  remindersEnabled: false,
  remindDayBefore: true,
  remindSameDay: true,
  remindJumuah: true,
  remindAyyamAlBeed: true,
};

function isValidMethod(val: unknown): val is PrayerMethodId {
  return val === 'karachi' || val === 'jafari' || val === 'mwl' || val === 'ummalqura';
}

function isValidCustomLocation(val: unknown): val is CustomGpsLocation {
  if (!val || typeof val !== 'object') return false;
  const c = val as Partial<CustomGpsLocation>;
  return (
    typeof c.lat === 'number' &&
    Number.isFinite(c.lat) &&
    c.lat >= -90 &&
    c.lat <= 90 &&
    typeof c.lng === 'number' &&
    Number.isFinite(c.lng) &&
    c.lng >= -180 &&
    c.lng <= 180 &&
    typeof c.timezoneOffsetHours === 'number' &&
    Number.isFinite(c.timezoneOffsetHours) &&
    typeof c.label === 'string'
  );
}

export function sanitizeSettings(input: Partial<AppSettings>): AppSettings {
  return {
    language: input.language === 'en' || input.language === 'ur' ? input.language : DEFAULT_SETTINGS.language,
    theme:
      input.theme === 'dark' || input.theme === 'light' || input.theme === 'system'
        ? input.theme
        : DEFAULT_SETTINGS.theme,
    moonOffset: clampOffset(typeof input.moonOffset === 'number' ? input.moonOffset : DEFAULT_SETTINGS.moonOffset),
    numerals:
      input.numerals === 'arabic' || input.numerals === 'latin' ? input.numerals : DEFAULT_SETTINGS.numerals,
    weekStart:
      input.weekStart === 0 || input.weekStart === 1 || input.weekStart === 6
        ? input.weekStart
        : DEFAULT_SETTINGS.weekStart,
    showWhiteDays: typeof input.showWhiteDays === 'boolean' ? input.showWhiteDays : DEFAULT_SETTINGS.showWhiteDays,
    statusBarEnabled:
      typeof input.statusBarEnabled === 'boolean'
        ? input.statusBarEnabled
        : DEFAULT_SETTINGS.statusBarEnabled,
    cityId: typeof input.cityId === 'string' && input.cityId.length > 0 ? input.cityId : DEFAULT_SETTINGS.cityId,
    customLocation: isValidCustomLocation(input.customLocation) ? input.customLocation : null,
    prayerMethod: isValidMethod(input.prayerMethod) ? input.prayerMethod : DEFAULT_SETTINGS.prayerMethod,
    asrSchool: input.asrSchool === 'hanafi' || input.asrSchool === 'standard' ? input.asrSchool : DEFAULT_SETTINGS.asrSchool,
    remindersEnabled:
      typeof input.remindersEnabled === 'boolean' ? input.remindersEnabled : DEFAULT_SETTINGS.remindersEnabled,
    remindDayBefore:
      typeof input.remindDayBefore === 'boolean' ? input.remindDayBefore : DEFAULT_SETTINGS.remindDayBefore,
    remindSameDay:
      typeof input.remindSameDay === 'boolean' ? input.remindSameDay : DEFAULT_SETTINGS.remindSameDay,
    remindJumuah:
      typeof input.remindJumuah === 'boolean' ? input.remindJumuah : DEFAULT_SETTINGS.remindJumuah,
    remindAyyamAlBeed:
      typeof input.remindAyyamAlBeed === 'boolean' ? input.remindAyyamAlBeed : DEFAULT_SETTINGS.remindAyyamAlBeed,
  };
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return sanitizeSettings(JSON.parse(raw) as Partial<AppSettings>);
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Storage quota or privacy mode; non-fatal
  }
}
