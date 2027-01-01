import type { GregorianDate } from './hijri.ts';

export type PrayerMethodId = 'karachi' | 'jafari' | 'mwl' | 'ummalqura';
export type AsrSchool = 'hanafi' | 'standard';

export interface PrayerLocation {
  labelEn: string;
  labelUr: string;
  lat: number;
  lng: number;
  timezoneOffsetHours: number;
  isGps?: boolean;
  cityId?: string;
}

export interface PrayerTimesResult {
  fajr: number; // minutes from local midnight (0..1440)
  sunrise: number;
  dhuhr: number;
  asr: number;
  sunset: number;
  maghrib: number;
  isha: number;
  midnight: number;
}

export interface PrayerMethodDef {
  id: PrayerMethodId;
  nameEn: string;
  nameUr: string;
  fajrAngle: number;
  ishaAngle?: number;
  ishaMinutesAfterMaghrib?: number;
  maghribAngle?: number; // e.g., Jafari 4°
}

export const PRAYER_METHODS: Record<PrayerMethodId, PrayerMethodDef> = {
  karachi: {
    id: 'karachi',
    nameEn: 'Karachi (UIS)',
    nameUr: 'کراچی (جامعہ علوم اسلامیہ)',
    fajrAngle: 18,
    ishaAngle: 18,
  },
  jafari: {
    id: 'jafari',
    nameEn: 'Jafari (Leva / Qom)',
    nameUr: 'جعفریہ (فقہ جعفری)',
    fajrAngle: 16,
    maghribAngle: 4,
    ishaAngle: 14,
  },
  mwl: {
    id: 'mwl',
    nameEn: 'Muslim World League',
    nameUr: 'رابطہ عالم اسلامی',
    fajrAngle: 18,
    ishaAngle: 17,
  },
  ummalqura: {
    id: 'ummalqura',
    nameEn: 'Umm al-Qura (Makkah)',
    nameUr: 'ام القریٰ (مکہ مکرمہ)',
    fajrAngle: 18.5,
    ishaMinutesAfterMaghrib: 90,
  },
};

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function dsin(d: number): number {
  return Math.sin(d * DEG2RAD);
}
function dcos(d: number): number {
  return Math.cos(d * DEG2RAD);
}
function dtan(d: number): number {
  return Math.tan(d * DEG2RAD);
}
function darcsin(x: number): number {
  return Math.asin(Math.max(-1, Math.min(1, x))) * RAD2DEG;
}
function darccos(x: number): number {
  return Math.acos(Math.max(-1, Math.min(1, x))) * RAD2DEG;
}
function darccot(x: number): number {
  return Math.atan(1 / x) * RAD2DEG;
}
function darctan2(y: number, x: number): number {
  return Math.atan2(y, x) * RAD2DEG;
}
function fixAngle(a: number): number {
  return ((a % 360) + 360) % 360;
}
function fixHour(h: number): number {
  return ((h % 24) + 24) % 24;
}

function julianDate(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
}

function sunPosition(jd: number): { decl: number; eqt: number } {
  const d = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * d);
  const q = fixAngle(280.459 + 0.98564736 * d);
  const l = fixAngle(q + 1.915 * dsin(g) + 0.020 * dsin(2 * g));
  const e = 23.439 - 0.00000036 * d;

  const ra = fixHour(darctan2(dcos(e) * dsin(l), dcos(l)) / 15);
  const eqt = q / 15 - ra;
  const decl = darcsin(dsin(e) * dsin(l));
  return { decl, eqt };
}

function midDay(jd: number): number {
  const { eqt } = sunPosition(jd);
  return fixHour(12 - eqt);
}

function sunAngleTime(jd: number, lat: number, angle: number, ccw: boolean): number {
  const { decl } = sunPosition(jd);
  const noon = midDay(jd);
  const num = -dsin(angle) - dsin(decl) * dsin(lat);
  const den = dcos(decl) * dcos(lat);
  const cosT = Math.max(-1, Math.min(1, num / den));
  const t = darccos(cosT) / 15;
  return noon + (ccw ? -t : t);
}

function asrTime(jd: number, lat: number, factor: number): number {
  const { decl } = sunPosition(jd);
  const angle = -darccot(factor + dtan(Math.abs(lat - decl)));
  return sunAngleTime(jd, lat, angle, false);
}

function toMinutes(hours: number): number {
  return Math.round(fixHour(hours) * 60) % 1440;
}

/**
 * Pure offline astronomical prayer times calculation (PrayTimes.org / Meeus algorithm).
 * Returns integer minutes past local midnight (0..1439).
 */
export function calculatePrayerTimes(
  date: GregorianDate,
  lat: number,
  lng: number,
  timezoneOffsetHours: number,
  methodId: PrayerMethodId,
  asrSchool: AsrSchool
): PrayerTimesResult {
  const method = PRAYER_METHODS[methodId];
  const jd0 = julianDate(date.year, date.month, date.day) - lng / (15 * 24);
  const tzShift = timezoneOffsetHours - lng / 15;

  const fajrH = sunAngleTime(jd0 + 5 / 24, lat, method.fajrAngle, true) + tzShift;
  const sunriseH = sunAngleTime(jd0 + 6 / 24, lat, 0.833, true) + tzShift;
  const dhuhrH = midDay(jd0 + 12 / 24) + tzShift + 2 / 60; // slight safety precaution after zenith
  const asrFactor = asrSchool === 'hanafi' ? 2 : 1;
  const asrH = asrTime(jd0 + 13 / 24, lat, asrFactor) + tzShift;
  const sunsetH = sunAngleTime(jd0 + 18 / 24, lat, 0.833, false) + tzShift;

  const maghribH =
    method.maghribAngle !== undefined
      ? sunAngleTime(jd0 + 18.5 / 24, lat, method.maghribAngle, false) + tzShift
      : sunsetH + 1 / 60;

  const ishaH =
    method.ishaMinutesAfterMaghrib !== undefined
      ? maghribH + method.ishaMinutesAfterMaghrib / 60
      : sunAngleTime(jd0 + 19.5 / 24, lat, method.ishaAngle ?? 18, false) + tzShift;

  // Islamic Midnight: midpoint between sunset and next Fajr
  const nightLength = fixHour(fajrH - sunsetH);
  const midnightH = sunsetH + nightLength / 2;

  return {
    fajr: toMinutes(fajrH),
    sunrise: toMinutes(sunriseH),
    dhuhr: toMinutes(dhuhrH),
    asr: toMinutes(asrH),
    sunset: toMinutes(sunsetH),
    maghrib: toMinutes(maghribH),
    isha: toMinutes(ishaH),
    midnight: toMinutes(midnightH),
  };
}

export function formatMinutesTo12h(totalMinutes: number): string {
  const m = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60);
  const mins = m % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 || 12;
  return `${h12}:${String(mins).padStart(2, '0')} ${suffix}`;
}

export function getNextPrayer(
  times: PrayerTimesResult,
  nowMinutes: number
): { id: 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'; targetMinutes: number; minutesUntil: number } {
  const list: { id: 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'; m: number }[] = [
    { id: 'fajr', m: times.fajr },
    { id: 'sunrise', m: times.sunrise },
    { id: 'dhuhr', m: times.dhuhr },
    { id: 'asr', m: times.asr },
    { id: 'maghrib', m: times.maghrib },
    { id: 'isha', m: times.isha },
  ];
  for (const item of list) {
    if (item.m > nowMinutes) {
      return { id: item.id, targetMinutes: item.m, minutesUntil: item.m - nowMinutes };
    }
  }
  return {
    id: 'fajr',
    targetMinutes: times.fajr,
    minutesUntil: 1440 - nowMinutes + times.fajr,
  };
}

// ---------------------------------------------------------------------------
// Qibla Bearing & Distance to the Holy Kaaba (Makkah)
// ---------------------------------------------------------------------------

const KAABA_LAT = 21.422487;
const KAABA_LNG = 39.826206;

/**
 * Great-circle initial bearing (0..360° clockwise from True North) toward the Holy Kaaba.
 */
export function calculateQiblaBearing(lat: number, lng: number): number {
  const dLon = (KAABA_LNG - lng) * DEG2RAD;
  const lat1 = lat * DEG2RAD;
  const lat2 = KAABA_LAT * DEG2RAD;
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  return fixAngle(Math.atan2(y, x) * RAD2DEG);
}

/**
 * Great-circle Haversine distance in kilometers to the Holy Kaaba.
 */
export function calculateDistanceToKaabaKm(lat: number, lng: number): number {
  const earthRadiusKm = 6371;
  const dLat = (KAABA_LAT - lat) * DEG2RAD;
  const dLon = (KAABA_LNG - lng) * DEG2RAD;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat * DEG2RAD) * Math.cos(KAABA_LAT * DEG2RAD) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(earthRadiusKm * c);
}
