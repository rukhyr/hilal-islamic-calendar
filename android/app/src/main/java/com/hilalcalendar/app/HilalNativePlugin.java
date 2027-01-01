package com.hilalcalendar.app;

import android.Manifest;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(
        name = "HilalNative",
        permissions = {
                @Permission(
                        alias = "notifications",
                        strings = { Manifest.permission.POST_NOTIFICATIONS }
                )
        }
)
public class HilalNativePlugin extends Plugin {

    @PluginMethod
    public void syncWidgetAndNotification(PluginCall call) {
        Context ctx = getContext();
        String language = call.getString("language", HilalPrefs.getLanguage(ctx));
        int moonOffset = call.getInt("moonOffset", HilalPrefs.getMoonOffset(ctx));
        String numerals = call.getString("numerals", HilalPrefs.getNumerals(ctx));
        String theme = call.getString("theme", HilalPrefs.isDarkTheme(ctx) ? "dark" : "light");
        boolean statusBarEnabled = call.getBoolean("statusBarEnabled", HilalPrefs.isStatusBarEnabled(ctx));

        HilalPrefs.save(ctx, language, moonOffset, numerals, theme, statusBarEnabled);
        HilalDateWidgetProvider.updateAllWidgets(ctx);
        HilalDateWidgetProvider.scheduleNextMidnightRefresh(ctx);
        HilalStatusNotification.refreshIfEnabled(ctx);

        call.resolve(buildStatusObject(ctx));
    }

    @PluginMethod
    public void getStatus(PluginCall call) {
        call.resolve(buildStatusObject(getContext()));
    }

    @PluginMethod
    public void requestNotificationPermission(PluginCall call) {
        Context ctx = getContext();
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU || HilalStatusNotification.hasPermission(ctx)) {
            HilalPrefs.setStatusBarEnabled(ctx, true);
            HilalStatusNotification.refreshIfEnabled(ctx);
            JSObject out = buildStatusObject(ctx);
            out.put("granted", HilalStatusNotification.hasPermission(ctx));
            call.resolve(out);
            return;
        }
        requestPermissionForAlias("notifications", call, "onNotificationsPermissionResult");
    }

    @PermissionCallback
    private void onNotificationsPermissionResult(PluginCall call) {
        Context ctx = getContext();
        boolean granted = getPermissionState("notifications") == PermissionState.GRANTED
                || HilalStatusNotification.hasPermission(ctx);
        if (granted) {
            HilalPrefs.setStatusBarEnabled(ctx, true);
            HilalStatusNotification.show(ctx);
        } else {
            HilalPrefs.setStatusBarEnabled(ctx, false);
            HilalStatusNotification.cancel(ctx);
        }
        JSObject out = buildStatusObject(ctx);
        out.put("granted", granted);
        call.resolve(out);
    }

    @PluginMethod
    public void pinWidget(PluginCall call) {
        Context ctx = getContext();
        JSObject out = new JSObject();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            AppWidgetManager manager = AppWidgetManager.getInstance(ctx);
            if (manager != null && manager.isRequestPinAppWidgetSupported()) {
                ComponentName provider = new ComponentName(ctx, HilalDateWidgetProvider.class);
                boolean requested = manager.requestPinAppWidget(provider, null, null);
                out.put("supported", true);
                out.put("requested", requested);
                call.resolve(out);
                return;
            }
        }
        out.put("supported", false);
        out.put("requested", false);
        call.resolve(out);
    }

    @PluginMethod
    public void consumeLaunchIntent(PluginCall call) {
        boolean openDetails = false;
        if (getActivity() != null && getActivity().getIntent() != null) {
            Intent intent = getActivity().getIntent();
            if (intent.getBooleanExtra(HilalPrefs.EXTRA_OPEN_DETAILS, false)) {
                openDetails = true;
                intent.removeExtra(HilalPrefs.EXTRA_OPEN_DETAILS);
            }
        }
        JSObject out = new JSObject();
        out.put("openDetails", openDetails);
        call.resolve(out);
    }

    private JSObject buildStatusObject(Context ctx) {
        boolean canPin = false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            AppWidgetManager manager = AppWidgetManager.getInstance(ctx);
            canPin = manager != null && manager.isRequestPinAppWidgetSupported();
        }
        JSObject out = new JSObject();
        out.put("statusBarEnabled", HilalPrefs.isStatusBarEnabled(ctx));
        out.put("notificationPermissionGranted", HilalStatusNotification.hasPermission(ctx));
        out.put("canPinWidget", canPin);
        out.put("widgetCount", HilalDateWidgetProvider.getWidgetCount(ctx));
        return out;
    }
}
