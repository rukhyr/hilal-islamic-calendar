import type { AppLanguage, NumeralSystem } from '../data/i18n.ts';
import { clampOffset } from './hijri.ts';

export type ThemePreference = 'dark' | 'light' | 'system';

export interface AppSettings {
  language: AppLanguage;
  theme: ThemePreference;
  moonOffset: number; // -2..+2
  numerals: NumeralSystem;
  weekStart: 0 | 1 | 6; // 0=Sun, 1=Mon, 6=Sat
  showWhiteDays: boolean;
  statusBarEnabled: boolean;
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
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      language: parsed.language === 'en' || parsed.language === 'ur' ? parsed.language : DEFAULT_SETTINGS.language,
      theme:
        parsed.theme === 'dark' || parsed.theme === 'light' || parsed.theme === 'system'
          ? parsed.theme
          : DEFAULT_SETTINGS.theme,
      moonOffset: clampOffset(typeof parsed.moonOffset === 'number' ? parsed.moonOffset : DEFAULT_SETTINGS.moonOffset),
      numerals:
        parsed.numerals === 'arabic' || parsed.numerals === 'latin' ? parsed.numerals : DEFAULT_SETTINGS.numerals,
      weekStart:
        parsed.weekStart === 0 || parsed.weekStart === 1 || parsed.weekStart === 6
          ? parsed.weekStart
          : DEFAULT_SETTINGS.weekStart,
      showWhiteDays: typeof parsed.showWhiteDays === 'boolean' ? parsed.showWhiteDays : DEFAULT_SETTINGS.showWhiteDays,
      statusBarEnabled:
        typeof parsed.statusBarEnabled === 'boolean'
          ? parsed.statusBarEnabled
          : DEFAULT_SETTINGS.statusBarEnabled,
    };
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
