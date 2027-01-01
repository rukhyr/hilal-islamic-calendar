package com.hilalcalendar.app;

import android.content.Context;
import android.content.SharedPreferences;

public final class HilalPrefs {
    public static final String PREFS_NAME = "hilal_calendar_native_prefs";
    public static final String KEY_LANGUAGE = "language";
    public static final String KEY_MOON_OFFSET = "moonOffset";
    public static final String KEY_NUMERALS = "numerals";
    public static final String KEY_THEME = "theme";
    public static final String KEY_STATUS_BAR_ENABLED = "statusBarEnabled";
    public static final String KEY_REMINDERS_ENABLED = "remindersEnabled";
    public static final String KEY_REMIND_DAY_BEFORE = "remindDayBefore";
    public static final String KEY_REMIND_SAME_DAY = "remindSameDay";
    public static final String KEY_REMIND_JUMUAH = "remindJumuah";
    public static final String KEY_REMIND_AYYAM = "remindAyyamAlBeed";

    public static final String ACTION_REFRESH = "com.hilalcalendar.app.ACTION_REFRESH";
    public static final String ACTION_REMINDER = "com.hilalcalendar.app.ACTION_REMINDER";
    public static final String EXTRA_OPEN_DETAILS = "com.hilalcalendar.app.EXTRA_OPEN_DETAILS";

    private HilalPrefs() {}

    private static SharedPreferences prefs(Context context) {
        return context.getApplicationContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    public static void save(
            Context context,
            String language,
            int moonOffset,
            String numerals,
            String theme,
            boolean statusBarEnabled,
            boolean remindersEnabled,
            boolean remindDayBefore,
            boolean remindSameDay,
            boolean remindJumuah,
            boolean remindAyyamAlBeed
    ) {
        String safeLang = "en".equals(language) ? "en" : "ur";
        int safeOffset = Math.max(-2, Math.min(2, moonOffset));
        String safeNumerals = "arabic".equals(numerals) ? "arabic" : "latin";
        String safeTheme = "light".equals(theme) ? "light" : "dark";

        prefs(context).edit()
                .putString(KEY_LANGUAGE, safeLang)
                .putInt(KEY_MOON_OFFSET, safeOffset)
                .putString(KEY_NUMERALS, safeNumerals)
                .putString(KEY_THEME, safeTheme)
                .putBoolean(KEY_STATUS_BAR_ENABLED, statusBarEnabled)
                .putBoolean(KEY_REMINDERS_ENABLED, remindersEnabled)
                .putBoolean(KEY_REMIND_DAY_BEFORE, remindDayBefore)
                .putBoolean(KEY_REMIND_SAME_DAY, remindSameDay)
                .putBoolean(KEY_REMIND_JUMUAH, remindJumuah)
                .putBoolean(KEY_REMIND_AYYAM, remindAyyamAlBeed)
                .apply();
    }

    public static String getLanguage(Context context) {
        return prefs(context).getString(KEY_LANGUAGE, "ur");
    }

    public static int getMoonOffset(Context context) {
        return Math.max(-2, Math.min(2, prefs(context).getInt(KEY_MOON_OFFSET, 0)));
    }

    public static String getNumerals(Context context) {
        return prefs(context).getString(KEY_NUMERALS, "latin");
    }

    public static boolean isDarkTheme(Context context) {
        return !"light".equals(prefs(context).getString(KEY_THEME, "dark"));
    }

    public static boolean isStatusBarEnabled(Context context) {
        return prefs(context).getBoolean(KEY_STATUS_BAR_ENABLED, false);
    }

    public static void setStatusBarEnabled(Context context, boolean enabled) {
        prefs(context).edit().putBoolean(KEY_STATUS_BAR_ENABLED, enabled).apply();
    }

    public static boolean isRemindersEnabled(Context context) {
        return prefs(context).getBoolean(KEY_REMINDERS_ENABLED, false);
    }

    public static boolean isRemindDayBefore(Context context) {
        return prefs(context).getBoolean(KEY_REMIND_DAY_BEFORE, true);
    }

    public static boolean isRemindSameDay(Context context) {
        return prefs(context).getBoolean(KEY_REMIND_SAME_DAY, true);
    }

    public static boolean isRemindJumuah(Context context) {
        return prefs(context).getBoolean(KEY_REMIND_JUMUAH, true);
    }

    public static boolean isRemindAyyamAlBeed(Context context) {
        return prefs(context).getBoolean(KEY_REMIND_AYYAM, true);
    }
}
