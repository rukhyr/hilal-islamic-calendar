export interface GregorianDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
}

export interface HijriDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..30
}

export interface MoonPhaseInfo {
  id:
    | 'hilal'
    | 'waxing-crescent'
    | 'first-quarter'
    | 'waxing-gibbous'
    | 'full-moon'
    | 'waning-gibbous'
    | 'last-quarter'
    | 'waning-crescent'
    | 'dark-moon';
  labelEn: string;
  labelUr: string;
  labelAr: string;
  illumination: number; // 0..1
  ageProgress: number; // 0..1 across lunar month
  isAyyamAlBeed: boolean;
}

export interface CalendarCell {
  gregorian: GregorianDate;
  hijri: HijriDate;
  weekday: number; // 0=Sun..6=Sat
  isCurrentMonth: boolean;
  isToday: boolean;
  isFriday: boolean;
  isAyyamAlBeed: boolean;
  iso: string;
}

const DAY_MS = 86_400_000;

export const MIN_OFFSET = -2;
export const MAX_OFFSET = 2;

export function clampOffset(offset: number): number {
  if (!Number.isFinite(offset)) return 0;
  return Math.max(MIN_OFFSET, Math.min(MAX_OFFSET, Math.trunc(offset)));
}

export function gregorianToUtcMs(g: GregorianDate): number {
  return Date.UTC(g.year, g.month - 1, g.day, 12, 0, 0);
}

export function utcMsToGregorian(ms: number): GregorianDate {
  const d = new Date(ms);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
  };
}

export function getTodayGregorian(): GregorianDate {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

export function addGregorianDays(g: GregorianDate, days: number): GregorianDate {
  return utcMsToGregorian(gregorianToUtcMs(g) + days * DAY_MS);
}

export function diffGregorianDays(a: GregorianDate, b: GregorianDate): number {
  return Math.round((gregorianToUtcMs(a) - gregorianToUtcMs(b)) / DAY_MS);
}

export function getWeekday(g: GregorianDate): number {
  return new Date(gregorianToUtcMs(g)).getUTCDay(); // 0=Sun..6=Sat
}

export function isSameGregorian(a: GregorianDate, b: GregorianDate): boolean {
  return a.year === b.year && a.month === b.month && a.day === b.day;
}

export function isSameHijri(a: HijriDate, b: HijriDate): boolean {
  return a.year === b.year && a.month === b.month && a.day === b.day;
}

export function gregorianToIso(g: GregorianDate): string {
  const m = String(g.month).padStart(2, '0');
  const d = String(g.day).padStart(2, '0');
  return `${String(g.year).padStart(4, '0')}-${m}-${d}`;
}

export function isoToGregorian(iso: string): GregorianDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const candidate = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  if (
    candidate.getUTCFullYear() !== year ||
    candidate.getUTCMonth() + 1 !== month ||
    candidate.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

export function getGregorianMonthLength(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0, 12, 0, 0)).getUTCDate();
}

// ---------------------------------------------------------------------------
// Primary calendar backend: Intl Umm al-Qura with Tabular Islamic fallback
// ---------------------------------------------------------------------------

function createUmmAlQuraFormatter(): Intl.DateTimeFormat | null {
  try {
    const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });
    const resolved = fmt.resolvedOptions().calendar || '';
    if (!resolved.includes('islamic')) {
      return null;
    }
    // Sanity probe: 2027-01-01 must map to Hijri year 1448 (not Gregorian 2027)
    const parts = fmt.formatToParts(new Date(Date.UTC(2027, 0, 1, 12, 0, 0)));
    const y = Number(parts.find((p) => p.type === 'year')?.value);
    const m = Number(parts.find((p) => p.type === 'month')?.value);
    const d = Number(parts.find((p) => p.type === 'day')?.value);
    if (
      !Number.isInteger(y) ||
      y < 1440 ||
      y > 1455 ||
      !Number.isInteger(m) ||
      m < 1 ||
      m > 12 ||
      !Number.isInteger(d) ||
      d < 1 ||
      d > 30
    ) {
      return null;
    }
    return fmt;
  } catch {
    return null;
  }
}

const ummAlQuraFormatter = createUmmAlQuraFormatter();

export function getActiveCalendarMethod(): 'islamic-umalqura' | 'tabular-civil' {
  return ummAlQuraFormatter ? 'islamic-umalqura' : 'tabular-civil';
}

function gregorianToJd(g: GregorianDate): number {
  let y = g.year;
  let m = g.month;
  const d = g.day;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    d +
    b -
    1524
  );
}

function jdToGregorian(jd: number): GregorianDate {
  const z = jd;
  const alpha = Math.floor((z - 1867216.25) / 36524.25);
  const a = z + 1 + alpha - Math.floor(alpha / 4);
  const b = a + 1524;
  const c = Math.floor((b - 122.1) / 365.25);
  const d = Math.floor(365.25 * c);
  const e = Math.floor((b - d) / 30.6001);
  const day = b - d - Math.floor(30.6001 * e);
  const month = e < 14 ? e - 1 : e - 13;
  const year = month > 2 ? c - 4716 : c - 4715;
  return { year, month, day };
}

function tabularGregorianToHijri(g: GregorianDate): HijriDate {
  const jd = gregorianToJd(g);
  const l0 = jd - 1948440 + 10632;
  const n = Math.floor((l0 - 1) / 10631);
  let l = l0 - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const month = Math.floor((24 * l) / 709);
  const day = l - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { year, month, day };
}

function tabularHijriToJd(h: HijriDate): number {
  return (
    Math.floor((11 * h.year + 3) / 30) +
    354 * h.year +
    30 * h.month -
    Math.floor((h.month - 1) / 2) +
    h.day +
    1948440 -
    385
  );
}

function compareHijri(a: HijriDate, b: HijriDate): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

function rawGregorianToHijri(g: GregorianDate): HijriDate {
  if (ummAlQuraFormatter) {
    const parts = ummAlQuraFormatter.formatToParts(new Date(gregorianToUtcMs(g)));
    const year = Number(parts.find((p) => p.type === 'year')?.value);
    const month = Number(parts.find((p) => p.type === 'month')?.value);
    const day = Number(parts.find((p) => p.type === 'day')?.value);
    if (
      Number.isInteger(year) &&
      Number.isInteger(month) &&
      month >= 1 &&
      month <= 12 &&
      Number.isInteger(day) &&
      day >= 1 &&
      day <= 30
    ) {
      return { year, month, day };
    }
  }
  return tabularGregorianToHijri(g);
}

/**
 * Convert a Gregorian calendar date into Hijri with a moon-sighting offset (-2..+2 days).
 * Negative offset (e.g. -1) shifts the Islamic date 1 day earlier (e.g., Pakistan Ruet-e-Hilal
 * sighting the crescent a day after Umm al-Qura).
 */
export function gregorianToHijri(g: GregorianDate, offsetDays = 0): HijriDate {
  const safeOffset = clampOffset(offsetDays);
  return rawGregorianToHijri(addGregorianDays(g, safeOffset));
}

/**
 * Find the exact Gregorian date corresponding to a given Hijri date and moon-sighting offset.
 * Returns null only if the requested day does not exist in that Hijri month (e.g. day 30 in a 29-day month).
 */
export function hijriToGregorian(h: HijriDate, offsetDays = 0): GregorianDate | null {
  const safeOffset = clampOffset(offsetDays);
  if (h.month < 1 || h.month > 12 || h.day < 1 || h.day > 30) return null;

  let candidate = jdToGregorian(tabularHijriToJd(h));
  let current = rawGregorianToHijri(candidate);

  // Bounded binary-like directional walk (converges in 0-3 steps in practice)
  for (let i = 0; i < 65; i++) {
    const cmp = compareHijri(current, h);
    if (cmp === 0) {
      return addGregorianDays(candidate, -safeOffset);
    }
    if (current.year !== h.year || current.month !== h.month) {
      const approxDiff =
        (h.year - current.year) * 354 + (h.month - current.month) * 29.5 + (h.day - current.day);
      const step = approxDiff > 0 ? Math.max(1, Math.round(approxDiff)) : Math.min(-1, Math.round(approxDiff));
      candidate = addGregorianDays(candidate, step);
    } else {
      const diff = h.day - current.day;
      candidate = addGregorianDays(candidate, diff);
      const verify = rawGregorianToHijri(candidate);
      if (compareHijri(verify, h) === 0) {
        return addGregorianDays(candidate, -safeOffset);
      }
      // If stepping within the same month overshot into the next/prev month, day 30 does not exist
      return null;
    }
    current = rawGregorianToHijri(candidate);
  }
  return null;
}

export function getHijriMonthLength(year: number, month: number, offsetDays = 0): number {
  const day30 = hijriToGregorian({ year, month, day: 30 }, offsetDays);
  return day30 ? 30 : 29;
}

export function shiftHijriMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const total = year * 12 + (month - 1) + delta;
  const nextYear = Math.floor(total / 12);
  const nextMonth = ((total % 12) + 12) % 12 + 1;
  return { year: nextYear, month: nextMonth };
}

export function shiftGregorianMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const total = year * 12 + (month - 1) + delta;
  const nextYear = Math.floor(total / 12);
  const nextMonth = ((total % 12) + 12) % 12 + 1;
  return { year: nextYear, month: nextMonth };
}

export function getMoonPhase(hijriDay: number, monthLength = 30): MoonPhaseInfo {
  const clampedDay = Math.max(1, Math.min(monthLength, hijriDay));
  const ageProgress = (clampedDay - 0.5) / Math.max(29, monthLength);
  // Smooth cosine illumination curve peaking at day 14-15 (Badr)
  const illumination = Math.max(0, Math.min(1, 0.5 * (1 - Math.cos(2 * Math.PI * ageProgress))));
  const isAyyamAlBeed = clampedDay === 13 || clampedDay === 14 || clampedDay === 15;

  if (clampedDay <= 3) {
    return {
      id: 'hilal',
      labelEn: 'Hilal (New Crescent)',
      labelUr: 'ہلال (نیا چاند)',
      labelAr: 'هلال',
      illumination,
      ageProgress,
      isAyyamAlBeed,
    };
  }
  if (clampedDay <= 6) {
    return {
      id: 'waxing-crescent',
      labelEn: 'Waxing Crescent',
      labelUr: 'بڑھتا ہلال',
      labelAr: 'هلال متزايد',
      illumination,
      ageProgress,
      isAyyamAlBeed,
    };
  }
  if (clampedDay <= 9) {
    return {
      id: 'first-quarter',
      labelEn: 'First Quarter',
      labelUr: 'پہلی چوتھائی',
      labelAr: 'التربيع الأول',
      illumination,
      ageProgress,
      isAyyamAlBeed,
    };
  }
  if (clampedDay <= 12) {
    return {
      id: 'waxing-gibbous',
      labelEn: 'Waxing Gibbous',
      labelUr: 'نکھرتا چاند',
      labelAr: 'أحدب متزايد',
      illumination,
      ageProgress,
      isAyyamAlBeed,
    };
  }
  if (clampedDay <= 15) {
    return {
      id: 'full-moon',
      labelEn: 'Badr (Full Moon)',
      labelUr: 'بدر (چودھویں کا چاند)',
      labelAr: 'بدر',
      illumination: Math.max(0.92, illumination),
      ageProgress,
      isAyyamAlBeed,
    };
  }
  if (clampedDay <= 20) {
    return {
      id: 'waning-gibbous',
      labelEn: 'Waning Gibbous',
      labelUr: 'گھٹتا چاند',
      labelAr: 'أحدب متناقص',
      illumination,
      ageProgress,
      isAyyamAlBeed,
    };
  }
  if (clampedDay <= 23) {
    return {
      id: 'last-quarter',
      labelEn: 'Last Quarter',
      labelUr: 'آخری چوتھائی',
      labelAr: 'التربيع الأخير',
      illumination,
      ageProgress,
      isAyyamAlBeed,
    };
  }
  if (clampedDay <= 28) {
    return {
      id: 'waning-crescent',
      labelEn: 'Waning Crescent',
      labelUr: 'آخری ہلال',
      labelAr: 'هلال متناقص',
      illumination,
      ageProgress,
      isAyyamAlBeed,
    };
  }
  return {
    id: 'dark-moon',
    labelEn: 'End of Lunar Month',
    labelUr: 'اختتامِ ماہِ قمری',
    labelAr: 'محاق',
    illumination: Math.min(0.06, illumination),
    ageProgress,
    isAyyamAlBeed,
  };
}

export function buildGregorianMonthGrid(
  year: number,
  month: number,
  weekStart: 0 | 1 | 6,
  offsetDays: number,
  today: GregorianDate
): CalendarCell[] {
  const firstDay = { year, month, day: 1 };
  const firstWeekday = getWeekday(firstDay);
  const leading = (firstWeekday - weekStart + 7) % 7;
  const daysInMonth = getGregorianMonthLength(year, month);
  const totalSlots = Math.ceil((leading + daysInMonth) / 7) * 7;

  const cells: CalendarCell[] = [];
  for (let i = 0; i < totalSlots; i++) {
    const g = addGregorianDays(firstDay, i - leading);
    const h = gregorianToHijri(g, offsetDays);
    const wd = getWeekday(g);
    cells.push({
      gregorian: g,
      hijri: h,
      weekday: wd,
      isCurrentMonth: g.year === year && g.month === month,
      isToday: isSameGregorian(g, today),
      isFriday: wd === 5,
      isAyyamAlBeed: h.day === 13 || h.day === 14 || h.day === 15,
      iso: gregorianToIso(g),
    });
  }
  return cells;
}

export function buildHijriMonthGrid(
  hijriYear: number,
  hijriMonth: number,
  weekStart: 0 | 1 | 6,
  offsetDays: number,
  today: GregorianDate
): CalendarCell[] {
  const firstDayGregorian = hijriToGregorian({ year: hijriYear, month: hijriMonth, day: 1 }, offsetDays);
  if (!firstDayGregorian) return [];
  const firstWeekday = getWeekday(firstDayGregorian);
  const leading = (firstWeekday - weekStart + 7) % 7;
  const daysInMonth = getHijriMonthLength(hijriYear, hijriMonth, offsetDays);
  const totalSlots = Math.ceil((leading + daysInMonth) / 7) * 7;

  const cells: CalendarCell[] = [];
  for (let i = 0; i < totalSlots; i++) {
    const g = addGregorianDays(firstDayGregorian, i - leading);
    const h = gregorianToHijri(g, offsetDays);
    const wd = getWeekday(g);
    cells.push({
      gregorian: g,
      hijri: h,
      weekday: wd,
      isCurrentMonth: h.year === hijriYear && h.month === hijriMonth,
      isToday: isSameGregorian(g, today),
      isFriday: wd === 5,
      isAyyamAlBeed: h.day === 13 || h.day === 14 || h.day === 15,
      iso: gregorianToIso(g),
    });
  }
  return cells;
}

export function getGregorianSpanLabelForHijriMonth(
  hijriYear: number,
  hijriMonth: number,
  offsetDays: number
): { start: GregorianDate; end: GregorianDate } | null {
  const start = hijriToGregorian({ year: hijriYear, month: hijriMonth, day: 1 }, offsetDays);
  if (!start) return null;
  const len = getHijriMonthLength(hijriYear, hijriMonth, offsetDays);
  const end = addGregorianDays(start, len - 1);
  return { start, end };
}

export function getHijriSpanForGregorianMonth(
  year: number,
  month: number,
  offsetDays: number
): { start: HijriDate; end: HijriDate } {
  const start = gregorianToHijri({ year, month, day: 1 }, offsetDays);
  const len = getGregorianMonthLength(year, month);
  const end = gregorianToHijri({ year, month, day: len }, offsetDays);
  return { start, end };
}
