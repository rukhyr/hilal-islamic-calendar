import { Capacitor, registerPlugin } from '@capacitor/core';
import type { AppLanguage, NumeralSystem } from '../data/i18n.ts';

export interface NativeWidgetStatus {
  statusBarEnabled: boolean;
  notificationPermissionGranted: boolean;
  canPinWidget: boolean;
  widgetCount: number;
}

interface HilalNativePluginInterface {
  syncWidgetAndNotification(options: {
    language: AppLanguage;
    moonOffset: number;
    numerals: NumeralSystem;
    theme: 'dark' | 'light';
    statusBarEnabled: boolean;
  }): Promise<NativeWidgetStatus>;
  getStatus(): Promise<NativeWidgetStatus>;
  requestNotificationPermission(): Promise<NativeWidgetStatus & { granted: boolean }>;
  pinWidget(): Promise<{ supported: boolean; requested: boolean }>;
  consumeLaunchIntent(): Promise<{ openDetails: boolean }>;
}

const HilalNative = registerPlugin<HilalNativePluginInterface>('HilalNative');

export function isAndroidNative(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export async function syncNativeWidgetAndStatus(options: {
  language: AppLanguage;
  moonOffset: number;
  numerals: NumeralSystem;
  theme: 'dark' | 'light';
  statusBarEnabled: boolean;
}): Promise<NativeWidgetStatus | null> {
  if (!isAndroidNative()) return null;
  try {
    return await HilalNative.syncWidgetAndNotification(options);
  } catch {
    return null;
  }
}

export async function getNativeWidgetStatus(): Promise<NativeWidgetStatus | null> {
  if (!isAndroidNative()) return null;
  try {
    return await HilalNative.getStatus();
  } catch {
    return null;
  }
}

export async function requestStatusBarPermission(): Promise<(NativeWidgetStatus & { granted: boolean }) | null> {
  if (!isAndroidNative()) return null;
  try {
    return await HilalNative.requestNotificationPermission();
  } catch {
    return null;
  }
}

export async function requestPinHomeWidget(): Promise<{ supported: boolean; requested: boolean }> {
  if (!isAndroidNative()) {
    return { supported: false, requested: false };
  }
  try {
    return await HilalNative.pinWidget();
  } catch {
    return { supported: false, requested: false };
  }
}

export async function consumeNativeLaunchDetails(): Promise<boolean> {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('details') === 'today') {
      return true;
    }
  }
  if (!isAndroidNative()) return false;
  try {
    const res = await HilalNative.consumeLaunchIntent();
    return Boolean(res?.openDetails);
  } catch {
    return false;
  }
}
