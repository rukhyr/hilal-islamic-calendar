package com.hilalcalendar.app;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.os.Build;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import androidx.core.graphics.drawable.IconCompat;

/**
 * Persistent low-priority status-bar notification showing today's Hijri day numeral
 * right alongside the system clock & icons, with full details in the shade.
 * Tapping it launches Hilal Calendar directly into Today's Date Details view.
 */
public final class HilalStatusNotification {
    public static final String CHANNEL_ID = "hilal_islamic_date_status";
    private static final int NOTIFICATION_ID = 1448;
    private static final int REQUEST_OPEN_DETAILS = 2201;

    private HilalStatusNotification() {}

    public static boolean hasPermission(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            return NotificationManagerCompat.from(context).areNotificationsEnabled();
        }
        return ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS)
                == PackageManager.PERMISSION_GRANTED;
    }

    public static void ensureChannel(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        String lang = HilalPrefs.getLanguage(context);
        String name = "en".equals(lang) ? "Islamic Date Status Bar" : "اسٹیٹس بار اسلامی تاریخ";
        String desc = "en".equals(lang)
                ? "Quietly shows today's Hijri date next to the clock and opens details on tap."
                : "اوپر اسٹیٹس بار میں آج کی ہجری تاریخ دکھاتا ہے اور ٹیپ کرنے پر تفصیل کھولتا ہے۔";

        NotificationChannel channel = new NotificationChannel(CHANNEL_ID, name, NotificationManager.IMPORTANCE_LOW);
        channel.setDescription(desc);
        channel.setShowBadge(false);
        channel.enableLights(false);
        channel.enableVibration(false);
        channel.setSound(null, null);
        channel.setLockscreenVisibility(NotificationCompat.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(channel);
    }

    public static void refreshIfEnabled(Context context) {
        Context appCtx = context.getApplicationContext();
        if (!HilalPrefs.isStatusBarEnabled(appCtx)) {
            cancel(appCtx);
            return;
        }
        if (!hasPermission(appCtx)) {
            return;
        }
        show(appCtx);
    }

    public static void show(Context context) {
        Context appCtx = context.getApplicationContext();
        if (!hasPermission(appCtx)) return;
        ensureChannel(appCtx);

        String lang = HilalPrefs.getLanguage(appCtx);
        int offset = HilalPrefs.getMoonOffset(appCtx);
        String numerals = HilalPrefs.getNumerals(appCtx);
        HilalDateHelper.DateSnapshot snap = HilalDateHelper.getToday(offset);

        String title = snap.getHijriFullText(lang, numerals);
        String gregorian = snap.getGregorianText(lang, numerals, false);
        String badge = snap.getBadgeText(lang);
        String compactText = gregorian + " • " + badge;
        String bigText = snap.getHijriMonthArabic() + "\n" + gregorian + " • " + badge;

        Intent openIntent = new Intent(appCtx, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        openIntent.putExtra(HilalPrefs.EXTRA_OPEN_DETAILS, true);
        PendingIntent contentIntent = PendingIntent.getActivity(
                appCtx,
                REQUEST_OPEN_DETAILS,
                openIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        IconCompat smallIcon = createDayNumberIcon(String.valueOf(snap.hDay));
        NotificationCompat.Builder builder = new NotificationCompat.Builder(appCtx, CHANNEL_ID)
                .setSmallIcon(smallIcon)
                .setContentTitle(title)
                .setContentText(compactText)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(bigText))
                .setContentIntent(contentIntent)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setSilent(true)
                .setShowWhen(false)
                .setCategory(NotificationCompat.CATEGORY_STATUS)
                .setPriority(NotificationCompat.PRIORITY_LOW)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setColor(Color.parseColor("#065F46"));

        try {
            NotificationManagerCompat.from(appCtx).notify(NOTIFICATION_ID, builder.build());
        } catch (SecurityException ignored) {
            // Permission revoked between check and notify
        }
    }

    public static void cancel(Context context) {
        NotificationManagerCompat.from(context.getApplicationContext()).cancel(NOTIFICATION_ID);
    }

    private static IconCompat createDayNumberIcon(String dayText) {
        int size = 96;
        Bitmap bitmap = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bitmap);

        // Crisp monochrome outline pill so Android status bar tints it sharply on light & dark bars
        Paint borderPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        borderPaint.setColor(Color.WHITE);
        borderPaint.setStyle(Paint.Style.STROKE);
        borderPaint.setStrokeWidth(7f);
        RectF rect = new RectF(8f, 10f, size - 8f, size - 10f);
        canvas.drawRoundRect(rect, 20f, 20f, borderPaint);

        Paint textPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        textPaint.setColor(Color.WHITE);
        textPaint.setTextAlign(Paint.Align.CENTER);
        textPaint.setTypeface(Typeface.create(Typeface.DEFAULT, Typeface.BOLD));
        textPaint.setTextSize(dayText.length() == 1 ? 52f : 44f);

        Paint.FontMetrics fm = textPaint.getFontMetrics();
        float baseline = (size / 2f) - ((fm.ascent + fm.descent) / 2f);
        canvas.drawText(dayText, size / 2f, baseline, textPaint);

        return IconCompat.createWithBitmap(bitmap);
    }
}
