import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  downloadMediaToSystem,
  resolveLocalPromoSource,
} from '../lib/promoOptimizer';

/**
 * Frontmost Lateral Transparent Design Layer (z-[35], pointer-events-none)
 *
 * Covers the Left or Right space of the screen (18% - 60% width, full-height or inside bars)
 * specifically designed for large background-free PNG / WebP / SVG / GIF compositions:
 * - `carousel`: rotates 1 large transparent design at a time smoothly (0 Wi-Fi).
 * - `collage` (Modo Mosaico): stacks 2–4 transparent PNGs simultaneously AND cycles every
 *   image deterministically through EVERY mosaic position (`cascade`, `swap`, `spotlight`, or `static`)
 *   so every image is guaranteed to visit every single slot!
 */
export default React.memo(function SideOverlayLayer({
  enabled = false,
  items = [],
  side = 'left',
  widthPct = 34,
  fullHeight = true,
  opacity = 95,
  fit = 'contain',
  align = 'center',
  mode = 'carousel',
  mosaicSlots = 3,
  mosaicMotion = 'cascade',
  durationSec = 8,
  transition = 'fade',
  onItemSavedLocal,
}) {
  const activeItems = useMemo(
    () => (items || []).filter((it) => it && it.enabled !== false),
    [items]
  );

  const [index, setIndex] = useState(0);
  const [mosaicStep, setMosaicStep] = useState(0);
  const [urlMap, setUrlMap] = useState({});
  const onSavedRef = useRef(onItemSavedLocal);
  onSavedRef.current = onItemSavedLocal;

  const safeIndex = activeItems.length > 0 ? index % activeItems.length : 0;
  const current = activeItems[safeIndex] || null;

  // Auto-rotate in carousel mode
  useEffect(() => {
    if (!enabled || mode === 'collage' || activeItems.length <= 1) return undefined;
    const ms = Math.max(3, Number(durationSec) || 8) * 1000;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % activeItems.length);
    }, ms);
    return () => clearInterval(timer);
  }, [enabled, mode, activeItems.length, durationSec]);

  // Auto-interleave / rotate positions in Mosaic (Collage) mode!
  // Guaranteed cyclic shift: every image visits every position (0..slotCount-1) in order.
  useEffect(() => {
    if (
      !enabled ||
      mode !== 'collage' ||
      mosaicMotion === 'static' ||
      activeItems.length <= 1
    ) {
      return undefined;
    }
    const ms = Math.max(3, Number(durationSec) || 8) * 1000;
    const timer = setInterval(() => {
      setMosaicStep((prev) => prev + 1);
    }, ms);
    return () => clearInterval(timer);
  }, [enabled, mode, mosaicMotion, activeItems.length, durationSec]);

  // Hydrate ALL active items ONCE to permanent local URLs (0 Wi-Fi during playback!)
  useEffect(() => {
    if (!enabled || activeItems.length === 0) return undefined;
    let active = true;

    async function hydrateAll() {
      const nextMap = {};
      const pendingRemote = [];

      for (const item of activeItems) {
        const res = await resolveLocalPromoSource(item);
        if (!active) return;
        if (res.url) nextMap[item.id] = res.url;
        if (
          !res.isLocal &&
          res.url &&
          (res.url.startsWith('http://') || res.url.startsWith('https://'))
        ) {
          pendingRemote.push({ item, url: res.url });
        }
      }

      if (active) setUrlMap(nextMap);

      for (const entry of pendingRemote) {
        if (!active) return;
        const dl = await downloadMediaToSystem(entry.url, {
          title: entry.item.title || 'capa_frontal',
          kind: 'side-overlay',
        }).catch(() => ({ ok: false }));
        if (!active) return;
        if (dl?.ok && dl.localUrl) {
          setUrlMap((prev) => ({ ...prev, [entry.item.id]: dl.localUrl }));
          onSavedRef.current?.(entry.item.id, {
            mediaId: dl.mediaId || '',
            localNativePath: dl.localNativePath || '',
            localSizeBytes: dl.size || 0,
          });
        }
      }
    }

    hydrateAll();
    return () => {
      active = false;
    };
  }, [enabled, activeItems]);

  if (!enabled || activeItems.length === 0) return null;

  const clampedWidth = Math.min(60, Math.max(18, Number(widthPct) || 34));
  const clampedOpacity = Math.min(1, Math.max(0.2, (Number(opacity) || 95) / 100));

  const sidePosClass = side === 'right' ? 'right-0' : 'left-0';
  const heightClass = fullHeight ? 'inset-y-0 py-3' : 'top-14 bottom-16 py-2';
  const alignClass =
    align === 'top'
      ? 'justify-start'
      : align === 'bottom'
        ? 'justify-end'
        : 'justify-center';

  const animClass =
    transition === 'slide'
      ? 'gallery-anim-slide'
      : transition === 'zoom'
        ? 'gallery-anim-zoom'
        : transition === 'flip'
          ? 'gallery-anim-flip'
          : 'gallery-anim-fade';

  // MOSAIC / COLLAGE MODE with guaranteed carousel position swapping!
  if (mode === 'collage') {
    const readyItems = activeItems.filter((it) => Boolean(urlMap[it.id]));
    if (readyItems.length === 0) return null;

    const total = readyItems.length;
    const requestedSlots = Math.min(4, Math.max(2, Number(mosaicSlots) || 3));
    const slotCount = Math.min(total, requestedSlots);
    const heroSlotIdx = slotCount >= 3 ? 1 : 0;

    // Deterministic cyclic shift guarantees EVERY item visits EVERY slot position 0..slotCount-1!
    const arrangedSlots = [];
    for (let s = 0; s < slotCount; s += 1) {
      const idx =
        mosaicMotion === 'static' ? s % total : (mosaicStep + s) % total;
      arrangedSlots.push({
        slotIdx: s,
        item: readyItems[idx],
      });
    }

    return (
      <div
        data-side-overlay="collage"
        data-side-overlay-side={side}
        data-mosaic-motion={mosaicMotion}
        data-mosaic-step={mosaicStep}
        className={`pointer-events-none fixed z-[35] flex flex-col gap-2.5 px-3 bg-transparent ${sidePosClass} ${heightClass} ${alignClass}`}
        style={{
          width: `${clampedWidth}%`,
          opacity: clampedOpacity,
        }}
      >
        {arrangedSlots.map(({ slotIdx, item }) => {
          const isHero = mosaicMotion === 'spotlight' && slotIdx === heroSlotIdx;
          const slotAnimClass =
            mosaicMotion === 'static'
              ? ''
              : mosaicMotion === 'swap'
                ? slotIdx % 2 === 0
                  ? 'mosaic-anim-swap-l'
                  : 'mosaic-anim-swap-r'
                : isHero
                  ? 'mosaic-anim-spotlight'
                  : 'mosaic-anim-cascade';

          return (
            <div
              key={
                mosaicMotion === 'static'
                  ? `static_${slotIdx}_${item.id}`
                  : `slot_${slotIdx}_${item.id}_${mosaicStep}`
              }
              data-mosaic-slot={slotIdx}
              data-mosaic-item-id={item.id}
              style={{
                animationDelay:
                  mosaicMotion === 'static' ? undefined : `${slotIdx * 85}ms`,
              }}
              className={`${slotAnimClass} flex min-h-0 items-center justify-center bg-transparent overflow-hidden transition-all duration-500 ${
                isHero ? 'flex-[1.35]' : 'flex-1'
              }`}
            >
              <img
                src={urlMap[item.id]}
                alt={item.title || 'Diseño frontal'}
                decoding="async"
                className={`max-h-full max-w-full bg-transparent ${
                  fit === 'cover'
                    ? 'h-full w-full object-cover rounded-xl'
                    : 'h-full w-full object-contain'
                }`}
              />
            </div>
          );
        })}
      </div>
    );
  }

  // CAROUSEL MODE: single large transparent design rotating smoothly over Left or Right side
  const currentUrl = current ? urlMap[current.id] || '' : '';
  if (!currentUrl) return null;

  return (
    <div
      data-side-overlay="carousel"
      data-side-overlay-side={side}
      className={`pointer-events-none fixed z-[35] flex flex-col px-3 bg-transparent ${sidePosClass} ${heightClass} ${alignClass}`}
      style={{
        width: `${clampedWidth}%`,
        opacity: clampedOpacity,
      }}
    >
      <img
        src={currentUrl}
        alt={current.title || 'Diseño frontal'}
        decoding="async"
        className={`${animClass} max-h-full w-full bg-transparent transition-opacity duration-300 ${
          fit === 'cover' ? 'h-full object-cover rounded-xl' : 'object-contain'
        }`}
      />
    </div>
  );
});
