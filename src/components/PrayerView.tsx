import { useEffect, useMemo, useState } from 'react';
import { Clock3, LocateFixed, MapPin, Moon, Sun, Sunrise, Sunset } from 'lucide-react';
import { CITY_PRESETS, getCityPreset } from '../data/cities.ts';
import { UI_STRINGS, formatDigits, type AppLanguage, type NumeralSystem } from '../data/i18n.ts';
import type { GregorianDate, HijriDate } from '../lib/hijri.ts';
import {
  PRAYER_METHODS,
  calculatePrayerTimes,
  formatMinutesTo12h,
  getNextPrayer,
  type AsrSchool,
  type PrayerMethodId,
} from '../lib/prayer.ts';
import type { CustomGpsLocation } from '../lib/storage.ts';
import { QiblaCard } from './QiblaCard.tsx';

interface PrayerViewProps {
  today: GregorianDate;
  hijriToday: HijriDate;
  language: AppLanguage;
  numerals: NumeralSystem;
  cityId: string;
  customLocation: CustomGpsLocation | null;
  prayerMethod: PrayerMethodId;
  asrSchool: AsrSchool;
  onChangeCity: (cityId: string) => void;
  onSetCustomLocation: (loc: CustomGpsLocation | null) => void;
  onChangeMethod: (method: PrayerMethodId) => void;
  onChangeAsr: (school: AsrSchool) => void;
}

export function PrayerView({
  today,
  hijriToday,
  language,
  numerals,
  cityId,
  customLocation,
  prayerMethod,
  asrSchool,
  onChangeCity,
  onSetCustomLocation,
  onChangeMethod,
  onChangeAsr,
}: PrayerViewProps) {
  const t = UI_STRINGS[language];
  const [nowSec, setNowSec] = useState(() => getNowSeconds());
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [loadingGps, setLoadingGps] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNowSec(getNowSeconds()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const activeCity = getCityPreset(cityId);
  const lat = customLocation ? customLocation.lat : activeCity.lat;
  const lng = customLocation ? customLocation.lng : activeCity.lng;
  const tzOffset = customLocation ? customLocation.timezoneOffsetHours : activeCity.timezoneOffsetHours;
  const locationLabel = customLocation
    ? customLocation.label
    : language === 'ur'
      ? `${activeCity.nameUr}، ${activeCity.countryUr}`
      : `${activeCity.nameEn}, ${activeCity.countryEn}`;

  const times = useMemo(
    () => calculatePrayerTimes(today, lat, lng, tzOffset, prayerMethod, asrSchool),
    [today, lat, lng, tzOffset, prayerMethod, asrSchool]
  );

  const nowMinutes = nowSec / 60;
  const next = getNextPrayer(times, Math.floor(nowMinutes));
  const targetSec =
    next.targetMinutes * 60 > nowSec
      ? next.targetMinutes * 60
      : next.targetMinutes * 60 + 86_400;
  const diffSec = Math.max(0, Math.floor(targetSec - nowSec));
  const cdH = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const cdM = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const cdS = String(diffSec % 60).padStart(2, '0');
  const isRamadan = hijriToday.month === 9;

  const rows: {
    id: 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
    label: string;
    minutes: number;
    icon: typeof Sun;
  }[] = [
    { id: 'fajr', label: isRamadan ? `${t.fajr} (${t.sehriEnd})` : t.fajr, minutes: times.fajr, icon: Sunrise },
    { id: 'sunrise', label: t.sunrise, minutes: times.sunrise, icon: Sun },
    { id: 'dhuhr', label: t.dhuhr, minutes: times.dhuhr, icon: Sun },
    { id: 'asr', label: t.asr, minutes: times.asr, icon: Sun },
    { id: 'maghrib', label: isRamadan ? `${t.maghrib} (${t.iftar})` : t.maghrib, minutes: times.maghrib, icon: Sunset },
    { id: 'isha', label: t.isha, minutes: times.isha, icon: Moon },
  ];

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus(t.gpsError);
      return;
    }
    setLoadingGps(true);
    setGpsStatus(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const tz = -new Date().getTimezoneOffset() / 60;
        onSetCustomLocation({
          lat: Number(pos.coords.latitude.toFixed(4)),
          lng: Number(pos.coords.longitude.toFixed(4)),
          timezoneOffsetHours: tz,
          label: `GPS (${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)})`,
        });
        setLoadingGps(false);
      },
      () => {
        setLoadingGps(false);
        setGpsStatus(t.gpsError);
      },
      { timeout: 10_000 }
    );
  };

  const nextLabel = rows.find((r) => r.id === next.id)?.label ?? t.fajr;

  return (
    <div className="animate-fade-rise space-y-4">
      {/* Next Prayer Countdown Hero */}
      <section className="islamic-hero rounded-3xl p-5 text-[#F6F1E4]">
        <div className="islamic-lattice-overlay" />
        <div className="relative flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C268]/35 bg-white/10 px-3 py-1 text-xs font-semibold text-[#F5E1A4]">
              <Clock3 className="h-3.5 w-3.5" />
              <span>{t.nextPrayer}</span>
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-white">{nextLabel}</h1>
            <p className="mt-1 flex items-center gap-1 text-xs text-[#CBE0D6]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#E5C268]" />
              <span className="truncate">{locationLabel}</span>
            </p>
          </div>

          <div className="shrink-0 text-end">
            <p
              dir="ltr"
              className="font-sans-num gold-text text-2xl font-extrabold leading-none tracking-tight sm:text-3xl"
            >
              {formatDigits(`${cdH}:${cdM}:${cdS}`, numerals)}
            </p>
            <p dir="ltr" className="font-sans-num mt-1.5 text-xs font-semibold text-[#D6E6DF]">
              {formatMinutesTo12h(next.targetMinutes)}
            </p>
          </div>
        </div>
      </section>

      {/* Prayer Times Table */}
      <section className="islamic-card rounded-3xl p-3.5">
        <div className="divide-y divide-[var(--border)]">
          {rows.map((row) => {
            const Icon = row.icon;
            const active = row.id === next.id;
            return (
              <div
                key={row.id}
                className={`flex min-h-[50px] items-center justify-between gap-3 rounded-2xl px-3 py-2 ${
                  active ? 'bg-[var(--primary-soft)]' : ''
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4.5 w-4.5 ${
                      active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                    }`}
                  />
                  <span
                    className={`text-sm ${
                      active ? 'font-extrabold text-[var(--primary)]' : 'font-semibold text-[var(--text)]'
                    }`}
                  >
                    {row.label}
                  </span>
                </div>
                <span
                  dir="ltr"
                  className={`font-sans-num text-sm font-bold ${
                    active ? 'text-[var(--primary)]' : 'text-[var(--text)]'
                  }`}
                >
                  {formatMinutesTo12h(row.minutes)}
                </span>
              </div>
            );
          })}
          <div className="flex min-h-[44px] items-center justify-between gap-3 px-3 py-2 text-xs text-[var(--text-muted)]">
            <span>{t.midnight}</span>
            <span dir="ltr" className="font-sans-num font-bold">
              {formatMinutesTo12h(times.midnight)}
            </span>
          </div>
        </div>
      </section>

      {/* Location & Method Controls */}
      <section className="islamic-card space-y-3.5 rounded-3xl p-4">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="city-select" className="text-sm font-bold text-[var(--text)]">
            {t.cityLabel}
          </label>
          <button
            type="button"
            onClick={handleUseGps}
            disabled={loadingGps}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--primary-soft)] px-3 text-xs font-bold text-[var(--primary)] disabled:opacity-60"
          >
            <LocateFixed className="h-3.5 w-3.5" />
            <span>{loadingGps ? '...' : t.useGps}</span>
          </button>
        </div>

        <select
          id="city-select"
          value={customLocation ? '__gps__' : cityId}
          onChange={(e) => {
            if (e.target.value !== '__gps__') {
              onSetCustomLocation(null);
              onChangeCity(e.target.value);
            }
          }}
          className="min-h-[46px] w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-sm font-semibold text-[var(--text)]"
        >
          {customLocation ? <option value="__gps__">{customLocation.label}</option> : null}
          {CITY_PRESETS.map((c) => (
            <option key={c.id} value={c.id}>
              {language === 'ur' ? `${c.nameUr} — ${c.countryUr}` : `${c.nameEn} — ${c.countryEn}`}
            </option>
          ))}
        </select>

        {gpsStatus ? <p className="text-xs text-[var(--danger)]">{gpsStatus}</p> : null}

        <div className="grid grid-cols-1 gap-3 border-t border-[var(--border)] pt-3 sm:grid-cols-2">
          <div>
            <label htmlFor="method-select" className="mb-1.5 block text-xs font-bold text-[var(--text-muted)]">
              {t.methodLabel}
            </label>
            <select
              id="method-select"
              value={prayerMethod}
              onChange={(e) => onChangeMethod(e.target.value as PrayerMethodId)}
              className="min-h-[44px] w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-xs font-bold text-[var(--text)]"
            >
              {(Object.keys(PRAYER_METHODS) as PrayerMethodId[]).map((id) => (
                <option key={id} value={id}>
                  {language === 'ur' ? PRAYER_METHODS[id].nameUr : PRAYER_METHODS[id].nameEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-bold text-[var(--text-muted)]">{t.asrLabel}</p>
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[var(--surface-subtle)] p-1">
              {(
                [
                  { id: 'hanafi', label: t.asrHanafi },
                  { id: 'standard', label: t.asrStandard },
                ] as const
              ).map((item) => {
                const active = asrSchool === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeAsr(item.id)}
                    className={`min-h-[36px] rounded-xl text-xs font-bold transition ${
                      active
                        ? 'bg-[var(--primary-btn)] text-[var(--primary-fg)]'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Qibla Compass */}
      <QiblaCard lat={lat} lng={lng} language={language} numerals={numerals} />
    </div>
  );
}

function getNowSeconds(): number {
  const now = new Date();
  return now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
}
