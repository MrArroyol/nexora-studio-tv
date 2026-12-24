import React from 'react';
import {
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSun,
  Coffee,
  LayoutGrid,
  Megaphone,
  SlidersHorizontal,
  Snowflake,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  Wifi,
} from 'lucide-react';
import { LAYOUT_OPTIONS } from '../data/defaults';
import LiveClockText from './LiveClockText';

function WeatherGlyph({ icon }) {
  const cls = 'h-4 w-4 text-amber-300 shrink-0';
  if (icon === 'cloud-sun') return <CloudSun className={cls} />;
  if (icon === 'cloud') return <Cloud className="h-4 w-4 text-slate-300 shrink-0" />;
  if (icon === 'rain') return <CloudRain className="h-4 w-4 text-sky-300 shrink-0" />;
  if (icon === 'snow') return <Snowflake className="h-4 w-4 text-cyan-200 shrink-0" />;
  if (icon === 'storm') return <CloudLightning className="h-4 w-4 text-amber-400 shrink-0" />;
  return <Sun className={cls} />;
}

export default React.memo(function TopNexoraBar({
  businessName,
  logoSrc,
  use24h,
  weather,
  wifiName,
  layout,
  audioMode,
  takeoverActive,
  styleVariant = 'cafe-minimal',
  christmasModeEnabled = false,
  christmasShowGreeting = true,
  christmasGreetingText = '¡Feliz Navidad!',
  onCycleLayout,
  onCycleAudio,
  onTriggerTakeover,
  onOpenControlCenter,
}) {
  const currentLayout = LAYOUT_OPTIONS.find((l) => l.id === layout) || LAYOUT_OPTIONS[0];

  const showXmasGreeting = Boolean(christmasModeEnabled && christmasShowGreeting);
  const greetingLabel = (christmasGreetingText || '¡Feliz Navidad!').trim() || '¡Feliz Navidad!';

  // MODERN TRANSPARENT MINIMALIST CAFÉ HEADER (default!)
  if (styleVariant !== 'studio-full') {
    return (
      <header
        data-topbar-style="cafe-minimal"
        className="pointer-events-none fixed inset-x-0 top-0 z-30 cafe-topbar-fade flex items-center justify-between gap-3 px-4 py-2.5 md:px-6 md:py-3"
      >
        {/* Left: Airy Transparent Brand Identity (Café aesthetic + subtle Christmas accent when active) */}
        <div className="pointer-events-auto flex items-center gap-2 min-w-0">
          {logoSrc ? (
            <div className="flex items-center gap-2.5 rounded-full cafe-glass-chip px-3 py-1 min-w-0">
              <img
                src={logoSrc}
                alt={businessName}
                className="h-8 max-w-[140px] w-auto object-contain bg-transparent"
              />
              <span className="h-4 w-px bg-[#f5e6d0]/25 shrink-0" />
              <span className="truncate text-[12px] sm:text-[13px] font-semibold uppercase tracking-[0.22em] text-[#fcf8f2] [text-shadow:0_1px_6px_rgba(0,0,0,0.65)]">
                {businessName}
              </span>
              {weather?.temp !== undefined && (
                <span className="hidden md:inline text-[11px] font-medium text-[#ebd4b1]/85 shrink-0">
                  · {weather.temp}°
                </span>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2.5 rounded-full cafe-glass-chip px-3.5 py-1.5 min-w-0">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[#ebd0a6] ${
                  christmasModeEnabled
                    ? 'bg-amber-400/20 border-amber-300/45'
                    : 'bg-[#e8c897]/15 border-[#e8c897]/30'
                }`}
              >
                <Coffee className="h-3.5 w-3.5" />
              </span>
              <span className="truncate text-[12px] sm:text-[13px] font-semibold uppercase tracking-[0.22em] text-[#fcf8f2] [text-shadow:0_1px_6px_rgba(0,0,0,0.65)]">
                {businessName}
              </span>
              {weather?.temp !== undefined && (
                <span className="hidden md:inline text-[11px] font-medium text-[#ebd4b1]/85 shrink-0">
                  · {weather.temp}°
                </span>
              )}
            </div>
          )}

          {showXmasGreeting && (
            <div
              data-christmas-greeting-pill
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full cafe-glass-chip border-amber-300/30 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-[#fde6b8] shrink-0"
            >
              <Sparkles className="h-3 w-3 text-amber-300 shrink-0" />
              <span>{greetingLabel}</span>
            </div>
          )}
        </div>

        {/* Right: Basic & Clean — Minimal Live Clock + Translucent Ajustes Pill */}
        <div className="pointer-events-auto flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center rounded-full cafe-glass-chip px-3.5 py-1.5">
            <LiveClockText
              use24h={use24h}
              showDate={false}
              className="text-xs sm:text-[13px] font-medium tracking-[0.06em] text-[#fcf8f2]/92 [text-shadow:0_1px_4px_rgba(0,0,0,0.55)]"
            />
          </div>

          <button
            type="button"
            data-topbar-settings-btn
            onClick={onOpenControlCenter}
            title="Abrir Centro de Control Nexora (tecla C)"
            className="inline-flex items-center gap-1.5 rounded-full cafe-settings-pill px-3.5 py-1.5 text-xs font-medium tracking-wide transition"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#ebd0a6]" />
            <span>Ajustes</span>
          </button>
        </div>
      </header>
    );
  }

  // CLASSIC FULL STUDIO TOP BAR (optional)
  return (
    <header
      data-topbar-style="studio-full"
      className="flex min-h-14 w-full shrink-0 items-center justify-between gap-3 px-1"
    >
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
          <LiveClockText
            use24h={use24h}
            showDate
            className="text-sm font-bold tracking-tight text-white"
          />
        </div>

        <button
          type="button"
          data-topbar-settings-btn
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
});
