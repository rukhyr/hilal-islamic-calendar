package com.hilalcalendar.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.widget.RemoteViews;

public class HilalTileWidgetProvider extends AppWidgetProvider {
    private static final int REQUEST_OPEN_DETAILS = 2401;

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int widgetId : appWidgetIds) {
            appWidgetManager.updateAppWidget(widgetId, buildViews(context));
        }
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
        }
    }

    public static void updateAllWidgets(Context context) {
        Context appCtx = context.getApplicationContext();
        AppWidgetManager manager = AppWidgetManager.getInstance(appCtx);
        int[] ids = manager.getAppWidgetIds(new ComponentName(appCtx, HilalTileWidgetProvider.class));
        if (ids != null && ids.length > 0) {
            RemoteViews views = buildViews(appCtx);
            for (int id : ids) {
                manager.updateAppWidget(id, views);
            }
        }
    }

    public static int getWidgetCount(Context context) {
        Context appCtx = context.getApplicationContext();
        AppWidgetManager manager = AppWidgetManager.getInstance(appCtx);
        int[] ids = manager.getAppWidgetIds(new ComponentName(appCtx, HilalTileWidgetProvider.class));
        return ids == null ? 0 : ids.length;
    }

    private static RemoteViews buildViews(Context context) {
        String lang = HilalPrefs.getLanguage(context);
        int offset = HilalPrefs.getMoonOffset(context);
        String numerals = HilalPrefs.getNumerals(context);
        boolean dark = HilalPrefs.isDarkTheme(context);

        HilalDateHelper.DateSnapshot snap = HilalDateHelper.getToday(offset);
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_hilal_tile);
        views.setTextViewText(R.id.tile_arabic, snap.getHijriMonthArabic());
        views.setTextViewText(R.id.tile_day, snap.getHijriDayText(numerals));
        views.setTextViewText(
                R.id.tile_month_year,
                snap.getHijriMonthName(lang) + " " + HilalDateHelper.formatDigits(snap.hYear, numerals)
        );
        views.setTextViewText(R.id.tile_gregorian, snap.getGregorianText(lang, numerals, true));

        if (dark) {
            views.setInt(R.id.tile_root, "setBackgroundResource", R.drawable.widget_bg_dark);
            views.setTextColor(R.id.tile_arabic, Color.parseColor("#E5C268"));
            views.setTextColor(R.id.tile_day, Color.parseColor("#F8E7AF"));
            views.setTextColor(R.id.tile_month_year, Color.parseColor("#FFFFFF"));
            views.setTextColor(R.id.tile_gregorian, Color.parseColor("#CFE0D8"));
        } else {
            views.setInt(R.id.tile_root, "setBackgroundResource", R.drawable.widget_bg_light);
            views.setTextColor(R.id.tile_arabic, Color.parseColor("#9A6E16"));
            views.setTextColor(R.id.tile_day, Color.parseColor("#065F46"));
            views.setTextColor(R.id.tile_month_year, Color.parseColor("#0D261D"));
            views.setTextColor(R.id.tile_gregorian, Color.parseColor("#4B6158"));
        }

        Intent launchIntent = new Intent(context, MainActivity.class);
        launchIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        launchIntent.putExtra(HilalPrefs.EXTRA_OPEN_DETAILS, true);
        PendingIntent pi = PendingIntent.getActivity(
                context,
                REQUEST_OPEN_DETAILS,
                launchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.tile_root, pi);
        return views;
    }
}
