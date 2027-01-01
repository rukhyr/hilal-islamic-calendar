import { useEffect, useState } from 'react';
import { Compass, Navigation2 } from 'lucide-react';
import { UI_STRINGS, formatDigits, type AppLanguage, type NumeralSystem } from '../data/i18n.ts';
import { calculateDistanceToKaabaKm, calculateQiblaBearing } from '../lib/prayer.ts';

interface QiblaCardProps {
  lat: number;
  lng: number;
  language: AppLanguage;
  numerals: NumeralSystem;
}

interface OrientationEventWithWebkit extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

export function QiblaCard({ lat, lng, language, numerals }: QiblaCardProps) {
  const t = UI_STRINGS[language];
  const [heading, setHeading] = useState<number | null>(null);
  const [compassActive, setCompassActive] = useState(false);

  const bearing = Math.round(calculateQiblaBearing(lat, lng));
  const distanceKm = calculateDistanceToKaabaKm(lat, lng);

  useEffect(() => {
    if (!compassActive) return;

    const handleOrientation = (e: Event) => {
      const ev = e as OrientationEventWithWebkit;
      if (typeof ev.webkitCompassHeading === 'number' && Number.isFinite(ev.webkitCompassHeading)) {
        setHeading(ev.webkitCompassHeading);
      } else if (typeof ev.alpha === 'number' && Number.isFinite(ev.alpha)) {
        setHeading((360 - ev.alpha) % 360);
      }
    };

    const eventName =
      'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
    window.addEventListener(eventName, handleOrientation, true);
    return () => window.removeEventListener(eventName, handleOrientation, true);
  }, [compassActive]);

  const requestCompass = async () => {
    try {
      const DOE = DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      if (typeof DOE?.requestPermission === 'function') {
        const res = await DOE.requestPermission();
        if (res !== 'granted') return;
      }
      setCompassActive(true);
    } catch {
      setCompassActive(true);
    }
  };

  // Relative rotation so pointer aims straight toward Kaaba relative to phone heading
  const dialRotation = heading !== null ? -heading : 0;
  const pointerAngle = heading !== null ? ((bearing - heading) % 360 + 360) % 360 : bearing;
  const diffFromTop = Math.min(pointerAngle, 360 - pointerAngle);
  const isAligned = heading !== null && diffFromTop <= 5;

  return (
    <section className="islamic-card rounded-3xl p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Compass className="h-4.5 w-4.5 text-[var(--accent)]" />
          <h2 className="text-sm font-bold text-[var(--text)]">{t.qiblaTitle}</h2>
        </div>
        {isAligned ? (
          <span className="rounded-full bg-[var(--primary-btn)] px-2.5 py-0.5 text-[11px] font-bold text-white">
            {t.qiblaAligned}
          </span>
        ) : null}
      </div>

      {/* Compass Dial */}
      <div className="mt-4 flex flex-col items-center">
        <div
          className={`relative flex h-52 w-52 items-center justify-center rounded-full border-2 transition-colors ${
            isAligned
              ? 'border-[var(--primary)] bg-[var(--primary-soft)] shadow-lg'
              : 'border-[var(--border-strong)] bg-[var(--surface-elevated)]'
          }`}
        >
          {/* Rotating cardinal ring */}
          <svg
            viewBox="0 0 200 200"
            className="h-48 w-48 transition-transform duration-150"
            style={{ transform: `rotate(${dialRotation}deg)` }}
            aria-hidden="true"
          >
            <circle
              cx="100"
              cy="100"
              r="88"
              fill="none"
              stroke="var(--border-strong)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <text x="100" y="24" textAnchor="middle" fill="var(--accent)" fontSize="13" fontWeight="800">
              N
            </text>
            <text x="178" y="105" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontWeight="700">
              E
            </text>
            <text x="100" y="185" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontWeight="700">
              S
            </text>
            <text x="22" y="105" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontWeight="700">
              W
            </text>
          </svg>

          {/* Qibla Pointer Arrow */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center transition-transform duration-150"
            style={{ transform: `rotate(${pointerAngle}deg)` }}
          >
            <div className="flex h-36 flex-col items-center justify-start">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--primary-btn)] text-[#F8E7AF] shadow-md">
                <Navigation2 className="h-5 w-5 fill-current" />
              </div>
              <div className="h-10 w-1 rounded-full bg-[var(--accent-bright)]" />
            </div>
          </div>

          <div className="h-4 w-4 rounded-full border-2 border-[var(--surface)] bg-[var(--accent)] shadow" />
        </div>

        {/* Bearing & Distance stats */}
        <div className="mt-4 grid w-full grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-[var(--surface-subtle)] p-3 text-center">
            <p className="text-[11px] font-semibold text-[var(--text-muted)]">{t.qiblaAngle}</p>
            <p dir="ltr" className="font-sans-num mt-0.5 text-lg font-extrabold text-[var(--text)]">
              {formatDigits(bearing, numerals)}°
            </p>
          </div>
          <div className="rounded-2xl bg-[var(--surface-subtle)] p-3 text-center">
            <p className="text-[11px] font-semibold text-[var(--text-muted)]">{t.qiblaDistance}</p>
            <p className="font-sans-num mt-0.5 text-lg font-extrabold text-[var(--text)]">
              {formatDigits(distanceKm, numerals)}{' '}
              <span className="text-xs font-semibold text-[var(--text-muted)]">{t.qiblaKm}</span>
            </p>
          </div>
        </div>

        {!compassActive ? (
          <button
            type="button"
            onClick={() => void requestCompass()}
            className="mt-3 min-h-[44px] w-full rounded-2xl bg-[var(--primary-soft)] px-4 text-xs font-bold text-[var(--primary)] transition hover:opacity-90"
          >
            {t.qiblaEnableCompass}
          </button>
        ) : null}

        <p className="mt-2.5 text-center text-[11px] leading-relaxed text-[var(--text-muted)]">
          {t.qiblaManualHint}
        </p>
      </div>
    </section>
  );
}
