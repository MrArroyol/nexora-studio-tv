import React, { useMemo, useState } from 'react';
import {
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSun,
  Film,
  LayoutGrid,
  MapPin,
  Megaphone,
  Play,
  Radio,
  SlidersHorizontal,
  Snowflake,
  Sun,
  Tv,
  Wifi,
  Youtube,
  Globe,
  Columns2,
  ExternalLink,
} from 'lucide-react';
import { ANDROID_TV_APPS, SOURCE_TYPE_META } from '../data/defaults';
import { launchExternalApp } from '../lib/launchExternalApp';
import {
  formatClockParts,
  formatDateSpanish,
  getGreetingSpanish,
  useSelfTickingTime,
} from './LiveClockText';

function WeatherIcon({ icon }) {
  if (icon === 'cloud-sun') return <CloudSun className="h-4 w-4 text-amber-300" />;
  if (icon === 'cloud') return <Cloud className="h-4 w-4 text-slate-300" />;
  if (icon === 'rain') return <CloudRain className="h-4 w-4 text-sky-300" />;
  if (icon === 'snow') return <Snowflake className="h-4 w-4 text-cyan-200" />;
  if (icon === 'storm') return <CloudLightning className="h-4 w-4 text-amber-400" />;
  return <Sun className="h-4 w-4 text-amber-300" />;
}

function ChannelIcon({ type, className = 'h-7 w-7' }) {
  if (type === 'youtube') return <Youtube className={className} />;
  if (type === 'video') return <Film className={className} />;
  if (type === 'iframe') return <Globe className={className} />;
  if (type === 'audio') return <Radio className={className} />;
  return <Tv className={className} />;
}

export default function NexoraHome({
  config,
  weather,
  logoSrc,
  onSelectLayout,
  onSelectChannelAndSplit,
  onOpenControlCenter,
  onOpenTab,
}) {
  const now = useSelfTickingTime(5000);
  const clock = formatClockParts(now, config.clock24h);
  const clockMain = clock.main;
  const clockPeriod = clock.period;
  const greeting = getGreetingSpanish(now);
  const dateLong = formatDateSpanish(now).long;
  const dockItems = useMemo(() => {
    const quickModes = [
      {
        id: 'mode_lbar',
        kind: 'mode',
        title: 'L-Bar Comercial',
        subtitle: 'TV + Promo + Cintillo',
        layout: 'l-bar',
        bg: 'linear-gradient(135deg, #0ea5e9, #22d3ee)',
        icon: LayoutGrid,
      },
      {
        id: 'mode_split',
        kind: 'mode',
        title: 'Pantalla Dividida',
        subtitle: 'Entretenimiento + Promo',
        layout: 'split-right',
        bg: 'linear-gradient(135deg, #10b981, #14b8a6)',
        icon: Columns2,
      },
      {
        id: 'mode_promo',
        kind: 'mode',
        title: 'Solo Promocional',
        subtitle: 'Anuncios Fullscreen',
        layout: 'promo-only',
        bg: 'linear-gradient(135deg, #f59e0b, #f97316)',
        icon: Megaphone,
      },
    ];

    const externalAppCards = ANDROID_TV_APPS.map((app) => ({
      id: app.id,
      kind: 'external-app',
      title: app.name,
      subtitle: app.subtitle,
      tag: app.tag,
      bg: app.bg,
      app,
    }));

    const channelCards = config.channels.map((ch) => ({
      id: ch.id,
      kind: 'channel',
      title: ch.name,
      subtitle: SOURCE_TYPE_META[ch.type]?.short || ch.category,
      channel: ch,
      accent: ch.accent || SOURCE_TYPE_META[ch.type]?.color || '#22d3ee',
    }));

    return [...quickModes, ...channelCards, ...externalAppCards];
  }, [config.channels]);

  const [focusedIdx, setFocusedIdx] = useState(0);
  const focusedItem = dockItems[focusedIdx] || dockItems[0];

  const handleActivate = (item) => {
    if (item.kind === 'mode') {
      onSelectLayout(item.layout);
    } else if (item.kind === 'channel') {
      onSelectChannelAndSplit(item.channel.id);
    } else if (item.kind === 'external-app') {
      launchExternalApp(item.app);
    }
  };

  return (
    <div className="relative flex h-full w-full flex-col justify-between p-8 md:p-11">
      {/* Subtle Mountain / Horizon Atmospheric Silhouette */}
      <svg
        viewBox="0 0 1440 380"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] w-full opacity-30"
      >
        <path
          d="M0,290 L180,210 L350,255 L580,140 L790,235 L980,175 L1210,250 L1440,185 L1440,380 L0,380 Z"
          fill="#040812"
        />
        <path
          d="M0,330 L260,260 L470,300 L720,215 L940,285 L1190,240 L1440,295 L1440,380 L0,380 Z"
          fill="#03060e"
          opacity="0.85"
        />
      </svg>

      {/* Top Row: Greeting/Weather/Clock on Left, Wi-Fi + Ajustes + Quick Start on Right */}
      <div className="relative z-10 flex items-start justify-between gap-6">
        {/* Left Hero Info (faithful to Nexora TV) */}
        <div className="max-w-2xl">
          <div className="flex items-center gap-3.5">
            {logoSrc && (
              <img
                src={logoSrc}
                alt={config.businessName}
                className="h-16 max-w-[230px] w-auto object-contain bg-transparent drop-shadow-[0_4px_14px_rgba(0,0,0,0.8)]"
              />
            )}
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/75">
              {greeting} · {config.businessName}
            </p>
          </div>
          <p className="mt-1 text-base font-medium uppercase tracking-wider text-white/95">
            {dateLong}
          </p>

          {weather ? (
            <div className="mt-2 space-y-0.5 text-sm text-white/85">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-cyan-300" />
                <span className="font-medium">{weather.city}</span>
                <span>·</span>
                <WeatherIcon icon={weather.icon} />
                <span className="font-bold text-white">{weather.temp}°</span>
              </div>
              <p className="text-xs text-white/70">
                {weather.condition} · Máx. {weather.max}° / Mín. {weather.min}°
              </p>
            </div>
          ) : (
            <p className="mt-2 text-xs text-white/65">
              {config.city} · Pantalla Comercial Nexora Studio
            </p>
          )}

          {/* Giant Clean Clock */}
          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-7xl md:text-8xl font-light tracking-tight text-white leading-none tabular-nums drop-shadow-lg">
              {clockMain}
            </span>
            {clockPeriod && (
              <span className="text-2xl md:text-3xl font-light tracking-wider text-white/85">
                {clockPeriod}
              </span>
            )}
          </div>

          {/* Focused App / Mode Headline + Nexora Dots */}
          <div className="mt-4">
            <h1 className="text-3xl md:text-5xl font-light tracking-tight text-white/95 drop-shadow">
              {focusedItem?.title || config.businessName}
            </h1>
            <div className="mt-3 flex items-center gap-2">
              {dockItems.slice(0, 8).map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.title}
                  onClick={() => setFocusedIdx(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === focusedIdx ? 'w-6 bg-white' : 'w-2 bg-white/35 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right Top Pills (faithful to Nexora screenshots 2 & 3) */}
        <div className="flex flex-col items-end gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-2 rounded-full nexora-pill px-4 py-2 text-xs font-semibold text-white/90">
              <Wifi className="h-4 w-4 text-cyan-300" />
              <span>{config.wifiName || 'Conectado'}</span>
            </div>

            <button
              type="button"
              onClick={onOpenControlCenter}
              className="inline-flex items-center gap-2 rounded-full bg-white text-slate-950 px-5 py-2 text-sm font-bold shadow-xl shadow-black/40 hover:bg-cyan-200 transition"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Ajustes</span>
            </button>
          </div>

          {/* Action Card (like "DEPORTES · Calendario deportivo" in screenshot 2) */}
          <button
            type="button"
            onClick={() => onSelectLayout('l-bar')}
            className="flex items-center gap-3 rounded-2xl nexora-pill px-4 py-2.5 text-left hover:bg-white/15 transition group"
          >
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-950 shadow-md"
              style={{ backgroundColor: 'var(--nexora-accent)' }}
            >
              <Play className="h-5 w-5 fill-current" />
            </div>
            <div className="pr-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-white">
                PANTALLA DIVIDIDA
              </p>
              <p className="text-[11px] text-white/70">
                TV en vivo + Videos promo
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenTab('promos')}
            className="flex items-center gap-2 rounded-full nexora-pill px-4 py-1.5 text-xs font-medium text-cyan-200 hover:bg-white/15 transition"
          >
            <Megaphone className="h-3.5 w-3.5" />
            <span>Subir o editar promocionales ({config.promos.filter((p) => p.enabled !== false).length})</span>
          </button>
        </div>
      </div>

      {/* Bottom Nexora App & Channel Dock */}
      <div className="relative z-10 mt-auto">
        <div className="flex items-center gap-3.5 overflow-x-auto pb-2 pt-2">
          {dockItems.map((item, idx) => {
            const isFocused = idx === focusedIdx;
            const ModeIcon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onFocus={() => setFocusedIdx(idx)}
                onMouseEnter={() => setFocusedIdx(idx)}
                onClick={() => handleActivate(item)}
                className={`group relative flex h-24 w-44 shrink-0 flex-col justify-between overflow-hidden rounded-2xl p-3.5 text-left transition-all duration-200 ${
                  isFocused
                    ? 'scale-105 ring-2 ring-cyan-300 shadow-2xl shadow-cyan-500/20'
                    : 'opacity-85 hover:opacity-100'
                }`}
                style={{
                  background:
                    item.kind === 'mode' || item.kind === 'external-app'
                      ? item.bg
                      : `linear-gradient(145deg, rgba(16, 25, 42, 0.94), rgba(9, 14, 24, 0.96))`,
                  border:
                    item.kind === 'mode' || item.kind === 'external-app'
                      ? '1px solid rgba(255,255,255,0.28)'
                      : `1px solid ${isFocused ? item.accent : 'rgba(255,255,255,0.12)'}`,
                }}
              >
                <div className="flex items-center justify-between">
                  {item.kind === 'mode' ? (
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/20 text-white">
                      <ModeIcon className="h-5 w-5" />
                    </div>
                  ) : item.kind === 'external-app' ? (
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/25 text-white">
                      <ExternalLink className="h-5 w-5" />
                    </div>
                  ) : item.channel.logo ? (
                    <img
                      src={item.channel.logo}
                      alt={item.title}
                      className="h-9 w-9 rounded-xl object-contain bg-transparent p-0.5"
                    />
                  ) : (
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-950"
                      style={{ backgroundColor: item.accent }}
                    >
                      <ChannelIcon type={item.channel.type} className="h-5 w-5" />
                    </div>
                  )}

                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      item.kind === 'mode' || item.kind === 'external-app'
                        ? 'bg-black/25 text-white'
                        : 'bg-white/10 text-slate-200'
                    }`}
                  >
                    {item.kind === 'mode' ? 'MODO' : item.kind === 'external-app' ? item.tag : item.subtitle}
                  </span>
                </div>

                <div>
                  <p
                    className={`truncate text-sm font-bold ${
                      item.kind === 'mode' ? 'text-slate-950' : 'text-white'
                    }`}
                  >
                    {item.title}
                  </p>
                  <p
                    className={`truncate text-[11px] ${
                      item.kind === 'mode'
                        ? 'text-slate-900/80 font-medium'
                        : item.kind === 'external-app'
                          ? 'text-white/80'
                          : 'text-slate-400'
                    }`}
                  >
                    {item.kind === 'channel' ? item.channel.category : item.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
