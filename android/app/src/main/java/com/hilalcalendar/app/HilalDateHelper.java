package com.hilalcalendar.app;

import android.icu.util.IslamicCalendar;
import android.os.Build;

import java.util.Calendar;
import java.util.TimeZone;

/**
 * Offline-first native Hijri date helper matching src/lib/hijri.ts.
 * Uses Android ICU Umm al-Qura on API 24+ with Tabular Islamic fallback on API 23.
 */
public final class HilalDateHelper {
    private static final String[] ARABIC_DIGITS = {"٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"};

    private static final String[] HIJRI_MONTHS_EN = {
            "Muharram", "Safar", "Rabi' al-Awwal", "Rabi' al-Thani",
            "Jumada al-Ula", "Jumada al-Thani", "Rajab", "Sha'ban",
            "Ramadan", "Shawwal", "Dhu al-Qi'dah", "Dhu al-Hijjah"
    };

    private static final String[] HIJRI_MONTHS_UR = {
            "محرم الحرام", "صفر المظفر", "ربیع الاول", "ربیع الثانی",
            "جمادی الاول", "جمادی الثانی", "رجب المرجب", "شعبان المعظم",
            "رمضان المبارک", "شوال المکرم", "ذوالقعدہ", "ذوالحجہ"
    };

    private static final String[] HIJRI_MONTHS_AR = {
            "مُحَرَّم", "صَفَر", "رَبِيع الأَوَّل", "رَبِيع الثَّانِي",
            "جُمَادَى الأُولَى", "جُمَادَى الآخِرَة", "رَجَب", "شَعْبَان",
            "رَمَضَان", "شَوَّال", "ذُو القَعْدَة", "ذُو الحِجَّة"
    };

    private static final String[] GREG_MONTHS_EN = {
            "Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    };

    private static final String[] GREG_MONTHS_UR = {
            "جنوری", "فروری", "مارچ", "اپریل", "مئی", "جون",
            "جولائی", "اگست", "ستمبر", "اکتوبر", "نومبر", "دسمبر"
    };

    private static final String[] WEEKDAYS_EN = {
            "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"
    };

    private static final String[] WEEKDAYS_SHORT_EN = {
            "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"
    };

    private static final String[] WEEKDAYS_UR = {
            "اتوار", "پیر", "منگل", "بدھ", "جمعرات", "جمعہ", "ہفتہ"
    };

    private HilalDateHelper() {}

    public static final class DateSnapshot {
        public final int gYear;
        public final int gMonth; // 1..12
        public final int gDay;   // 1..31
        public final int weekday; // 0=Sun..6=Sat
        public final int hYear;
        public final int hMonth; // 1..12
        public final int hDay;   // 1..30

        public DateSnapshot(int gYear, int gMonth, int gDay, int weekday, int hYear, int hMonth, int hDay) {
            this.gYear = gYear;
            this.gMonth = gMonth;
            this.gDay = gDay;
            this.weekday = weekday;
            this.hYear = hYear;
            this.hMonth = hMonth;
            this.hDay = hDay;
        }

        public String getHijriDayText(String numerals) {
            return formatDigits(hDay, numerals);
        }

        public String getHijriMonthName(String lang) {
            return "en".equals(lang) ? HIJRI_MONTHS_EN[hMonth - 1] : HIJRI_MONTHS_UR[hMonth - 1];
        }

        public String getHijriMonthArabic() {
            return HIJRI_MONTHS_AR[hMonth - 1];
        }

        public String getHijriFullText(String lang, String numerals) {
            String suffix = "en".equals(lang) ? "AH" : "ھ";
            return formatDigits(hDay, numerals) + " " + getHijriMonthName(lang) + " "
                    + formatDigits(hYear, numerals) + " " + suffix;
        }

        public String getGregorianText(String lang, String numerals, boolean shortWeekday) {
            String wd = "en".equals(lang)
                    ? (shortWeekday ? WEEKDAYS_SHORT_EN[weekday] : WEEKDAYS_EN[weekday])
                    : WEEKDAYS_UR[weekday];
            String month = "en".equals(lang) ? GREG_MONTHS_EN[gMonth - 1] : GREG_MONTHS_UR[gMonth - 1];
            String sep = "en".equals(lang) ? ", " : "، ";
            return wd + sep + formatDigits(gDay, numerals) + " " + month + " " + formatDigits(gYear, numerals);
        }

        public String getBadgeText(String lang) {
            String ev = getEventTitle(hMonth, hDay, lang);
            if (ev != null) return ev;
            if (hDay == 13 || hDay == 14 || hDay == 15) {
                return "en".equals(lang) ? "Ayyam al-Beed" : "ایامِ بیض";
            }
            if (weekday == 5) {
                return "en".equals(lang) ? "Jumu’ah Mubarak" : "جمعۃ المبارک";
            }
            return getMoonPhaseShort(hDay, lang);
        }
    }

    public static DateSnapshot getToday(int offsetDays) {
        Calendar local = Calendar.getInstance();
        int gy = local.get(Calendar.YEAR);
        int gm = local.get(Calendar.MONTH) + 1;
        int gd = local.get(Calendar.DAY_OF_MONTH);
        int wd = local.get(Calendar.DAY_OF_WEEK) - 1; // 0=Sun..6=Sat

        Calendar utcNoon = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
        utcNoon.clear();
        utcNoon.set(gy, gm - 1, gd, 12, 0, 0);
        int safeOffset = Math.max(-2, Math.min(2, offsetDays));
        utcNoon.add(Calendar.DAY_OF_MONTH, safeOffset);

        int[] h = convertGregorianUtcToHijri(
                utcNoon.get(Calendar.YEAR),
                utcNoon.get(Calendar.MONTH) + 1,
                utcNoon.get(Calendar.DAY_OF_MONTH),
                utcNoon.getTimeInMillis()
        );
        return new DateSnapshot(gy, gm, gd, wd, h[0], h[1], h[2]);
    }

    private static int[] convertGregorianUtcToHijri(int gy, int gm, int gd, long utcNoonMs) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            try {
                IslamicCalendar ic = new IslamicCalendar(android.icu.util.TimeZone.getTimeZone("UTC"));
                ic.setCalculationType(IslamicCalendar.CalculationType.ISLAMIC_UMALQURA);
                ic.setTimeInMillis(utcNoonMs);
                int hy = ic.get(IslamicCalendar.YEAR);
                int hm = ic.get(IslamicCalendar.MONTH) + 1;
                int hd = ic.get(IslamicCalendar.DAY_OF_MONTH);
                if (hm >= 1 && hm <= 12 && hd >= 1 && hd <= 30) {
                    return new int[]{hy, hm, hd};
                }
            } catch (Throwable ignored) {
                // Fall back to deterministic tabular algorithm
            }
        }
        return tabularGregorianToHijri(gy, gm, gd);
    }

    private static int[] tabularGregorianToHijri(int gy, int gm, int gd) {
        int y = gy;
        int m = gm;
        if (m <= 2) {
            y -= 1;
            m += 12;
        }
        int a = y / 100;
        int b = 2 - a + (a / 4);
        int jd = (int) Math.floor(365.25 * (y + 4716))
                + (int) Math.floor(30.6001 * (m + 1))
                + gd + b - 1524;

        int l0 = jd - 1948440 + 10632;
        int n = (l0 - 1) / 10631;
        int l = l0 - 10631 * n + 354;
        int j = ((10985 - l) / 5316) * ((50 * l) / 17719)
                + (l / 5670) * ((43 * l) / 15238);
        l = l - ((30 - j) / 15) * ((17719 * j) / 50)
                - (j / 16) * ((15238 * j) / 43) + 29;
        int hm = (24 * l) / 709;
        int hd = l - (709 * hm) / 24;
        int hy = 30 * n + j - 30;
        return new int[]{hy, hm, hd};
    }

    public static String formatDigits(int value, String numerals) {
        String s = String.valueOf(value);
        if (!"arabic".equals(numerals)) return s;
        StringBuilder out = new StringBuilder(s.length());
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c >= '0' && c <= '9') {
                out.append(ARABIC_DIGITS[c - '0']);
            } else {
                out.append(c);
            }
        }
        return out.toString();
    }

    private static String getMoonPhaseShort(int hijriDay, String lang) {
        boolean en = "en".equals(lang);
        if (hijriDay <= 3) return en ? "Hilal" : "ہلال";
        if (hijriDay <= 6) return en ? "Waxing Crescent" : "بڑھتا ہلال";
        if (hijriDay <= 9) return en ? "First Quarter" : "پہلی چوتھائی";
        if (hijriDay <= 12) return en ? "Waxing Gibbous" : "نکھرتا چاند";
        if (hijriDay <= 15) return en ? "Badr (Full Moon)" : "بدر (چودھویں)";
        if (hijriDay <= 20) return en ? "Waning Gibbous" : "گھٹتا چاند";
        if (hijriDay <= 23) return en ? "Last Quarter" : "آخری چوتھائی";
        if (hijriDay <= 28) return en ? "Waning Crescent" : "آخری ہلال";
        return en ? "End of Month" : "اختتامِ ماہ";
    }

    public static String getEventTitle(int month, int day, String lang) {
        boolean en = "en".equals(lang);
        // Muharram
        if (month == 1 && day == 1) return en ? "Islamic New Year" : "نیا اسلامی سال";
        if (month == 1 && day == 9) return en ? "Day of Tasu’a" : "تاسوعہ (۹ محرم)";
        if (month == 1 && day == 10) return en ? "Ashura — Imam Hussain (AS)" : "عاشورہ — شہادتِ امام حسینؑ";
        if (month == 1 && day == 25) return en ? "Shahadat Imam Sajjad (AS)" : "شہادتِ امام زین العابدینؑ";
        // Safar
        if (month == 2 && day == 7) return en ? "Wiladat Imam Kazim (AS)" : "ولادتِ امام موسیٰ کاظمؑ";
        if (month == 2 && day == 17) return en ? "Shahadat Imam Ridha (AS)" : "شہادتِ امام علی رضاؑ";
        if (month == 2 && day == 20) return en ? "Arbaeen / Chehlum" : "اربعین / چہلمِ امام حسینؑ";
        if (month == 2 && day == 28) return en ? "Shahadat Imam Hasan (AS)" : "شہادتِ امام حسن مجتبیٰؑ";
        // Rabi' al-Awwal
        if (month == 3 && day == 1) return en ? "Start of Rabi' al-Awwal" : "آغازِ ربیع الاول";
        if (month == 3 && day == 8) return en ? "Shahadat Imam Askari (AS)" : "شہادتِ امام حسن عسکریؑ";
        if (month == 3 && day == 12) return en ? "Eid Milad-un-Nabi ﷺ" : "میلاد النبی ﷺ";
        if (month == 3 && day == 17) return en ? "Wiladat Imam Sadiq (AS)" : "ولادتِ امام جعفر صادقؑ";
        // Rabi' al-Thani
        if (month == 4 && day == 10) return en ? "Wiladat Imam Askari (AS)" : "ولادتِ امام حسن عسکریؑ";
        // Jumada al-Ula
        if (month == 5 && day == 5) return en ? "Wiladat Bibi Zainab (SA)" : "ولادتِ حضرت بی بی زینبؑ";
        if (month == 5 && day == 15) return en ? "Wiladat Imam Sajjad (AS)" : "ولادتِ امام زین العابدینؑ";
        // Jumada al-Thani
        if (month == 6 && day == 3) return en ? "Shahadat Bibi Fatima (SA)" : "شہادتِ حضرت فاطمہ زہراؑ";
        if (month == 6 && day == 20) return en ? "Wiladat Bibi Fatima (SA)" : "ولادتِ حضرت فاطمہ زہراؑ";
        // Rajab
        if (month == 7 && day == 1) return en ? "Wiladat Imam Baqir (AS)" : "ولادتِ امام محمد باقرؑ";
        if (month == 7 && day == 3) return en ? "Shahadat Imam Hadi (AS)" : "شہادتِ امام علی نقیؑ";
        if (month == 7 && day == 10) return en ? "Wiladat Imam Taqi (AS)" : "ولادتِ امام محمد تقیؑ";
        if (month == 7 && day == 13) return en ? "Wiladat Hazrat Ali (AS)" : "ولادتِ حضرت علیؑ";
        if (month == 7 && day == 25) return en ? "Shahadat Imam Kazim (AS)" : "شہادتِ امام موسیٰ کاظمؑ";
        if (month == 7 && day == 27) return en ? "Shab-e-Miraj" : "شبِ معراج";
        // Sha'ban
        if (month == 8 && day == 3) return en ? "Wiladat Imam Hussain (AS)" : "ولادتِ امام حسینؑ";
        if (month == 8 && day == 4) return en ? "Wiladat Hazrat Abbas (AS)" : "ولادتِ حضرت عباس علمدارؑ";
        if (month == 8 && day == 15) return en ? "Shab-e-Barat • Imam Mahdi (AS)" : "شبِ برات • ولادتِ امام مہدیؑ";
        // Ramadan
        if (month == 9 && day == 1) return en ? "First of Ramadan" : "یکم رمضان المبارک";
        if (month == 9 && day == 15) return en ? "Wiladat Imam Hasan (AS)" : "ولادتِ امام حسن مجتبیٰؑ";
        if (month == 9 && day == 17) return en ? "Youm-e-Badr" : "یومِ بدر";
        if (month == 9 && day == 19) return en ? "Zarbat Hazrat Ali (AS)" : "ضربتِ حضرت علیؑ";
        if (month == 9 && day == 20) return en ? "Conquest of Makkah" : "فتحِ مکہ";
        if (month == 9 && day == 21) return en ? "Shahadat Hazrat Ali (AS)" : "شہادتِ حضرت علیؑ";
        if (month == 9 && day == 27) return en ? "Laylat-ul-Qadr" : "شبِ قدر";
        // Shawwal
        if (month == 10 && day == 1) return en ? "Eid-ul-Fitr" : "عید الفطر";
        if (month == 10 && day == 2) return en ? "Six Fasts of Shawwal" : "شوال کے ۶ روزے";
        if (month == 10 && day == 25) return en ? "Shahadat Imam Sadiq (AS)" : "شہادتِ امام جعفر صادقؑ";
        // Dhu al-Qi'dah
        if (month == 11 && day == 11) return en ? "Wiladat Imam Ridha (AS)" : "ولادتِ امام علی رضاؑ";
        if (month == 11 && day == 29) return en ? "Shahadat Imam Taqi (AS)" : "شہادتِ امام محمد تقیؑ";
        // Dhu al-Hijjah
        if (month == 12 && day == 7) return en ? "Shahadat Imam Baqir (AS)" : "شہادتِ امام محمد باقرؑ";
        if (month == 12 && day == 8) return en ? "Day of Tarwiyah" : "یومِ ترویہ";
        if (month == 12 && day == 9) return en ? "Day of Arafah" : "یومِ عرفہ";
        if (month == 12 && day == 10) return en ? "Eid-ul-Adha" : "عید الاضحیٰ";
        if (month == 12 && day == 15) return en ? "Wiladat Imam Hadi (AS)" : "ولادتِ امام علی نقیؑ";
        if (month == 12 && day == 18) return en ? "Eid-e-Ghadeer" : "عیدِ غدیر";
        if (month == 12 && day == 24) return en ? "Day of Mubahila" : "یومِ مباہلہ";
        return null;
    }
}
