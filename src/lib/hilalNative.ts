import { Capacitor, registerPlugin } from '@capacitor/core';
import type { AppLanguage, NumeralSystem } from '../data/i18n.ts';

export interface NativeWidgetStatus {
  statusBarEnabled: boolean;
  notificationPermissionGranted: boolean;
  canPinWidget: boolean;
  widgetCount: number;
}

export interface NativeSyncOptions {
  language: AppLanguage;
  moonOffset: number;
  numerals: NumeralSystem;
  theme: 'dark' | 'light';
  statusBarEnabled: boolean;
  remindersEnabled: boolean;
  remindDayBefore: boolean;
  remindSameDay: boolean;
  remindJumuah: boolean;
  remindAyyamAlBeed: boolean;
}

interface HilalNativePluginInterface {
  syncWidgetAndNotification(options: NativeSyncOptions): Promise<NativeWidgetStatus>;
  getStatus(): Promise<NativeWidgetStatus>;
  requestNotificationPermission(): Promise<NativeWidgetStatus & { granted: boolean }>;
  pinWidget(): Promise<{ supported: boolean; requested: boolean }>;
  consumeLaunchIntent(): Promise<{ openDetails: boolean }>;
  sendTestReminder(): Promise<{ sent: boolean }>;
  openAppInfoSettings(): Promise<{ opened: boolean }>;
}

const HilalNative = registerPlugin<HilalNativePluginInterface>('HilalNative');

export function isAndroidNative(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export async function syncNativeWidgetAndStatus(
  options: NativeSyncOptions
): Promise<NativeWidgetStatus | null> {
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

export async function sendNativeTestReminder(): Promise<boolean> {
  if (!isAndroidNative()) return false;
  try {
    const res = await HilalNative.sendTestReminder();
    return Boolean(res?.sent);
  } catch {
    return false;
  }
}

export async function openNativeAppInfo(): Promise<boolean> {
  if (!isAndroidNative()) return false;
  try {
    const res = await HilalNative.openAppInfoSettings();
    return Boolean(res?.opened);
  } catch {
    return false;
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
