import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronRight,
  Expand,
  Film,
  Sparkles,
  Upload,
  Volume2,
  VolumeX,
  Wifi,
} from 'lucide-react';
import { getMediaObjectUrl } from '../lib/mediaDb';
import { normalizeGoogleDriveUrl } from '../lib/urlParsers';
import QrCodeBox from './QrCodeBox';

export default React.memo(function PromoPlayer({
  promos = [],
  businessName,
  wifiName,
  wifiPassword,
  logoSrc,
  muted = true,
  isFullscreen = false,
  compact = false,
  onOpenPromoManager,
  onToggleFullscreenPromo,
  onTogglePromoAudio,
}) {
  const activePromos = useMemo(
    () => promos.filter((p) => p.enabled !== false),
    [promos]
  );

  const [index, setIndex] = useState(0);
  const [resolvedUrl, setResolvedUrl] = useState('');
  const [progress, setProgress] = useState(0);
  const videoRef = useRef(null);

  const safeIndex = activePromos.length > 0 ? index % activePromos.length : 0;
  const current = activePromos[safeIndex] || null;

  const advance = () => {
    if (activePromos.length <= 1) return;
    setIndex((prev) => (prev + 1) % activePromos.length);
  };

  // Resolve local IndexedDB Blob or normalized remote URL for video/image promos
  useEffect(() => {
    let active = true;
    setResolvedUrl('');
    setProgress(0);

    async function load() {
      if (!current || current.kind === 'card') return;
      if (current.mediaId) {
        const objUrl = await getMediaObjectUrl(current.mediaId);
        if (active) setResolvedUrl(objUrl || '');
        return;
      }
      if (active) {
        setResolvedUrl(normalizeGoogleDriveUrl(current.url || ''));
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [current?.id, current?.mediaId, current?.url, current?.kind]);

  // Auto-advance timer for image & custom promo cards
  useEffect(() => {
    if (!current || current.kind === 'video') return;
    const durationMs = Math.max(4, Number(current.durationSec) || 10) * 1000;
    const startedAt = Date.now();

    const tick = setInterval(() => {
      const elapsed = Date.now() - startedAt;
      setProgress(Math.min(100, (elapsed / durationMs) * 100));
    }, 180);

    const timer = setTimeout(() => {
      if (activePromos.length > 1) {
        advance();
      } else {
        setProgress(0);
      }
    }, durationMs);

    return () => {
      clearInterval(tick);
      clearTimeout(timer);
    };
  }, [current?.id, current?.kind, current?.durationSec, activePromos.length, safeIndex]);

  // Sync mute state on video element
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = muted;
    }
  }, [muted]);

  // Compute QR content for promo cards (supports Wi-Fi auto-connect or custom URL/text)
  const cardQrValue = useMemo(() => {
    if (!current || current.kind !== 'card') return '';
    if (current.qrMode === 'wifi' && wifiName) {
      const esc = (v = '') => v.replace(/([\\;,:"])/g, '\\$1');
      return `WIFI:T:WPA;S:${esc(wifiName)};P:${esc(wifiPassword || '')};;`;
    }
    return (current.qrText || '').trim();
  }, [current, wifiName, wifiPassword]);

  if (!current) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl nexora-glass p-6 text-center">
        <Film className="h-10 w-10 text-cyan-400/75 mb-3" />
        <p className="text-base font-semibold text-white">Zona Promocional Vacía</p>
        <p className="mt-1 text-xs text-slate-300/80 max-w-xs">
          Sube tus videos MP4, flyers o crea tarjetas con QR desde el gestor promocional.
        </p>
        <button
          type="button"
          onClick={onOpenPromoManager}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300 transition"
        >
          <Upload className="h-3.5 w-3.5" />
          Agregar Promo
        </button>
      </div>
    );
  }

  return (
    <div className="group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-white/12 bg-slate-950 shadow-2xl shadow-black/50">
      {/* Top Progress Bar */}
      <div className="absolute inset-x-0 top-0 z-20 h-1 bg-white/10">
        <div
          className="h-full transition-all duration-200"
          style={{
            width: `${progress}%`,
            backgroundColor: 'var(--nexora-accent)',
          }}
        />
      </div>

      {/* Main Promotional Media Canvas */}
      <div className="relative flex-1 overflow-hidden">
        {current.kind === 'video' && (
          <div className="relative h-full w-full bg-black">
            {resolvedUrl ? (
              <video
                ref={videoRef}
                key={`${current.id}_${resolvedUrl}`}
                src={resolvedUrl}
                className={`h-full w-full ${current.fit === 'contain' ? 'object-contain' : 'object-cover'}`}
                autoPlay
                playsInline
                disablePictureInPicture
                preload="metadata"
                muted={muted}
                loop={activePromos.length <= 1}
                onTimeUpdate={(e) => {
                  const el = e.currentTarget;
                  if (el.duration > 0) {
                    setProgress((el.currentTime / el.duration) * 100);
                  }
                }}
                onStalled={(e) => {
                  const el = e.currentTarget;
                  setTimeout(() => {
                    if (el && el.paused) el.play().catch(() => {});
                  }, 1500);
                }}
                onEnded={() => {
                  if (activePromos.length > 1) advance();
                }}
                onError={() => {
                  if (activePromos.length > 1) {
                    setTimeout(advance, 2500);
                  }
                }}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                Cargando video promocional...
              </div>
            )}

            {/* Optional subtle overlay badge on video */}
            {current.badge && !compact && (
              <div className="pointer-events-none absolute top-3 left-3 rounded-full bg-black/60 backdrop-blur-md border border-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-cyan-200">
                {current.badge}
              </div>
            )}
          </div>
        )}

        {current.kind === 'image' && (
          <div className="relative h-full w-full bg-slate-950">
            {resolvedUrl ? (
              <img
                src={resolvedUrl}
                alt={current.title || 'Promoción'}
                className={`h-full w-full ${current.fit === 'contain' ? 'object-contain' : 'object-cover'}`}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                Cargando imagen...
              </div>
            )}
            {current.title && !compact && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 pt-10">
                {current.badge && (
                  <span className="inline-block rounded-full bg-cyan-400/20 border border-cyan-300/35 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-cyan-200 mb-1.5">
                    {current.badge}
                  </span>
                )}
                <p className="text-base font-bold text-white leading-tight">{current.title}</p>
              </div>
            )}
          </div>
        )}

        {current.kind === 'card' && (
          <div
            className="relative flex h-full w-full flex-col justify-between p-5"
            style={{
              background:
                current.gradient ||
                'linear-gradient(155deg, #0c2340 0%, #0b3a4a 48%, #071322 100%)',
            }}
          >
            {/* Subtle decorative glow */}
            <div
              className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full opacity-25 blur-3xl"
              style={{ backgroundColor: 'var(--nexora-accent)' }}
            />

            {/* Header: Large Transparent Logo / Brand + Promo Badge */}
            <div className="relative z-10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                {logoSrc ? (
                  <img
                    src={logoSrc}
                    alt={businessName}
                    className="h-12 max-w-[155px] w-auto object-contain bg-transparent drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]"
                  />
                ) : (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 border border-white/15">
                    <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                  </div>
                )}
                {!logoSrc && (
                  <span className="truncate text-[11px] font-bold uppercase tracking-[0.18em] text-white/80">
                    {businessName}
                  </span>
                )}
              </div>

              {current.badge && !compact && (
                <span className="shrink-0 rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-cyan-200">
                  {current.badge}
                </span>
              )}
            </div>

            {/* Centerpiece Promo Copy + QR */}
            <div
              className={`relative z-10 my-auto flex ${
                isFullscreen
                  ? 'flex-row items-center justify-around gap-8 px-10'
                  : 'flex-col items-center text-center gap-3 py-2'
              }`}
            >
              <div className={isFullscreen ? 'max-w-xl text-left' : 'text-center'}>
                {current.highlight && (
                  <div
                    className={`font-black tracking-tight leading-none ${
                      compact
                        ? 'text-3xl'
                        : isFullscreen
                          ? 'text-7xl'
                          : 'text-5xl'
                    }`}
                    style={{ color: 'var(--nexora-accent)' }}
                  >
                    {current.highlight}
                  </div>
                )}
                <h3
                  className={`mt-2 font-extrabold tracking-tight text-white ${
                    compact
                      ? 'text-sm'
                      : isFullscreen
                        ? 'text-4xl'
                        : 'text-xl'
                  }`}
                >
                  {current.title}
                </h3>
                {current.subtitle && !compact && (
                  <p
                    className={`mt-2 leading-relaxed text-slate-200/85 ${
                      isFullscreen ? 'text-lg' : 'text-xs'
                    }`}
                  >
                    {current.subtitle}
                  </p>
                )}

                {current.qrMode === 'wifi' && wifiName && !compact && (
                  <div className="mt-3 inline-flex items-center gap-2 rounded-xl bg-black/35 border border-white/12 px-3 py-1.5 text-xs text-cyan-100">
                    <Wifi className="h-3.5 w-3.5 text-cyan-300" />
                    <span className="font-semibold">{wifiName}</span>
                    {wifiPassword ? (
                      <span className="text-white/60">· Clave: {wifiPassword}</span>
                    ) : null}
                  </div>
                )}
              </div>

              {cardQrValue && !compact && (
                <div className="shrink-0">
                  <QrCodeBox
                    value={cardQrValue}
                    size={isFullscreen ? 180 : 108}
                    label={current.qrLabel || ''}
                  />
                </div>
              )}
            </div>

            {/* Footer Dots */}
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {activePromos.map((p, idx) => (
                  <span
                    key={p.id}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === safeIndex ? 'w-5 bg-white' : 'w-1.5 bg-white/30'
                    }`}
                  />
                ))}
              </div>
              {!compact && (
                <span className="text-[10px] font-medium uppercase tracking-widest text-white/45">
                  {safeIndex + 1} / {activePromos.length}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Hover / Focus Quick Action Overlay */}
      <div className="absolute right-2.5 bottom-2.5 z-20 flex items-center gap-1.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100">
        {current.kind === 'video' && onTogglePromoAudio && (
          <button
            type="button"
            onClick={onTogglePromoAudio}
            title="Audio del promocional"
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-black/70 border border-white/15 text-white hover:bg-black/90 transition"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-cyan-300" />}
          </button>
        )}
        {activePromos.length > 1 && (
          <button
            type="button"
            onClick={advance}
            title="Siguiente promo"
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-black/70 border border-white/15 text-white hover:bg-black/90 transition"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        )}
        {onToggleFullscreenPromo && (
          <button
            type="button"
            onClick={onToggleFullscreenPromo}
            title={isFullscreen ? 'Volver a pantalla dividida' : 'Lanzar promo a pantalla completa (P)'}
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-black/70 border border-white/15 text-white hover:bg-black/90 transition"
          >
            <Expand className="h-3.5 w-3.5" />
          </button>
        )}
        {onOpenPromoManager && (
          <button
            type="button"
            onClick={onOpenPromoManager}
            title="Editar o subir videos promocionales"
            className="flex h-7 items-center gap-1 rounded-lg bg-cyan-400/90 px-2.5 text-[11px] font-bold text-slate-950 hover:bg-cyan-300 transition"
          >
            <Upload className="h-3 w-3" />
            <span>Editar</span>
          </button>
        )}
      </div>
    </div>
  );
});
