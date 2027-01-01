# ہلال کیلنڈر — Hilal Islamic Calendar `v2.0.0` (Android APK)

**Bilingual Urdu (`اردو` RTL) & English (`LTR`) 100% offline-first Islamic Almanac** built with React, TypeScript, Tailwind CSS v4, and Capacitor 7.

## Direct APK Download (No Zip, No Login)
Har push par GitHub Actions automatically **direct `.apk`** build karke **Releases** tab par publish karta hai:
- https://github.com/rukhyr/hilal-islamic-calendar/releases/latest

## Features (`v2.0.0`)
- **Today View (`آج`):** Sculptural Hijri date hero, bundled offline **Amiri** Arabic calligraphy, Gregorian date, Friday badge, live SVG moon phase, **−2..+2 moon-sighting adjuster**, next event countdown, and lunar month progress bar.
- **Monthly Calendar (`کیلنڈر`):** **Hijri ↔ Gregorian** views, dual dates per cell, event markers, **Ayyam al-Beed** rings, **personal note dots**, quick Gregorian → Hijri converter, and full Date Detail sheet.
- **Prayer Times & Qibla Compass (`نماز`):** 100% offline astronomical prayer times (Karachi UIS, Jafari, MWL, Umm al-Qura; Hanafi & Shafi Asr), **28 city presets + GPS**, Ramadan **Sehri / Iftar** labels, live next-prayer countdown, and great-circle **Qibla Compass** with Kaaba distance.
- **Islamic Events & Ahl al-Bayt (`تہوار` / `اہلِ بیتؑ`):** 45 events including all **12 Imams**, Bibi Fatima Zahra (SA), Hazrat Abbas (AS), Bibi Zainab (SA), Arbaeen, Eid-e-Ghadeer, and Day of Mubahila, with **`اہلِ بیتؑ`** filter and **`ولادت` / `شہادت`** badges.
- **Aamaal & Short Dua Cards:** Concise bilingual Dua / Tasbeeh / Aamaal recommendations inside Date Details for Ashura, Arbaeen, 13 Rajab, Shab-e-Miraj, 3/15 Sha’ban, Ramadan, Laylat-ul-Qadr, Eid, Arafah, Ghadeer, Ayyam al-Beed, and Jumu’ah.
- **Personal Notes & JSON Backup:** Save custom annual Hijri or one-time Gregorian notes offline, and export/import full JSON backups in Settings.
- **3 Native Android Home Screen Widgets:**
  - `4×2` **Full Date & Time Widget** (live clock + Gregorian + Hijri + emblem + badge)
  - `4×1` **Slim Date Strip**
  - `2×2` **Compact Hijri Tile**
- **Top Status Bar Islamic Date:** Persistent quiet notification displaying today's Hijri day numeral beside the system clock with full details in the shade — tap any widget or notification to open Today's Details directly.
- **Offline Event Reminders:** Native `AlarmManager` alerts for events, Ahl al-Bayt (AS) days, Jumu’ah, and Ayyam al-Beed (day-before 8 PM & same-day 8 AM toggles + Test Reminder button).
- **OEM Battery Guide & Signed Release Ready:** 1-tap App Info shortcut in Settings + optional signed release APK/AAB support via GitHub secrets (`KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`).
- **Clean Waving Green Flag Icon:** Custom generated Android adaptive/round/legacy launcher icons & splash screens.

## Local Development
```bash
npm install
npm test            # Hijri, Ahl al-Bayt, Prayer Times & Qibla tests
npm run build       # Type-check & production Vite bundle
npx cap sync android
```
