import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addGregorianDays,
  buildGregorianMonthGrid,
  buildHijriMonthGrid,
  getActiveCalendarMethod,
  getHijriMonthLength,
  gregorianToHijri,
  hijriToGregorian,
  isSameGregorian,
  isSameHijri,
  shiftHijriMonth,
  getMoonPhase,
} from '../src/lib/hijri.ts';
import { resolveEventsForYear, getUpcomingEvents } from '../src/data/events.ts';

test('active calendar backend resolves to Islamic Umm al-Qura on Node 24', () => {
  const method = getActiveCalendarMethod();
  assert.equal(method, 'islamic-umalqura');
});

test('2027-01-01 maps to valid Hijri date in 1448 AH and shifts accurately with -2..+2 offsets', () => {
  const g = { year: 2027, month: 1, day: 1 };
  const h0 = gregorianToHijri(g, 0);
  const hMinus1 = gregorianToHijri(g, -1);
  const hPlus1 = gregorianToHijri(g, 1);

  assert.equal(h0.year, 1448);
  assert.ok(h0.month >= 1 && h0.month <= 12);
  assert.ok(h0.day >= 1 && h0.day <= 30);

  // Check exact day ordering under moon-sighting offsets
  assert.deepEqual(hMinus1, gregorianToHijri(addGregorianDays(g, -1), 0));
  assert.deepEqual(hPlus1, gregorianToHijri(addGregorianDays(g, 1), 0));
});

test('gregorianToHijri and hijriToGregorian round-trip cleanly across 3 full years and all offsets', () => {
  for (const offset of [-2, -1, 0, 1, 2]) {
    let cursor = { year: 2025, month: 1, day: 1 };
    for (let i = 0; i < 1100; i++) {
      const h = gregorianToHijri(cursor, offset);
      const back = hijriToGregorian(h, offset);
      assert.ok(back, `Failed reverse lookup for offset=${offset} ${JSON.stringify(h)}`);
      assert.ok(
        isSameGregorian(cursor, back),
        `Mismatch for offset=${offset}: ${JSON.stringify(cursor)} -> ${JSON.stringify(h)} -> ${JSON.stringify(back)}`
      );
      cursor = addGregorianDays(cursor, 1);
    }
  }
});

test('every Hijri month has length 29 or 30 and month grid starts at configured weekday', () => {
  const today = { year: 2027, month: 1, day: 1 };
  for (let m = 1; m <= 12; m++) {
    const len = getHijriMonthLength(1448, m, 0);
    assert.ok(len === 29 || len === 30, `Month ${m} invalid len=${len}`);

    const grid = buildHijriMonthGrid(1448, m, 6, 0, today);
    assert.equal(grid.length % 7, 0);
    assert.equal(grid[0].weekday, 6);
    const currentCells = grid.filter((c) => c.isCurrentMonth);
    assert.equal(currentCells.length, len);
  }
});

test('Gregorian month grid preserves valid dates and marks today', () => {
  const today = { year: 2027, month: 1, day: 1 };
  const grid = buildGregorianMonthGrid(2027, 1, 1, -1, today);
  assert.equal(grid.length % 7, 0);
  assert.equal(grid[0].weekday, 1);
  assert.equal(grid.filter((c) => c.isToday).length, 1);
  assert.equal(grid.filter((c) => c.isCurrentMonth).length, 31);
});

test('shiftHijriMonth wraps cleanly across year boundaries', () => {
  assert.deepEqual(shiftHijriMonth(1448, 1, -1), { year: 1447, month: 12 });
  assert.deepEqual(shiftHijriMonth(1448, 12, 1), { year: 1449, month: 1 });
  assert.deepEqual(shiftHijriMonth(1448, 7, 0), { year: 1448, month: 7 });
});

test('Islamic events resolve strictly for 1448 AH and shift with moon sighting offset', () => {
  const today = { year: 2027, month: 1, day: 1 };
  const standard = resolveEventsForYear(1448, 0, today);
  const pak = resolveEventsForYear(1448, -1, today);

  assert.ok(standard.length >= 14);
  const eid0 = standard.find((e) => e.id === 'eid-ul-fitr');
  const eidPak = pak.find((e) => e.id === 'eid-ul-fitr');
  assert.ok(eid0 && eidPak);
  // With -1 offset (sighting 1 day later), Eid falls 1 Gregorian day later
  assert.deepEqual(eidPak.gregorian, addGregorianDays(eid0.gregorian, 1));
  assert.ok(isSameHijri(gregorianToHijri(eidPak.gregorian, -1), eidPak.hijri));

  const upcoming = getUpcomingEvents(1448, 0, today, 5);
  assert.equal(upcoming.length, 5);
  assert.ok(upcoming.every((e) => e.daysFromToday >= 0));
});

test('moon phase identifies Hilal, Ayyam al-Beed full moon, and end of month', () => {
  assert.equal(getMoonPhase(1, 30).id, 'hilal');
  assert.equal(getMoonPhase(14, 30).id, 'full-moon');
  assert.equal(getMoonPhase(13, 30).isAyyamAlBeed, true);
  assert.equal(getMoonPhase(15, 29).isAyyamAlBeed, true);
  assert.equal(getMoonPhase(12, 30).isAyyamAlBeed, false);
  assert.equal(getMoonPhase(30, 30).id, 'dark-moon');
});

test('Ahl al-Bayt Wiladat and Shahadat days resolve accurately for 1448 AH', () => {
  const today = { year: 2027, month: 1, day: 1 };
  const all = resolveEventsForYear(1448, 0, today);
  const ahlulBayt = all.filter((e) => e.category === 'ahlulbayt' || e.isAhlulBayt);

  assert.ok(ahlulBayt.length >= 25, `Expected comprehensive Ahl al-Bayt list, got ${ahlulBayt.length}`);

  const mustHaveIds = [
    'wiladat-hazrat-ali',
    'zarbat-hazrat-ali',
    'shahadat-hazrat-ali',
    'wiladat-fatima-zahra',
    'shahadat-fatima-zahra',
    'wiladat-imam-hasan',
    'shahadat-imam-hasan',
    'wiladat-imam-hussain',
    'ashura',
    'wiladat-hazrat-abbas',
    'wiladat-hazrat-zainab',
    'arbaeen',
    'wiladat-imam-sajjad',
    'shahadat-imam-sajjad',
    'wiladat-imam-baqir',
    'shahadat-imam-baqir',
    'wiladat-imam-sadiq',
    'shahadat-imam-sadiq',
    'wiladat-imam-kazim',
    'shahadat-imam-kazim',
    'wiladat-imam-ridha',
    'shahadat-imam-ridha',
    'wiladat-imam-taqi',
    'shahadat-imam-taqi',
    'wiladat-imam-hadi',
    'shahadat-imam-hadi',
    'wiladat-imam-askari',
    'shahadat-imam-askari',
    'wiladat-imam-mahdi',
    'eid-e-ghadeer',
    'eid-e-mubahila',
  ];

  for (const id of mustHaveIds) {
    assert.ok(
      ahlulBayt.some((e) => e.id === id),
      `Missing expected Ahl al-Bayt observance: ${id}`
    );
  }
  const aliBirth = ahlulBayt.find((e) => e.id === 'wiladat-hazrat-ali');
  assert.deepEqual({ m: aliBirth.month, d: aliBirth.day }, { m: 7, d: 13 });
  const hussainBirth = ahlulBayt.find((e) => e.id === 'wiladat-imam-hussain');
  assert.deepEqual({ m: hussainBirth.month, d: hussainBirth.day }, { m: 8, d: 3 });
});
