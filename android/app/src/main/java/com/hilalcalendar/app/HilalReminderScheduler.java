package com.hilalcalendar.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.icu.util.IslamicCalendar;
import android.os.Build;

import java.util.Calendar;
import java.util.TimeZone;

/**
 * Schedules quiet offline reminders over the next 21 days for Islamic events,
 * Ahl al-Bayt (AS) days, Jumu'ah, and Ayyam al-Beed using AlarmManager.
 * No third-party plugins or restricted SCHEDULE_EXACT_ALARM permission required.
 */
public final class HilalReminderScheduler {
    private static final int MAX_SLOTS = 42;
    private static final int BASE_REQUEST_CODE = 4200;

    private HilalReminderScheduler() {}

    public static void scheduleUpcoming(Context context) {
        Context appCtx = context.getApplicationContext();
        AlarmManager am = (AlarmManager) appCtx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;

        cancelAll(appCtx, am);
        if (!HilalPrefs.isRemindersEnabled(appCtx) || !HilalStatusNotification.hasPermission(appCtx)) {
            return;
        }

        String lang = HilalPrefs.getLanguage(appCtx);
        boolean en = "en".equals(lang);
        int offset = HilalPrefs.getMoonOffset(appCtx);
        String numerals = HilalPrefs.getNumerals(appCtx);
        boolean dayBefore = HilalPrefs.isRemindDayBefore(appCtx);
        boolean sameDay = HilalPrefs.isRemindSameDay(appCtx);
        boolean jumuah = HilalPrefs.isRemindJumuah(appCtx);
        boolean ayyam = HilalPrefs.isRemindAyyamAlBeed(appCtx);

        long nowMs = System.currentTimeMillis();
        int slot = 0;

        for (int delta = 0; delta <= 21 && slot < MAX_SLOTS; delta++) {
            Calendar target = Calendar.getInstance();
            target.add(Calendar.DAY_OF_MONTH, delta);
            int gy = target.get(Calendar.YEAR);
            int gm = target.get(Calendar.MONTH) + 1;
            int gd = target.get(Calendar.DAY_OF_MONTH);
            int wd = target.get(Calendar.DAY_OF_WEEK) - 1;

            int[] h = hijriForGregorian(gy, gm, gd, offset);
            String eventTitle = HilalDateHelper.getEventTitle(h[1], h[2], lang);
            String summary = buildDaySummary(eventTitle, h[2], wd, en, jumuah, ayyam);
            if (summary == null) continue;

            HilalDateHelper.DateSnapshot snap = new HilalDateHelper.DateSnapshot(gy, gm, gd, wd, h[0], h[1], h[2]);
            String dateLabel = snap.getHijriFullText(lang, numerals);

            if (sameDay && slot < MAX_SLOTS) {
                Calendar morning = (Calendar) target.clone();
                morning.set(Calendar.HOUR_OF_DAY, 8);
                morning.set(Calendar.MINUTE, 0);
                morning.set(Calendar.SECOND, 0);
                if (morning.getTimeInMillis() > nowMs + 10_000L) {
                    scheduleOne(appCtx, am, slot++, morning.getTimeInMillis(),
                            summary,
                            en ? "Today: " + dateLabel : "آج: " + dateLabel);
                }
            }

            if (dayBefore && delta >= 1 && slot < MAX_SLOTS && eventTitle != null) {
                Calendar eve = (Calendar) target.clone();
                eve.add(Calendar.DAY_OF_MONTH, -1);
                eve.set(Calendar.HOUR_OF_DAY, 20);
                eve.set(Calendar.MINUTE, 0);
                eve.set(Calendar.SECOND, 0);
                if (eve.getTimeInMillis() > nowMs + 10_000L) {
                    scheduleOne(appCtx, am, slot++, eve.getTimeInMillis(),
                            en ? "Tomorrow: " + eventTitle : "کل: " + eventTitle,
                            dateLabel);
                }
            }
        }
    }

    public static void sendTestReminder(Context context) {
        String lang = HilalPrefs.getLanguage(context);
        boolean en = "en".equals(lang);
        int offset = HilalPrefs.getMoonOffset(context);
        String numerals = HilalPrefs.getNumerals(context);
        HilalDateHelper.DateSnapshot snap = HilalDateHelper.getToday(offset);
        String title = en ? "Hilal Calendar Reminder" : "ہلال کیلنڈر یاد دہانی";
        String body = en
                ? "Reminders are active! Today is " + snap.getHijriFullText(lang, numerals)
                : "یاد دہانیاں فعال ہیں! آج " + snap.getHijriFullText(lang, numerals) + " ہے۔";
        HilalReminderReceiver.showNotification(context, title, body, 3999);
    }

    private static String buildDaySummary(
            String eventTitle,
            int hijriDay,
            int weekday,
            boolean en,
            boolean includeJumuah,
            boolean includeAyyam
    ) {
        if (eventTitle != null) return eventTitle;
        if (includeAyyam && (hijriDay == 13 || hijriDay == 14 || hijriDay == 15)) {
            return en ? "Ayyam al-Beed (Recommended Fast)" : "ایامِ بیض (مستحب روزہ)";
        }
        if (includeJumuah && weekday == 5) {
            return en ? "Jumu’ah Mubarak" : "جمعۃ المبارک";
        }
        return null;
    }

    private static void scheduleOne(
            Context ctx,
            AlarmManager am,
            int slot,
            long triggerAtMs,
            String title,
            String body
    ) {
        Intent intent = new Intent(ctx, HilalReminderReceiver.class);
        intent.setAction(HilalPrefs.ACTION_REMINDER);
        intent.putExtra(HilalReminderReceiver.EXTRA_TITLE, title);
        intent.putExtra(HilalReminderReceiver.EXTRA_BODY, body);
        intent.putExtra(HilalReminderReceiver.EXTRA_NOTIF_ID, BASE_REQUEST_CODE + slot);

        PendingIntent pi = PendingIntent.getBroadcast(
                ctx,
                BASE_REQUEST_CODE + slot,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        try {
            am.set(AlarmManager.RTC_WAKEUP, triggerAtMs, pi);
        } catch (Throwable ignored) {
            // OEM restriction; non-fatal
        }
    }

    private static void cancelAll(Context ctx, AlarmManager am) {
        for (int i = 0; i < MAX_SLOTS; i++) {
            Intent intent = new Intent(ctx, HilalReminderReceiver.class);
            intent.setAction(HilalPrefs.ACTION_REMINDER);
            PendingIntent pi = PendingIntent.getBroadcast(
                    ctx,
                    BASE_REQUEST_CODE + i,
                    intent,
                    PendingIntent.FLAG_NO_CREATE | PendingIntent.FLAG_IMMUTABLE
            );
            if (pi != null) {
                am.cancel(pi);
                pi.cancel();
            }
        }
    }

    private static int[] hijriForGregorian(int gy, int gm, int gd, int offsetDays) {
        Calendar utcNoon = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
        utcNoon.clear();
        utcNoon.set(gy, gm - 1, gd, 12, 0, 0);
        utcNoon.add(Calendar.DAY_OF_MONTH, Math.max(-2, Math.min(2, offsetDays)));

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            try {
                IslamicCalendar ic = new IslamicCalendar(android.icu.util.TimeZone.getTimeZone("UTC"));
                ic.setCalculationType(IslamicCalendar.CalculationType.ISLAMIC_UMALQURA);
                ic.setTimeInMillis(utcNoon.getTimeInMillis());
                return new int[]{
                        ic.get(IslamicCalendar.YEAR),
                        ic.get(IslamicCalendar.MONTH) + 1,
                        ic.get(IslamicCalendar.DAY_OF_MONTH)
                };
            } catch (Throwable ignored) {
                // fallback
            }
        }
        HilalDateHelper.DateSnapshot snap = HilalDateHelper.getToday(offsetDays);
        return new int[]{snap.hYear, snap.hMonth, snap.hDay};
    }
}
