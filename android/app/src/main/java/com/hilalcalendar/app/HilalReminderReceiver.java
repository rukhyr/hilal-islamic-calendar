package com.hilalcalendar.app;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.os.Build;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

public class HilalReminderReceiver extends BroadcastReceiver {
    public static final String CHANNEL_ID = "hilal_event_reminders";
    public static final String EXTRA_TITLE = "title";
    public static final String EXTRA_BODY = "body";
    public static final String EXTRA_NOTIF_ID = "notifId";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null) return;
        if (Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())) {
            HilalReminderScheduler.scheduleUpcoming(context);
            return;
        }
        String title = intent.getStringExtra(EXTRA_TITLE);
        String body = intent.getStringExtra(EXTRA_BODY);
        int notifId = intent.getIntExtra(EXTRA_NOTIF_ID, 3100);
        if (title == null || title.isEmpty()) return;
        showNotification(context, title, body == null ? "" : body, notifId);
        HilalReminderScheduler.scheduleUpcoming(context);
    }

    public static void ensureChannel(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        String lang = HilalPrefs.getLanguage(context);
        String name = "en".equals(lang) ? "Islamic Event Reminders" : "اسلامی ایام کی یاد دہانیاں";
        String desc = "en".equals(lang)
                ? "Alerts for Islamic dates, Ahl al-Bayt (AS) days, Jumu’ah, and Ayyam al-Beed."
                : "اہلِ بیتؑ کے ایام، تہوار، جمعہ اور ایامِ بیض کی یاد دہانیاں۔";
        NotificationChannel channel = new NotificationChannel(CHANNEL_ID, name, NotificationManager.IMPORTANCE_DEFAULT);
        channel.setDescription(desc);
        nm.createNotificationChannel(channel);
    }

    public static void showNotification(Context context, String title, String body, int notifId) {
        if (!HilalStatusNotification.hasPermission(context)) return;
        ensureChannel(context);

        Intent openIntent = new Intent(context, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        openIntent.putExtra(HilalPrefs.EXTRA_OPEN_DETAILS, true);
        PendingIntent contentIntent = PendingIntent.getActivity(
                context,
                notifId,
                openIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_stat_hilal)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                .setContentIntent(contentIntent)
                .setAutoCancel(true)
                .setPriority(NotificationCompat.PRIORITY_DEFAULT)
                .setColor(Color.parseColor("#065F46"));

        try {
            NotificationManagerCompat.from(context).notify(notifId, builder.build());
        } catch (SecurityException ignored) {
            // Permission revoked
        }
    }
}
