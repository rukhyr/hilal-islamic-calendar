import { gregorianToIso, type GregorianDate, type HijriDate } from './hijri.ts';

export type PersonalNoteRecurrence = 'hijri-yearly' | 'gregorian-once';

export interface PersonalNote {
  id: string;
  title: string;
  body: string;
  recurrence: PersonalNoteRecurrence;
  hijriMonth?: number; // 1..12 (for hijri-yearly)
  hijriDay?: number; // 1..30 (for hijri-yearly)
  gregorianIso?: string; // YYYY-MM-DD (for gregorian-once)
  createdAt: string;
}

const NOTES_STORAGE_KEY = 'hilal_calendar_notes_v1';

export function loadNotes(): PersonalNote[] {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidNote);
  } catch {
    return [];
  }
}

export function saveNotes(notes: PersonalNote[]): void {
  try {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Non-fatal
  }
}

function isValidNote(item: unknown): item is PersonalNote {
  if (!item || typeof item !== 'object') return false;
  const n = item as Partial<PersonalNote>;
  if (typeof n.id !== 'string' || typeof n.title !== 'string') return false;
  if (n.recurrence === 'hijri-yearly') {
    return (
      typeof n.hijriMonth === 'number' &&
      n.hijriMonth >= 1 &&
      n.hijriMonth <= 12 &&
      typeof n.hijriDay === 'number' &&
      n.hijriDay >= 1 &&
      n.hijriDay <= 30
    );
  }
  if (n.recurrence === 'gregorian-once') {
    return typeof n.gregorianIso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(n.gregorianIso);
  }
  return false;
}

export function getNotesForDate(
  notes: PersonalNote[],
  g: GregorianDate,
  h: HijriDate
): PersonalNote[] {
  const iso = gregorianToIso(g);
  return notes.filter((n) => {
    if (n.recurrence === 'hijri-yearly') {
      return n.hijriMonth === h.month && n.hijriDay === h.day;
    }
    return n.gregorianIso === iso;
  });
}

export function createNote(params: {
  title: string;
  body: string;
  recurrence: PersonalNoteRecurrence;
  gregorian: GregorianDate;
  hijri: HijriDate;
}): PersonalNote {
  const id = `note_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  return {
    id,
    title: params.title.trim(),
    body: params.body.trim(),
    recurrence: params.recurrence,
    hijriMonth: params.recurrence === 'hijri-yearly' ? params.hijri.month : undefined,
    hijriDay: params.recurrence === 'hijri-yearly' ? params.hijri.day : undefined,
    gregorianIso: params.recurrence === 'gregorian-once' ? gregorianToIso(params.gregorian) : undefined,
    createdAt: new Date().toISOString(),
  };
}

export interface HilalBackupPayload {
  version: 1;
  exportedAt: string;
  settings: Record<string, unknown>;
  notes: PersonalNote[];
}

export function buildBackupJson(settings: Record<string, unknown>, notes: PersonalNote[]): string {
  const payload: HilalBackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings,
    notes,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseBackupJson(raw: string): {
  settings: Record<string, unknown> | null;
  notes: PersonalNote[];
} | null {
  try {
    const parsed = JSON.parse(raw) as Partial<HilalBackupPayload>;
    if (!parsed || typeof parsed !== 'object') return null;
    const notes = Array.isArray(parsed.notes) ? parsed.notes.filter(isValidNote) : [];
    const settings =
      parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : null;
    return { settings, notes };
  } catch {
    return null;
  }
}
