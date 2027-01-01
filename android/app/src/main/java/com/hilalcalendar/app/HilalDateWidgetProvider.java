package com.hilalcalendar.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.widget.RemoteViews;

import java.util.Calendar;

public class HilalDateWidgetProvider extends AppWidgetProvider {
    private static final int REQUEST_OPEN_DETAILS = 2101;
    private static final int REQUEST_MIDNIGHT_REFRESH = 2102;

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int widgetId : appWidgetIds) {
            appWidgetManager.updateAppWidget(widgetId, buildRemoteViews(context));
        }
        scheduleNextMidnightRefresh(context);
        HilalStatusNotification.refreshIfEnabled(context);
    }

    @Override
    public void onEnabled(Context context) {
        super.onEnabled(context);
        scheduleNextMidnightRefresh(context);
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (intent == null || intent.getAction() == null) return;
        String action = intent.getAction();
        if (Intent.ACTION_DATE_CHANGED.equals(action)
                || Intent.ACTION_TIME_CHANGED.equals(action)
                || Intent.ACTION_TIMEZONE_CHANGED.equals(action)
                || Intent.ACTION_BOOT_COMPLETED.equals(action)
                || HilalPrefs.ACTION_REFRESH.equals(action)) {
            updateAllWidgets(context);
            HilalStripWidgetProvider.updateAllWidgets(context);
            HilalTileWidgetProvider.updateAllWidgets(context);
            HilalStatusNotification.refreshIfEnabled(context);
            HilalReminderScheduler.scheduleUpcoming(context);
            scheduleNextMidnightRefresh(context);
        }
    }

    public static void updateAllWidgets(Context context) {
        Context appCtx = context.getApplicationContext();
        AppWidgetManager manager = AppWidgetManager.getInstance(appCtx);
        ComponentName component = new ComponentName(appCtx, HilalDateWidgetProvider.class);
        int[] ids = manager.getAppWidgetIds(component);
        if (ids != null && ids.length > 0) {
            RemoteViews views = buildRemoteViews(appCtx);
            for (int id : ids) {
                manager.updateAppWidget(id, views);
            }
        }
    }

    public static int getWidgetCount(Context context) {
        Context appCtx = context.getApplicationContext();
        AppWidgetManager manager = AppWidgetManager.getInstance(appCtx);
        int[] ids = manager.getAppWidgetIds(new ComponentName(appCtx, HilalDateWidgetProvider.class));
        return (ids == null ? 0 : ids.length)
                + HilalStripWidgetProvider.getWidgetCount(appCtx)
                + HilalTileWidgetProvider.getWidgetCount(appCtx);
    }

    private static RemoteViews buildRemoteViews(Context context) {
        String lang = HilalPrefs.getLanguage(context);
        int offset = HilalPrefs.getMoonOffset(context);
        String numerals = HilalPrefs.getNumerals(context);
        boolean dark = HilalPrefs.isDarkTheme(context);

        HilalDateHelper.DateSnapshot snap = HilalDateHelper.getToday(offset);
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_hilal_date);

        views.setTextViewText(R.id.widget_gregorian, snap.getGregorianText(lang, numerals, true));
        views.setTextViewText(R.id.widget_hijri_full, snap.getHijriFullText(lang, numerals));
        views.setTextViewText(R.id.widget_badge, snap.getBadgeText(lang));
        views.setTextViewText(R.id.widget_hijri_day, snap.getHijriDayText(numerals));
        views.setTextViewText(R.id.widget_hijri_arabic, snap.getHijriMonthArabic());

        if (dark) {
            views.setInt(R.id.widget_root, "setBackgroundResource", R.drawable.widget_bg_dark);
            views.setInt(R.id.widget_emblem, "setBackgroundResource", R.drawable.widget_badge_dark);
            views.setTextColor(R.id.widget_clock, Color.parseColor("#FFFFFF"));
            views.setTextColor(R.id.widget_ampm, Color.parseColor("#D5E3DC"));
            views.setTextColor(R.id.widget_gregorian, Color.parseColor("#CFE0D8"));
            views.setTextColor(R.id.widget_hijri_full, Color.parseColor("#F2D98B"));
            views.setTextColor(R.id.widget_badge, Color.parseColor("#E5C268"));
            views.setTextColor(R.id.widget_hijri_day, Color.parseColor("#F8E7AF"));
            views.setTextColor(R.id.widget_hijri_arabic, Color.parseColor("#F2D98B"));
        } else {
            views.setInt(R.id.widget_root, "setBackgroundResource", R.drawable.widget_bg_light);
            views.setInt(R.id.widget_emblem, "setBackgroundResource", R.drawable.widget_badge_light);
            views.setTextColor(R.id.widget_clock, Color.parseColor("#0D261D"));
            views.setTextColor(R.id.widget_ampm, Color.parseColor("#4B6158"));
            views.setTextColor(R.id.widget_gregorian, Color.parseColor("#4B6158"));
            views.setTextColor(R.id.widget_hijri_full, Color.parseColor("#065F46"));
            views.setTextColor(R.id.widget_badge, Color.parseColor("#9A6E16"));
            views.setTextColor(R.id.widget_hijri_day, Color.parseColor("#065F46"));
            views.setTextColor(R.id.widget_hijri_arabic, Color.parseColor("#9A6E16"));
        }

        Intent launchIntent = new Intent(context, MainActivity.class);
        launchIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        launchIntent.putExtra(HilalPrefs.EXTRA_OPEN_DETAILS, true);

        PendingIntent pendingIntent = PendingIntent.getActivity(
                context,
                REQUEST_OPEN_DETAILS,
                launchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_root, pendingIntent);
        return views;
    }

    public static void scheduleNextMidnightRefresh(Context context) {
        try {
            Context appCtx = context.getApplicationContext();
            AlarmManager alarmManager = (AlarmManager) appCtx.getSystemService(Context.ALARM_SERVICE);
            if (alarmManager == null) return;

            Calendar next = Calendar.getInstance();
            next.add(Calendar.DAY_OF_MONTH, 1);
            next.set(Calendar.HOUR_OF_DAY, 0);
            next.set(Calendar.MINUTE, 1);
            next.set(Calendar.SECOND, 0);
            next.set(Calendar.MILLISECOND, 0);

            Intent refreshIntent = new Intent(appCtx, HilalDateWidgetProvider.class);
            refreshIntent.setAction(HilalPrefs.ACTION_REFRESH);
            PendingIntent pi = PendingIntent.getBroadcast(
                    appCtx,
                    REQUEST_MIDNIGHT_REFRESH,
                    refreshIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
            alarmManager.set(AlarmManager.RTC, next.getTimeInMillis(), pi);
        } catch (Throwable ignored) {
            // Non-fatal on restricted OEM power policies
        }
    }
}
