# Google Play Store Upload Guide — Hilal Calendar (`com.hilalcalendar.app`)

Yeh mukammal step-by-step Roman Urdu + English guide hai jis se aap **Hilal Islamic Calendar** ko Google Play Store par safely upload aur publish kar sakte hain.

---

## Step 1: Privacy Policy Link Live Karein (Free, 1 Minute)
Google Play bina Privacy Policy URL ke Location/Notification wali app accept nahi karta. Hum ne [`docs/privacy-policy.html`](../docs/privacy-policy.html) ready kar di hai:

1. GitHub repo kholein: https://github.com/rukhyr/hilal-islamic-calendar/settings/pages
2. **Build and deployment → Source:** `Deploy from a branch`
3. **Branch:** `main` | **Folder:** `/docs` → **Save** dabayein.
4. ~1 minute baad aap ka live Privacy Policy URL yeh hoga:
   ```
   https://rukhyr.github.io/hilal-islamic-calendar/privacy-policy.html
   ```
   *(Zaroorat ho to `docs/privacy-policy.html` mein email update kar lein.)*

---

## Step 2: Upload Keystore Banayein & Signed `.aab` Build Karein
Google Play par **`.apk` nahi, signed `.aab` (Android App Bundle)** upload hota hai.  
Is PC par Java install nahi hai, is liye **aap 2 minute mein free Google Cloud Shell (https://shell.cloud.google.com) par `keytool` chala kar keystore bana sakte hain** (ya kisi bhi PC par jahan Java ho):

```bash
keytool -genkeypair -v -keystore hilal-upload.keystore -alias hilal -keyalg RSA -keysize 2048 -validity 10000
base64 -w 0 hilal-upload.keystore > hilal-keystore-base64.txt
```

> **BOHAT ZAROORI:** `hilal-upload.keystore` file aur passwords ko **Google Drive / USB mein safely backup** kar lein! Inhein kabhi GitHub code mein upload ya commit mat karein.

Ab GitHub repo mein **Settings → Secrets and variables → Actions → New repository secret** mein yeh **4 Secrets** add karein:
- `KEYSTORE_BASE64` → `hilal-keystore-base64.txt` ka poora text
- `KEYSTORE_PASSWORD` → keystore password
- `KEY_ALIAS` → `hilal`
- `KEY_PASSWORD` → key password

Phir GitHub **Actions → Build Android APK → Run workflow** dabayein!  
Ab GitHub Actions automatically **signed `hilal-islamic-calendar-v2.0.1.aab`** aur **signed `-release.apk`** build karke **Releases** page par attach kar dega!

---

## Step 3: Google Play Console Account & App Create
1. https://play.google.com/console kholein (one-time **$25** developer fee + ID verification).
2. **Create app** dabayein:
   - **App name:** `Hilal Calendar: Hijri & Prayer`
   - **Default language:** `English (United States)` (or `Urdu`)
   - **App or game:** `App`
   - **Free or paid:** `Free`
3. **Closed Testing Rule (Personal Accounts):** Agar aap ka naya **Personal** Google Play Console account hai, to Production par publish karne se pehle Google Play **12 testers se 14 din** tak app test karwata hai (doston/family ke Gmail addresses Closed Testing track mein add karein). Organization accounts par yeh shart nahi hoti.

---

## Step 4: Store Listing Copy-Paste Text

- **Short Description (78 / 80 chars):**
  `Urdu & English Hijri calendar, prayer times, Qibla, Ahl al-Bayt & 3 widgets.`

- **Full Description:**
  ```
  Hilal Calendar is a calm, clean, 100% offline-first Islamic Hijri calendar crafted for both Urdu (RTL) and English (LTR) users.

  Key Features:
  • Today's Hijri & Gregorian Date with live lunar phase illustration and Arabic month calligraphy (bundled offline Amiri font).
  • Manual Moon Sighting Adjustment (−2 to +2 days) to match your local Ruet-e-Hilal sighting across the entire app, widgets, and reminders.
  • Monthly Hijri & Gregorian Calendar with dual dates, event markers, Ayyam al-Beed (13, 14, 15) highlights, personal notes, and Gregorian-to-Hijri converter.
  • Comprehensive Islamic Events & Ahl al-Bayt (AS) Days — 45+ annual dates including the Wiladat and Shahadat of all 12 Imams, Hazrat Fatima Zahra (SA), Hazrat Abbas (AS), Bibi Zainab (SA), Arbaeen, Eid-e-Ghadeer, Day of Mubahila, Ramadan, Eid-ul-Fitr, Eid-ul-Adha, Shab-e-Miraj, Shab-e-Barat, and Laylat-ul-Qadr, with dedicated filters and Wiladat/Shahadat badges.
  • Offline Prayer Times & Qibla Compass — Karachi (UIS), Jafari, MWL & Umm al-Qura methods, Hanafi & Shafi Asr, 28 city presets + optional on-device GPS, Ramadan Sehri/Iftar labels, live countdown, and Kaaba bearing compass.
  • Recommended Aamaal & Short Dua cards for sacred days and nights.
  • Personal Notes & JSON Backup — save custom annual Hijri or one-time Gregorian reminders strictly on your device.
  • 3 Native Home Screen Widgets — Full (4×2), Slim Strip (4×1), and Compact Tile (2×2), all tap-to-open details.
  • Quiet Top Status Bar Date — optional ongoing notification displaying today's Hijri day numeral beside the clock.
  • Offline Event Reminders — day-before (8 PM) and morning-of (8 AM) alerts for Islamic dates, Jumu'ah, and Ayyam al-Beed.

  Privacy First: Zero ads, zero accounts, zero tracking. Everything works locally on your phone.
  ```

- **Category:** `Lifestyle` (ya `Books & Reference`)
- **Store Listing Graphics (Already generated!):**
  - **App Icon (512×512):** `play-store/icon-512x512.png`
  - **Feature Graphic (1024×500):** `play-store/feature-graphic-1024x500.png`
  - **Phone Screenshots (2–8 required):** Apne Android phone se 4–6 clean screenshots lein (`Today`, `Calendar`, `Prayer & Qibla`, `Events / Ahl al-Bayt`, `Settings / Widget`, `Home Screen Widget`).

---

## Step 5: App Content & Data Safety Form Answers
- **Ads:** `No, my app does not contain ads`
- **App Access:** `All functionality is available without special access`
- **Content Rating:** Complete questionnaire → **Everyone (PEGI 3)**
- **Target Audience:** `13+` (or `All ages` — no ads, no social chat, no data collected)
- **Data Safety:**
  - *Does your app collect or share any user data?* → **No**
  - *(Note: GPS location is processed ephemerally on-device only and never leaves the phone, so under Google Play policy it does not count as "collected".)*
- **Government App / Financial / Health:** `No`

---

## Step 6: Upload `.aab` & Roll Out
1. Play Console → **Release → Closed testing** (ya Production jab 14 days complete hon) → **Create new release**.
2. Upload **`hilal-islamic-calendar-v2.0.1.aab`**.
3. Release notes paste karein → **Next → Save → Send for review**.
4. Google review typically **2–7 din** mein approve ho jata hai!
