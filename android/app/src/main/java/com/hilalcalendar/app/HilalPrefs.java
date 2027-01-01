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

    public static final String ACTION_REFRESH = "com.hilalcalendar.app.ACTION_REFRESH";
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
            boolean statusBarEnabled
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
}
