# ہلال کیلنڈر — Hilal Islamic Calendar (Android APK)

**Bilingual Urdu (`اردو` RTL) & English (`LTR`) Islamic Hijri Calendar** built with React, TypeScript, Tailwind CSS v4, and Capacitor 7.

100% **offline-ready** — works without internet once installed on your phone.

## Features
- **Today View (`آج` / `Today`)**: Sculptural Hijri date hero with Arabic month name, Gregorian date, Friday (`جمعۃ المبارک`) highlight, dynamic lunar phase illustration (`ہلال` → `بدر`), and lunar month progress bar.
- **Moon Sighting Adjustment (`رویتِ ہلال`)**: Shift Hijri dates from **−2 to +2 days** globally across the entire app (ideal for Pakistan/India Ruet-e-Hilal vs Umm al-Qura).
- **Monthly Calendar (`کیلنڈر` / `Calendar`)**: Toggle between **Hijri** and **Gregorian** month views, showing both dates in every cell, event markers, optional **Ayyam al-Beed** (13th, 14th, 15th) rings, and a built-in **Gregorian → Hijri date lookup**.
- **Islamic Events & Ahl al-Bayt (`تہوار` / `اہلِ بیتؑ`)**: 45 Islamic dates, sacred nights, and **Wiladat & Shahadat days of Ahl al-Bayt (AS)** — including Hazrat Ali (AS), Hazrat Fatima Zahra (SA), all 12 Imams (AS), Hazrat Abbas (AS), Bibi Zainab (SA), Arbaeen, Eid-e-Ghadeer, and Day of Mubahila — with a dedicated `Ahl al-Bayt` (`اہلِ بیتؑ`) filter, Hijri year selector, countdowns, and widget/status-bar sync.
- **Bilingual & Themed**: Instant **Urdu ↔ English** switch, **Emerald Dark / Parchment Light / System** theme toggle, **Western (`123`) ↔ Arabic-Indic (`١٢٣`)** numerals, and configurable week start day.
- **Native Home Screen Widget (`v1.1.0`)**: Resizable `4×2` Emerald & Gold widget showing live clock (`TextClock`), Gregorian date, full Hijri date, Arabic month emblem, and event/Ayyam al-Beed badge. Updates automatically at midnight and whenever settings change.
- **Status Bar Islamic Date (`v1.1.0`)**: Quiet persistent notification placing today's Hijri day numeral (`23`) beside the system clock and full Hijri/Gregorian details in the notification shade. Tapping either the widget or status bar notification opens **Today's Date Details** directly.

---

## APK Kaise Banayein (GitHub Actions Cloud Build — Free, No Local SDK Needed)

Is PC par heavy Android Studio / Java SDK install kiye baghair aap **5 minute mein** real `.apk` download kar sakte hain:

1. **GitHub** par aik naya repository banayein (maslan `hilal-islamic-calendar`).
2. Is project ko push karein:
   ```bash
   git init
   git add .
   git commit -m "Initial Hilal Islamic Calendar app"
   git branch -M main
   git remote add origin https://github.com/<YOUR-USERNAME>/hilal-islamic-calendar.git
   git push -u origin main
   ```
3. GitHub repo mein **Actions** tab kholein → **Build Android APK** workflow automatically chal jayega (ya manually **Run workflow** dabayein).
4. Jab green tick aa jaye, run kholein aur neeche **Artifacts** se **`hilal-islamic-calendar-apk`** zip download karein.
5. Zip extract karke **`hilal-islamic-calendar-v1.0.0-debug.apk`** apne Android phone par transfer karein aur install kar lein *(Android pooche to "Install unknown apps" allow karein)*.

> **Note:** Debug APK seedha testing aur personal phone use ke liye ready hoti hai. Play Store ke liye release keystore se `./gradlew assembleRelease` sign kiya jata hai.

---

## Local Commands (Development)
```bash
npm install
npm test            # Run Hijri engine & offset round-trip unit tests
npm run dev         # Start local Vite dev server
npm run build       # Type-check & build production bundle
npx cap sync android
```

### App Metadata
- **App Name:** Hilal Calendar (`ہلال کیلنڈر`)
- **Package ID:** `com.hilalcalendar.app`
- **Hijri Engine:** `Intl` Umm al-Qura (`islamic-umalqura`) with automatic offline Islamic Civil Tabular fallback.
