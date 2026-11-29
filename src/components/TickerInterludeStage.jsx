import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Film, Image as ImageIcon, Play, Sparkles, Tv, X } from 'lucide-react';
import { resolveLocalPromoSource } from '../lib/promoOptimizer';

function flushVideo(el) {
  if (!el) return;
  try {
    el.pause();
    el.removeAttribute('src');
    el.load();
  } catch {
    // ignore
  }
}

/**
 * RAM-safe miniature media renderer for ticker interludes.
 * Uses local system storage (0 Wi-Fi) and explicitly flushes hardware MediaCodec on unmount!
 */
function InterludeMediaViewport({ item, resolvedUrl, className = '', transparentGallery = false }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || item?.mediaKind !== 'video' || !resolvedUrl) return undefined;
    el.muted = true;
    el.preload = 'metadata';
    el.src = resolvedUrl;
    el.load();
    el.play().catch(() => {});

    return () => {
      flushVideo(el);
    };
  }, [item?.mediaKind, resolvedUrl]);

  if (!item) return null;

  if (item.mediaKind === 'video') {
    return (
      <div className={`relative overflow-hidden bg-black ${className}`}>
        <video
          ref={videoRef}
          muted
          playsInline
          loop
          disablePictureInPicture
          preload="metadata"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  if (item.mediaKind === 'image') {
    const isGallery = item.origin === 'gallery';
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden ${
          transparentGallery && isGallery ? 'bg-transparent' : 'bg-slate-950/90'
        } ${className}`}
      >
        {resolvedUrl ? (
          <img
            src={resolvedUrl}
            alt={item.title || 'Destacado'}
            decoding="async"
            className={`h-full w-full ${
              isGallery ? 'object-contain p-1.5' : 'object-cover'
            }`}
          />
        ) : null}
      </div>
    );
  }

  // Built-in Promo Card rendered cleanly in miniature broadcast form
  return (
    <div
      className={`relative flex flex-col justify-center overflow-hidden p-3 text-left ${className}`}
      style={{
        background:
          item.gradient ||
          'linear-gradient(145deg, #0c2340 0%, #0b3a4a 52%, #071322 100%)',
      }}
    >
      {item.highlight && (
        <p
          className="text-2xl font-black leading-none tracking-tight"
          style={{ color: 'var(--nexora-accent)' }}
        >
          {item.highlight}
        </p>
      )}
      <p className="mt-1 line-clamp-2 text-xs font-extrabold text-white leading-snug">
        {item.title || 'Promoción Especial'}
      </p>
      {item.subtitle && (
        <p className="mt-0.5 line-clamp-1 text-[10px] text-slate-200/80">
          {item.subtitle}
        </p>
      )}
    </div>
  );
}

/**
 * Live Ticker Interlude Scheduler + 6 Creative Broadcast Designs.
 * Anchored directly inside CommercialTicker so every design physically rises,
 * expands, sweeps, or blooms from the ticker itself!
 */
export function TickerInterludeOverlay({
  enabled = true,
  designId = 'broadcast-riser',
  intervalSec = 30,
  durationSec = 10,
  sourceMode = 'both',
  promos = [],
  galleryItems = [],
  businessName = 'NEXORA',
  manualTriggerNonce = 0,
  onActiveChange,
}) {
  const [activeSlot, setActiveSlot] = useState(null); // { item, url, nonce, durationMs }
  const lastPickedIdRef = useRef('');
  const hideTimerRef = useRef(null);
  const onActiveChangeRef = useRef(onActiveChange);
  onActiveChangeRef.current = onActiveChange;

  // Build eligible randomized media pool from Promos + Gallery
  const mediaPool = useMemo(() => {
    const list = [];
    if (sourceMode === 'both' || sourceMode === 'promos') {
      for (const p of promos || []) {
        if (!p || p.enabled === false) continue;
        list.push({
          ...p,
          poolKey: `promo_${p.id}`,
          origin: 'promo',
          mediaKind: p.kind === 'video' ? 'video' : p.kind === 'image' ? 'image' : 'card',
          badgeLabel: p.badge || (p.kind === 'video' ? 'VIDEO PROMO' : 'PROMOCIÓN'),
        });
      }
    }
    if (sourceMode === 'both' || sourceMode === 'gallery') {
      for (const g of galleryItems || []) {
        if (!g || g.enabled === false) continue;
        list.push({
          ...g,
          poolKey: `gal_${g.id}`,
          origin: 'gallery',
          mediaKind: 'image',
          badgeLabel: 'GALERÍA',
        });
      }
    }
    return list;
  }, [promos, galleryItems, sourceMode]);

  const dismiss = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    setActiveSlot(null);
    onActiveChangeRef.current?.(false);
  }, []);

  const triggerInterlude = useCallback(async () => {
    if (mediaPool.length === 0) return;

    // Random pick avoiding immediate back-to-back repeat when 2+ items exist
    let candidates = mediaPool;
    if (mediaPool.length > 1 && lastPickedIdRef.current) {
      candidates = mediaPool.filter((it) => it.poolKey !== lastPickedIdRef.current);
    }
    const picked = candidates[Math.floor(Math.random() * candidates.length)] || mediaPool[0];
    lastPickedIdRef.current = picked.poolKey;

    let resolvedUrl = '';
    if (picked.mediaKind !== 'card') {
      const res = await resolveLocalPromoSource(picked).catch(() => ({ url: picked.url || '' }));
      resolvedUrl = res?.url || picked.url || '';
      if (!resolvedUrl) return;
    }

    const durMs = Math.max(4, Math.min(45, Number(durationSec) || 10)) * 1000;
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);

    setActiveSlot({
      item: picked,
      url: resolvedUrl,
      nonce: Date.now(),
      durationMs: durMs,
    });
    onActiveChangeRef.current?.(true);

    hideTimerRef.current = setTimeout(() => {
      setActiveSlot(null);
      onActiveChangeRef.current?.(false);
      hideTimerRef.current = null;
    }, durMs);
  }, [mediaPool, durationSec]);

  // Periodic timer scheduling: waits `intervalSec` AFTER each interlude finishes!
  useEffect(() => {
    if (!enabled || mediaPool.length === 0) {
      dismiss();
      return undefined;
    }
    if (activeSlot) return undefined;

    const waitMs = Math.max(10, Math.min(300, Number(intervalSec) || 30)) * 1000;
    const timer = setTimeout(() => {
      triggerInterlude();
    }, waitMs);

    return () => clearTimeout(timer);
  }, [enabled, mediaPool.length, intervalSec, activeSlot, triggerInterlude, dismiss]);

  // Manual instant preview trigger (from Studio "Probar Interludio Ahora" or hotkey I)
  const prevManualRef = useRef(manualTriggerNonce);
  useEffect(() => {
    if (manualTriggerNonce > 0 && manualTriggerNonce !== prevManualRef.current) {
      prevManualRef.current = manualTriggerNonce;
      triggerInterlude();
    }
  }, [manualTriggerNonce, triggerInterlude]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  if (!activeSlot) return null;

  const { item, url, nonce, durationMs } = activeSlot;
  const durationSecCss = Math.max(4, Math.round(durationMs / 1000));
  const isVideo = item.mediaKind === 'video';

  const ProgressStrip = (
    <div className="h-1 w-full bg-white/10 overflow-hidden">
      <div
        key={`pbar_${nonce}`}
        className="nexora-progress-bar h-full w-full"
        style={{
          backgroundColor: 'var(--nexora-accent)',
          animation: `nexora-progress-linear ${durationSecCss}s linear 1 forwards`,
        }}
      />
    </div>
  );

  // DESIGN 1: Emergente Noticiero (rises vertically out of the right side of the ticker)
  if (designId === 'broadcast-riser') {
    return (
      <div
        key={nonce}
        data-interlude-design="broadcast-riser"
        className="interlude-anim-riser pointer-events-auto absolute bottom-full right-3 z-30 mb-2 w-[275px] overflow-hidden rounded-2xl nexora-glass shadow-2xl shadow-black/80 border border-white/18"
      >
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-black/55 border-b border-white/10">
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: 'var(--nexora-accent)' }}
            />
            <span className="truncate text-[10px] font-extrabold uppercase tracking-widest text-white">
              {item.badgeLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={dismiss}
            title="Cerrar interludio"
            className="text-slate-400 hover:text-white transition"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
        <InterludeMediaViewport item={item} resolvedUrl={url} className="h-[152px] w-full" />
        <div className="flex items-center justify-between gap-2 bg-slate-950/90 px-3 py-1.5">
          <p className="truncate text-[11px] font-bold text-white">{item.title || businessName}</p>
          <span className="shrink-0 text-[9px] font-semibold uppercase tracking-wider text-slate-400">
            {isVideo ? 'Clip' : 'Destacado'}
          </span>
        </div>
        {ProgressStrip}
      </div>
    );
  }

  // DESIGN 2: Escenario del Logo (rises flush above the left brand pill like a glowing stage)
  if (designId === 'dock-spotlight') {
    return (
      <div
        key={nonce}
        data-interlude-design="dock-spotlight"
        className="interlude-anim-spotlight pointer-events-auto absolute bottom-full left-0 z-30 mb-1.5 w-[268px] overflow-hidden rounded-2xl bg-slate-950/95 shadow-2xl shadow-black/85 border-2"
        style={{ borderColor: 'var(--nexora-accent)' }}
      >
        <div
          className="flex items-center justify-between px-3 py-1 text-[10px] font-black uppercase tracking-widest text-slate-950"
          style={{ backgroundColor: 'var(--nexora-accent)' }}
        >
          <span className="inline-flex items-center gap-1 truncate">
            <Sparkles className="h-3 w-3 shrink-0" />
            <span>{businessName || 'DESTACADO'} · {item.badgeLabel}</span>
          </span>
          <button type="button" onClick={dismiss} className="text-slate-950/75 hover:text-slate-950">
            <X className="h-3 w-3" />
          </button>
        </div>
        <InterludeMediaViewport item={item} resolvedUrl={url} className="h-[150px] w-full" />
        {ProgressStrip}
      </div>
    );
  }

  // DESIGN 3: Cajón Cinemático (wide horizontal broadcast drawer docked directly across the ticker)
  if (designId === 'cinema-drawer') {
    return (
      <div
        key={nonce}
        data-interlude-design="cinema-drawer"
        className="interlude-anim-drawer pointer-events-auto absolute bottom-full inset-x-0 z-30 mb-1.5 overflow-hidden rounded-2xl nexora-glass border border-white/15 shadow-2xl shadow-black/80"
      >
        <div className="flex items-center justify-between gap-3 p-2.5">
          <div className="flex items-center gap-3 min-w-0 flex-1 pl-1">
            <div
              className="flex h-10 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: 'var(--nexora-accent)' }}
            />
            <div className="min-w-0">
              <span
                className="inline-block rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-slate-950"
                style={{ backgroundColor: 'var(--nexora-accent)' }}
              >
                {item.badgeLabel}
              </span>
              <p className="mt-1 truncate text-sm font-extrabold text-white">
                {item.title || businessName}
              </p>
              <p className="truncate text-[11px] text-slate-300/80">
                {item.subtitle || `${businessName} · Recomendación en pantalla`}
              </p>
            </div>
          </div>
          <div className="relative flex items-center gap-2 shrink-0">
            <InterludeMediaViewport
              item={item}
              resolvedUrl={url}
              className="h-[92px] w-[166px] rounded-xl border border-white/15"
            />
            <button
              type="button"
              onClick={dismiss}
              title="Cerrar"
              className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white/80 hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>
        {ProgressStrip}
      </div>
    );
  }

  // DESIGN 4: Postal Creativa (artistic slightly-tilted polaroid / transparent bounce above ticker)
  if (designId === 'polaroid-float') {
    const isTransparentGallery = item.origin === 'gallery';
    return (
      <div
        key={nonce}
        data-interlude-design="polaroid-float"
        className={`interlude-anim-polaroid pointer-events-auto absolute bottom-full right-6 z-30 mb-3 w-[250px] overflow-hidden rounded-2xl shadow-2xl shadow-black/80 ${
          isTransparentGallery
            ? 'bg-slate-950/70 border border-white/25 p-2'
            : 'bg-white/95 text-slate-950 p-2 pb-2.5'
        }`}
      >
        <div className="relative overflow-hidden rounded-xl">
          <InterludeMediaViewport
            item={item}
            resolvedUrl={url}
            transparentGallery
            className="h-[155px] w-full rounded-xl"
          />
          <span
            className="absolute top-2 left-2 rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-slate-950 shadow"
            style={{ backgroundColor: 'var(--nexora-accent)' }}
          >
            {item.badgeLabel}
          </span>
          <button
            type="button"
            onClick={dismiss}
            className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-black/65 text-white"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
        <div className="mt-2 flex items-center justify-between gap-2 px-1">
          <p
            className={`truncate text-xs font-extrabold ${
              isTransparentGallery ? 'text-white' : 'text-slate-900'
            }`}
          >
            {item.title || businessName}
          </p>
          <span
            className={`text-[9px] font-bold uppercase ${
              isTransparentGallery ? 'text-cyan-200' : 'text-slate-500'
            }`}
          >
            {businessName}
          </span>
        </div>
        <div className="mt-1.5 rounded-full overflow-hidden">{ProgressStrip}</div>
      </div>
    );
  }

  // DESIGN 5: Cinta Deportiva TV (sweeps in horizontally from right edge like ESPN/broadcast bug)
  if (designId === 'split-ribbon') {
    return (
      <div
        key={nonce}
        data-interlude-design="split-ribbon"
        className="interlude-anim-ribbon pointer-events-auto absolute bottom-full right-0 z-30 mb-2 flex w-[258px] overflow-hidden rounded-l-2xl bg-slate-950/95 border border-r-0 border-white/15 shadow-2xl shadow-black/85"
      >
        <div className="w-2 shrink-0" style={{ backgroundColor: 'var(--nexora-accent)' }} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between px-3 py-1.5 bg-white/[0.05] border-b border-white/10">
            <span
              className="text-[10px] font-black uppercase tracking-[0.2em]"
              style={{ color: 'var(--nexora-accent)' }}
            >
              FLASH · {item.badgeLabel}
            </span>
            <button type="button" onClick={dismiss} className="text-slate-400 hover:text-white">
              <X className="h-3 w-3" />
            </button>
          </div>
          <InterludeMediaViewport item={item} resolvedUrl={url} className="h-[144px] w-full" />
          <div className="px-3 py-1.5">
            <p className="truncate text-xs font-black uppercase tracking-wide text-white">
              {item.title || businessName}
            </p>
          </div>
          {ProgressStrip}
        </div>
      </div>
    );
  }

  // DESIGN 6: Cápsula Neón Central (blooms upward from dead center of the ticker as a panoramic pill)
  return (
    <div
      key={nonce}
      data-interlude-design="orbit-capsule"
      className="pointer-events-auto absolute bottom-full left-1/2 z-30 mb-2.5 -translate-x-1/2"
    >
      <div
        className="interlude-anim-capsule flex w-[380px] max-w-[92vw] items-center gap-3 overflow-hidden rounded-3xl nexora-glass p-2 pr-3.5 shadow-2xl shadow-black/85 border-2"
        style={{ borderColor: 'var(--nexora-accent)' }}
      >
        <InterludeMediaViewport
          item={item}
          resolvedUrl={url}
          className="h-[96px] w-[152px] shrink-0 rounded-2xl border border-white/15"
        />
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-slate-950"
              style={{ backgroundColor: 'var(--nexora-accent)' }}
            >
              <Sparkles className="h-2.5 w-2.5" />
              <span>{item.badgeLabel}</span>
            </span>
            <button type="button" onClick={dismiss} className="text-slate-400 hover:text-white">
              <X className="h-3 w-3" />
            </button>
          </div>
          <p className="truncate text-sm font-extrabold text-white">
            {item.title || businessName}
          </p>
          <p className="truncate text-[10px] text-slate-300/80">
            {item.subtitle || businessName}
          </p>
          <div className="pt-1 rounded-full overflow-hidden">{ProgressStrip}</div>
        </div>
      </div>
    </div>
  );
}

/**
 * Interactive Visual Action Preview for each of the 6 Creative Ticker Designs!
 * Shows a miniature TV frame + ticker + animated miniature promo/gallery demonstrating
 * the EXACT choreography each design performs on screen.
 */
export function TickerDesignActionPreview({ designId, active = false }) {
  return (
    <div
      className={`relative h-[92px] w-full overflow-hidden rounded-xl border ${
        active ? 'border-cyan-400/60 bg-slate-950' : 'border-white/10 bg-slate-950/80'
      }`}
    >
      {/* Subtle Live TV stage silhouette */}
      <div className="absolute inset-x-1.5 top-1.5 bottom-5 rounded-lg bg-gradient-to-br from-slate-800/55 via-slate-900/65 to-slate-950/90 border border-white/[0.06] flex items-center justify-center">
        <div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest text-white/20">
          <Tv className="h-3 w-3" />
          <span>SOLO TV</span>
        </div>
      </div>

      {/* Animated Action Demonstration per Design */}
      {designId === 'broadcast-riser' && (
        <div className="preview-anim-riser absolute right-2.5 bottom-5 z-10 w-[56px] rounded-lg bg-slate-900 border border-cyan-400/70 p-1 shadow-lg">
          <div className="h-6 w-full rounded bg-gradient-to-br from-cyan-500/40 to-indigo-600/50 flex items-center justify-center">
            <Play className="h-2.5 w-2.5 text-white" />
          </div>
          <div className="mt-1 h-1 w-full rounded-full bg-cyan-400" />
        </div>
      )}

      {designId === 'dock-spotlight' && (
        <div
          className="preview-anim-dock absolute left-1.5 bottom-5 z-10 w-[56px] rounded-t-lg bg-slate-900 border-2 p-1 shadow-lg"
          style={{ borderColor: 'var(--nexora-accent)' }}
        >
          <div
            className="h-1.5 w-full rounded-sm mb-1"
            style={{ backgroundColor: 'var(--nexora-accent)' }}
          />
          <div className="h-6 w-full rounded bg-gradient-to-br from-amber-400/40 to-rose-500/40 flex items-center justify-center">
            <Film className="h-2.5 w-2.5 text-white" />
          </div>
        </div>
      )}

      {designId === 'cinema-drawer' && (
        <div className="preview-anim-drawer absolute inset-x-1.5 bottom-5 z-10 h-8 rounded-lg bg-slate-900/95 border border-white/20 px-1.5 flex items-center justify-between gap-1.5 shadow-lg">
          <div className="space-y-1 flex-1">
            <div
              className="h-1.5 w-10 rounded-full"
              style={{ backgroundColor: 'var(--nexora-accent)' }}
            />
            <div className="h-1 w-14 rounded-full bg-white/30" />
          </div>
          <div className="h-6 w-11 rounded bg-gradient-to-br from-violet-500/55 to-cyan-500/55 flex items-center justify-center shrink-0">
            <Play className="h-2.5 w-2.5 text-white" />
          </div>
        </div>
      )}

      {designId === 'polaroid-float' && (
        <div className="preview-anim-polaroid absolute right-3 bottom-6 z-10 w-[52px] rounded-lg bg-white/95 p-1 shadow-xl">
          <div className="h-7 w-full rounded bg-gradient-to-br from-emerald-400/70 to-cyan-500/70 flex items-center justify-center">
            <ImageIcon className="h-3 w-3 text-slate-950" />
          </div>
          <div className="mt-1 h-1 w-7 rounded-full bg-slate-400 mx-auto" />
        </div>
      )}

      {designId === 'split-ribbon' && (
        <div className="preview-anim-ribbon absolute right-1.5 bottom-5 z-10 flex w-[54px] overflow-hidden rounded-l-lg bg-slate-900 border border-r-0 border-white/20 shadow-lg">
          <div className="w-1.5 shrink-0" style={{ backgroundColor: 'var(--nexora-accent)' }} />
          <div className="p-1 flex-1">
            <div className="h-7 w-full rounded bg-gradient-to-br from-rose-500/50 to-amber-500/50 flex items-center justify-center">
              <Film className="h-2.5 w-2.5 text-white" />
            </div>
          </div>
        </div>
      )}

      {designId === 'orbit-capsule' && (
        <div className="absolute left-1/2 bottom-5.5 z-10 -translate-x-1/2">
          <div
            className="preview-anim-capsule flex w-[92px] items-center gap-1.5 rounded-full bg-slate-900/95 border px-1.5 py-1 shadow-lg"
            style={{ borderColor: 'var(--nexora-accent)' }}
          >
            <div className="h-5 w-8 shrink-0 rounded-full bg-gradient-to-br from-cyan-400/60 to-violet-500/60 flex items-center justify-center">
              <Sparkles className="h-2.5 w-2.5 text-white" />
            </div>
            <div className="space-y-1 flex-1">
              <div className="h-1 w-full rounded-full bg-white/60" />
              <div
                className="h-1 w-7 rounded-full"
                style={{ backgroundColor: 'var(--nexora-accent)' }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Bottom Ticker Bar Schematic */}
      <div className="absolute inset-x-1.5 bottom-1.5 h-3 rounded bg-slate-900 border border-white/15 flex items-center overflow-hidden">
        <div
          className="h-full w-7 shrink-0"
          style={{ backgroundColor: 'var(--nexora-accent)' }}
        />
        <div className="flex-1 px-1.5 flex items-center gap-1.5">
          <span className="h-1 w-8 rounded-full bg-white/35" />
          <span className="h-1 w-5 rounded-full bg-white/20" />
        </div>
        <div className="h-full w-6 shrink-0 bg-black/60 border-l border-white/10" />
      </div>
    </div>
  );
}
