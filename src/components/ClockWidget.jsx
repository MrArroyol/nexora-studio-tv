import React from 'react';
import { formatDateSpanish, useSelfTickingTime } from './LiveClockText';

function getClockParts(date, use24h) {
  const rawHours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  const period = use24h ? '' : rawHours >= 12 ? 'P. M.' : 'A. M.';
  const displayHour = use24h ? rawHours : rawHours % 12 || 12;
  const hours = use24h ? String(displayHour).padStart(2, '0') : String(displayHour);
  return { rawHours, hours, minutes, seconds, period };
}

export function ClockDesignPreview({
  styleId = 'nexora-glass',
  now,
  use24h = false,
  showSeconds = true,
  dateShort = '',
  size = 'md',
}) {
  const { rawHours, hours, minutes, seconds, period } = getClockParts(now, use24h);
  const scaleClass =
    size === 'sm'
      ? 'scale-85'
      : size === 'lg'
        ? 'scale-115'
        : 'scale-100';

  // 1. Nexora Glass
  if (styleId === 'nexora-glass') {
    return (
      <div className={`origin-top-left ${scaleClass}`}>
        <div className="nexora-glass rounded-2xl px-4 py-2.5 shadow-2xl shadow-black/50 inline-flex flex-col">
          <div className="flex items-baseline gap-1.5 tabular-nums">
            <span className="text-3xl font-bold tracking-tight text-white">
              {hours}:{minutes}
            </span>
            {showSeconds && (
              <span
                className="text-base font-bold"
                style={{ color: 'var(--nexora-accent)' }}
              >
                :{seconds}
              </span>
            )}
            {period && <span className="text-xs font-semibold text-slate-300 ml-0.5 whitespace-nowrap">{period}</span>}
          </div>
          {dateShort && (
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-300/80 mt-0.5">
              {dateShort}
            </span>
          )}
        </div>
      </div>
    );
  }

  // 2. Analog Luxury SVG
  if (styleId === 'analog-luxury') {
    const secDeg = now.getSeconds() * 6;
    const minDeg = now.getMinutes() * 6 + now.getSeconds() * 0.1;
    const hrDeg = (rawHours % 12) * 30 + now.getMinutes() * 0.5;
    const dim = size === 'sm' ? 92 : size === 'lg' ? 142 : 116;

    return (
      <div className="inline-flex flex-col items-center gap-1">
        <svg
          width={dim}
          height={dim}
          viewBox="0 0 120 120"
          className="drop-shadow-[0_6px_18px_rgba(0,0,0,0.75)]"
        >
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="rgba(8, 14, 26, 0.72)"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="2.5"
          />
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            const isQuarter = i % 3 === 0;
            const r1 = isQuarter ? 42 : 45;
            const r2 = 49;
            return (
              <line
                key={i}
                x1={60 + Math.sin(angle) * r1}
                y1={60 - Math.cos(angle) * r1}
                x2={60 + Math.sin(angle) * r2}
                y2={60 - Math.cos(angle) * r2}
                stroke={isQuarter ? 'var(--nexora-accent)' : 'rgba(255,255,255,0.45)'}
                strokeWidth={isQuarter ? '2.5' : '1.4'}
                strokeLinecap="round"
              />
            );
          })}
          {/* Hour hand */}
          <line
            x1="60"
            y1="60"
            x2="60"
            y2="31"
            stroke="#ffffff"
            strokeWidth="3.8"
            strokeLinecap="round"
            transform={`rotate(${hrDeg} 60 60)`}
          />
          {/* Minute hand */}
          <line
            x1="60"
            y1="60"
            x2="60"
            y2="20"
            stroke="#e2e8f0"
            strokeWidth="2.4"
            strokeLinecap="round"
            transform={`rotate(${minDeg} 60 60)`}
          />
          {/* Second hand */}
          {showSeconds && (
            <line
              x1="60"
              y1="68"
              x2="60"
              y2="16"
              stroke="var(--nexora-accent)"
              strokeWidth="1.5"
              strokeLinecap="round"
              transform={`rotate(${secDeg} 60 60)`}
            />
          )}
          <circle cx="60" cy="60" r="3.5" fill="var(--nexora-accent)" />
        </svg>
        {dateShort && (
          <span className="rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white/90">
            {dateShort}
          </span>
        )}
      </div>
    );
  }

  // 3. Neon Digital LED
  if (styleId === 'neon-digital') {
    return (
      <div className={`origin-top-left ${scaleClass}`}>
        <div
          className="rounded-2xl bg-slate-950/75 px-4 py-2.5 border-2 shadow-2xl"
          style={{
            borderColor: 'var(--nexora-accent)',
            boxShadow: '0 0 22px rgb(var(--nexora-accent-rgb) / 0.35)',
          }}
        >
          <div
            className="flex items-baseline gap-1 font-mono font-black tracking-wider tabular-nums text-3xl"
            style={{
              color: 'var(--nexora-accent)',
              textShadow: '0 0 14px rgb(var(--nexora-accent-rgb) / 0.75)',
            }}
          >
            <span>{hours}</span>
            <span className="animate-pulse">:</span>
            <span>{minutes}</span>
            {showSeconds && <span className="text-lg opacity-85">:{seconds}</span>}
            {period && <span className="ml-1 text-xs font-bold text-white/85 whitespace-nowrap">{period}</span>}
          </div>
          {dateShort && (
            <p className="mt-0.5 text-center font-mono text-[10px] uppercase tracking-[0.24em] text-white/75">
              {dateShort}
            </p>
          )}
        </div>
      </div>
    );
  }

  // 4. Flip Retro
  if (styleId === 'flip-retro') {
    const padHr = hours.padStart(2, '0');
    return (
      <div className={`origin-top-left ${scaleClass}`}>
        <div className="inline-flex items-center gap-1.5">
          {[padHr, minutes, ...(showSeconds ? [seconds] : [])].map((seg, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <span className="text-xl font-black text-white/60">:</span>}
              <div className="relative overflow-hidden rounded-xl bg-gradient-to-b from-slate-800 to-slate-950 border border-white/15 px-3 py-2 shadow-xl">
                <span className="relative z-10 font-mono text-2xl font-extrabold text-white tabular-nums">
                  {seg}
                </span>
                <div className="pointer-events-none absolute inset-x-0 top-1/2 h-[1px] bg-black/70" />
              </div>
            </React.Fragment>
          ))}
          {period && (
            <span className="ml-1 rounded-lg bg-black/65 px-2 py-1 text-[10px] font-bold text-cyan-200 whitespace-nowrap">
              {period}
            </span>
          )}
        </div>
      </div>
    );
  }

  // 5. Minimal Cinema (100% transparent, zero box)
  if (styleId === 'minimal-cinema') {
    return (
      <div className={`origin-top-left ${scaleClass} bg-transparent`}>
        <div className="flex items-baseline gap-1.5 tabular-nums drop-shadow-[0_4px_14px_rgba(0,0,0,0.9)]">
          <span className="text-5xl font-extralight tracking-tight text-white leading-none">
            {hours}:{minutes}
          </span>
          {showSeconds && (
            <span
              className="text-xl font-light"
              style={{ color: 'var(--nexora-accent)' }}
            >
              {seconds}
            </span>
          )}
          {period && <span className="text-base font-light text-white/85 ml-0.5">{period}</span>}
        </div>
        {dateShort && (
          <p className="mt-1 text-xs font-medium uppercase tracking-[0.22em] text-white/80 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            {dateShort}
          </p>
        )}
      </div>
    );
  }

  // 6. Broadcast TV Badge
  return (
    <div className={`origin-top-left ${scaleClass}`}>
      <div className="inline-flex overflow-hidden rounded-xl border border-white/15 shadow-2xl shadow-black/60">
        <div
          className="flex flex-col items-center justify-center px-3 py-2 text-slate-950"
          style={{ backgroundColor: 'var(--nexora-accent)' }}
        >
          <span className="text-[9px] font-black uppercase tracking-widest leading-none">HORA</span>
          <span className="mt-0.5 text-[10px] font-extrabold uppercase">{dateShort || 'HOY'}</span>
        </div>
        <div className="flex items-baseline gap-1 bg-slate-950/90 px-3.5 py-2 tabular-nums">
          <span className="text-2xl font-black tracking-tight text-white">
            {hours}:{minutes}
          </span>
          {showSeconds && <span className="text-sm font-bold text-slate-300">:{seconds}</span>}
          {period && <span className="ml-1 text-[10px] font-bold text-cyan-300 whitespace-nowrap">{period}</span>}
        </div>
      </div>
    </div>
  );
}

export default React.memo(function ClockWidget({
  enabled,
  styleId = 'nexora-glass',
  position = 'top-left',
  size = 'md',
  opacity = 88,
  showSeconds = true,
  use24h = false,
}) {
  const now = useSelfTickingTime(showSeconds ? 1000 : 15000);
  if (!enabled) return null;

  const dateShort = formatDateSpanish(now).short;

  const posClass =
    position === 'top-right'
      ? 'top-16 right-5'
      : position === 'bottom-left'
        ? 'bottom-16 left-5'
        : position === 'bottom-right'
          ? 'bottom-16 right-5'
          : 'top-16 left-5';

  return (
    <div
      className={`pointer-events-none fixed z-30 transition-all duration-300 ${posClass}`}
      style={{ opacity: Math.min(1, Math.max(0.2, (Number(opacity) || 88) / 100)) }}
    >
      <ClockDesignPreview
        styleId={styleId}
        now={now}
        use24h={use24h}
        showSeconds={showSeconds}
        dateShort={dateShort}
        size={size}
      />
    </div>
  );
});
