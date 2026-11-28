import React from 'react';
import {
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSun,
  LayoutGrid,
  Megaphone,
  SlidersHorizontal,
  Snowflake,
  Sun,
  Volume2,
  VolumeX,
  Wifi,
} from 'lucide-react';
import { LAYOUT_OPTIONS } from '../data/defaults';

function WeatherGlyph({ icon }) {
  const cls = 'h-4 w-4 text-amber-300 shrink-0';
  if (icon === 'cloud-sun') return <CloudSun className={cls} />;
  if (icon === 'cloud') return <Cloud className="h-4 w-4 text-slate-300 shrink-0" />;
  if (icon === 'rain') return <CloudRain className="h-4 w-4 text-sky-300 shrink-0" />;
  if (icon === 'snow') return <Snowflake className="h-4 w-4 text-cyan-200 shrink-0" />;
  if (icon === 'storm') return <CloudLightning className="h-4 w-4 text-amber-400 shrink-0" />;
  return <Sun className={cls} />;
}

export default function TopNexoraBar({
  businessName,
  logoSrc,
  clockText,
  dateShort,
  weather,
  wifiName,
  layout,
  audioMode,
  takeoverActive,
  onCycleLayout,
  onCycleAudio,
  onTriggerTakeover,
  onOpenControlCenter,
}) {
  const currentLayout = LAYOUT_OPTIONS.find((l) => l.id === layout) || LAYOUT_OPTIONS[0];

  return (
    <header className="flex min-h-14 w-full shrink-0 items-center justify-between gap-3 px-1">
      {/* Left: Large Transparent Brand Logo + Live Weather */}
      <div className="flex items-center gap-3 min-w-0">
        {logoSrc ? (
          <div className="flex items-center gap-3 min-w-0 px-1">
            <img
              src={logoSrc}
              alt={businessName}
              className="h-12 max-w-[190px] w-auto object-contain bg-transparent drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]"
            />
            <span className="hidden sm:inline truncate text-xs font-extrabold uppercase tracking-[0.18em] text-white/85 drop-shadow">
              {businessName}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 rounded-full nexora-pill px-3.5 py-1.5 min-w-0">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: 'var(--nexora-accent)' }}
            />
            <span className="truncate text-xs font-extrabold uppercase tracking-[0.18em] text-white">
              {businessName}
            </span>
          </div>
        )}

        {weather && (
          <div className="hidden lg:flex items-center gap-2 rounded-full nexora-pill px-3.5 py-1.5 text-xs text-slate-200">
            <WeatherGlyph icon={weather.icon} />
            <span className="font-semibold text-white">{weather.city}</span>
            <span className="font-bold text-cyan-200">{weather.temp}°</span>
            <span className="text-slate-400">· {weather.condition}</span>
          </div>
        )}
      </div>

      {/* Right: Quick Controls + Clock + Nexora Ajustes Pill */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onCycleLayout}
          title="Cambiar diseño de pantalla (tecla L)"
          className="inline-flex items-center gap-1.5 rounded-full nexora-pill px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/15 transition"
        >
          <LayoutGrid className="h-3.5 w-3.5 text-cyan-300" />
          <span>{currentLayout.short}</span>
        </button>

        <button
          type="button"
          onClick={onCycleAudio}
          title="Cambiar audio TV / Promo / Silencio (tecla M)"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-full nexora-pill px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15 transition"
        >
          {audioMode === 'muted' ? (
            <VolumeX className="h-3.5 w-3.5 text-rose-300" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-cyan-300" />
          )}
          <span>
            {audioMode === 'tv' ? 'Audio TV' : audioMode === 'promo' ? 'Audio Promo' : 'Silencio'}
          </span>
        </button>

        <button
          type="button"
          onClick={onTriggerTakeover}
          title="Lanzar anuncio a pantalla completa (tecla P)"
          className={`hidden md:inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
            takeoverActive
              ? 'bg-amber-400 text-slate-950'
              : 'nexora-pill text-white hover:bg-white/15'
          }`}
        >
          <Megaphone className="h-3.5 w-3.5" />
          <span>{takeoverActive ? 'Promo Activa' : 'Destacar Promo'}</span>
        </button>

        {wifiName && (
          <div className="hidden xl:flex items-center gap-1.5 rounded-full nexora-pill px-3 py-1.5 text-xs text-slate-200">
            <Wifi className="h-3.5 w-3.5 text-cyan-300" />
            <span className="max-w-[120px] truncate">{wifiName}</span>
          </div>
        )}

        <div className="flex items-center gap-2 rounded-full nexora-pill px-3.5 py-1.5">
          <span className="hidden md:inline text-[11px] uppercase tracking-wide text-slate-300">
            {dateShort}
          </span>
          <span className="text-sm font-bold tracking-tight text-white tabular-nums">
            {clockText}
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenControlCenter}
          title="Abrir Centro de Control Nexora (tecla C)"
          className="inline-flex items-center gap-1.5 rounded-full bg-white text-slate-950 px-4 py-1.5 text-xs font-bold shadow-lg shadow-black/30 hover:bg-cyan-200 transition"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>Ajustes</span>
        </button>
      </div>
    </header>
  );
}
