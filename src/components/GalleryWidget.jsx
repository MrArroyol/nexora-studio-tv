import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  downloadMediaToSystem,
  resolveLocalPromoSource,
} from '../lib/promoOptimizer';

export default React.memo(function GalleryWidget({
  enabled = false,
  items = [],
  position = 'bottom-left',
  sizePx = 210,
  opacity = 78,
  durationSec = 6,
  transition = 'fade',
  transparentBg = true,
  onGalleryItemSavedLocal,
}) {
  const activeItems = useMemo(
    () => items.filter((it) => it && it.enabled !== false),
    [items]
  );

  const [index, setIndex] = useState(0);
  // Map of itemId -> local URL (cached once so cycling every N sec uses 0 Wi-Fi & 0ms latency!)
  const [urlMap, setUrlMap] = useState({});
  const onSavedRef = useRef(onGalleryItemSavedLocal);
  onSavedRef.current = onGalleryItemSavedLocal;

  const safeIndex = activeItems.length > 0 ? index % activeItems.length : 0;
  const current = activeItems[safeIndex] || null;
  const resolvedUrl = current ? urlMap[current.id] || '' : '';

  // Cycle through gallery items automatically
  useEffect(() => {
    if (!enabled || activeItems.length <= 1) return;
    const ms = Math.max(2, Number(durationSec) || 6) * 1000;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % activeItems.length);
    }, ms);
    return () => clearInterval(timer);
  }, [enabled, activeItems.length, durationSec]);

  // Resolve ALL active gallery items ONCE to permanent local URLs.
  // Any legacy external HTTP URL is downloaded ONCE asynchronously in the background
  // and saved permanently to the system so it NEVER re-fetches over Wi-Fi during live streams!
  useEffect(() => {
    if (!enabled || activeItems.length === 0) return;
    let active = true;

    async function hydrateAll() {
      const nextMap = {};
      const pendingRemote = [];

      for (const item of activeItems) {
        const res = await resolveLocalPromoSource(item);
        if (!active) return;
        if (res.url) {
          nextMap[item.id] = res.url;
        }
        if (
          !res.isLocal &&
          res.url &&
          (res.url.startsWith('http://') || res.url.startsWith('https://'))
        ) {
          pendingRemote.push({ item, url: res.url });
        }
      }

      if (active) {
        setUrlMap(nextMap);
      }

      // Download any external gallery images sequentially once into permanent system storage
      for (const entry of pendingRemote) {
        if (!active) return;
        const dl = await downloadMediaToSystem(entry.url, {
          title: entry.item.title || 'galeria',
          kind: 'gallery',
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

  if (!enabled || !current || !resolvedUrl) return null;

  const posClass =
    position === 'top-left'
      ? 'top-16 left-5'
      : position === 'top-right'
        ? 'top-16 right-5'
        : position === 'bottom-right'
          ? 'bottom-16 right-5'
          : 'bottom-16 left-5';

  const animClass =
    transition === 'slide'
      ? 'gallery-anim-slide'
      : transition === 'zoom'
        ? 'gallery-anim-zoom'
        : transition === 'flip'
          ? 'gallery-anim-flip'
          : 'gallery-anim-fade';

  const clampedSize = Math.min(360, Math.max(110, Number(sizePx) || 210));

  return (
    <div
      className={`pointer-events-none fixed z-30 transition-all duration-300 ${posClass}`}
      style={{ opacity: Math.min(1, Math.max(0.15, (Number(opacity) || 78) / 100)) }}
    >
      <div
        className={`overflow-hidden ${
          transparentBg
            ? 'bg-transparent'
            : 'nexora-glass rounded-2xl p-2 shadow-2xl shadow-black/50'
        }`}
        style={{ width: `${clampedSize}px` }}
      >
        <img
          src={resolvedUrl}
          alt={current.title || 'Galería'}
          decoding="async"
          style={{ maxHeight: `${clampedSize}px` }}
          className={`${animClass} mx-auto w-full object-contain bg-transparent drop-shadow-[0_6px_18px_rgba(0,0,0,0.75)] transition-opacity duration-300`}
        />
      </div>
    </div>
  );
});
