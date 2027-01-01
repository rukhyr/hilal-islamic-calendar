package com.hilalcalendar.app;

import android.content.Intent;
import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(HilalNativePlugin.class);
        super.onCreate(savedInstanceState);
        HilalDateWidgetProvider.updateAllWidgets(this);
        HilalStripWidgetProvider.updateAllWidgets(this);
        HilalTileWidgetProvider.updateAllWidgets(this);
        HilalDateWidgetProvider.scheduleNextMidnightRefresh(this);
        HilalStatusNotification.refreshIfEnabled(this);
        HilalReminderScheduler.scheduleUpcoming(this);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (intent != null && intent.getBooleanExtra(HilalPrefs.EXTRA_OPEN_DETAILS, false)) {
            intent.removeExtra(HilalPrefs.EXTRA_OPEN_DETAILS);
            if (this.bridge != null) {
                this.bridge.triggerWindowJSEvent("hilalOpenDetails");
            }
        }
    }
}
