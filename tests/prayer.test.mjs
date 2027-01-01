import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDistanceToKaabaKm,
  calculatePrayerTimes,
  calculateQiblaBearing,
  formatMinutesTo12h,
  getNextPrayer,
} from '../src/lib/prayer.ts';

test('Lahore prayer times on 2027-01-01 (Karachi UIS Hanafi) fall in accurate winter bounds', () => {
  const times = calculatePrayerTimes({ year: 2027, month: 1, day: 1 }, 31.5204, 74.3587, 5, 'karachi', 'hanafi');
  // Lahore Jan 1: Fajr ~5:30 AM (330m), Sunrise ~7:00 AM (420m), Dhuhr ~12:07 PM (727m),
  // Maghrib ~5:10 PM (1030m), Isha ~6:35 PM (1115m)
  assert.ok(times.fajr >= 315 && times.fajr <= 355, `Fajr=${formatMinutesTo12h(times.fajr)}`);
  assert.ok(times.sunrise >= 405 && times.sunrise <= 435, `Sunrise=${formatMinutesTo12h(times.sunrise)}`);
  assert.ok(times.dhuhr >= 715 && times.dhuhr <= 740, `Dhuhr=${formatMinutesTo12h(times.dhuhr)}`);
  assert.ok(times.asr > times.dhuhr && times.asr < times.maghrib, `Asr=${formatMinutesTo12h(times.asr)}`);
  assert.ok(times.maghrib >= 1015 && times.maghrib <= 1050, `Maghrib=${formatMinutesTo12h(times.maghrib)}`);
  assert.ok(times.isha > times.maghrib && times.isha <= 1145, `Isha=${formatMinutesTo12h(times.isha)}`);
});

test('Jafari method computes distinct Fajr (16°) and Maghrib (4° after sunset) properly', () => {
  const karachi = calculatePrayerTimes({ year: 2027, month: 1, day: 1 }, 24.8607, 67.0011, 5, 'karachi', 'standard');
  const jafari = calculatePrayerTimes({ year: 2027, month: 1, day: 1 }, 24.8607, 67.0011, 5, 'jafari', 'standard');
  assert.ok(jafari.fajr > karachi.fajr, '16° Fajr occurs slightly after 18° Fajr');
  assert.ok(jafari.maghrib > jafari.sunset + 10, 'Jafari Maghrib is ~14-20 min after sunset');
  assert.ok(jafari.isha > jafari.maghrib);
});

test('Qibla bearing and distance from Lahore & Karachi to Kaaba match geography', () => {
  const qiblaLahore = calculateQiblaBearing(31.5204, 74.3587);
  const qiblaKarachi = calculateQiblaBearing(24.8607, 67.0011);
  // Lahore ~260° (WSW), Karachi ~267° (almost due West)
  assert.ok(qiblaLahore >= 256 && qiblaLahore <= 264, `Lahore Qibla=${qiblaLahore}`);
  assert.ok(qiblaKarachi >= 264 && qiblaKarachi <= 271, `Karachi Qibla=${qiblaKarachi}`);

  const distLahore = calculateDistanceToKaabaKm(31.5204, 74.3587);
  assert.ok(distLahore >= 3500 && distLahore <= 3700, `Lahore dist=${distLahore}`);
});

test('getNextPrayer wraps cleanly after Isha to tomorrow Fajr', () => {
  const times = calculatePrayerTimes({ year: 2027, month: 1, day: 1 }, 31.5204, 74.3587, 5, 'karachi', 'hanafi');
  const afterIsha = getNextPrayer(times, times.isha + 10);
  assert.equal(afterIsha.id, 'fajr');
  assert.ok(afterIsha.minutesUntil > 0 && afterIsha.minutesUntil < 1440);
});
