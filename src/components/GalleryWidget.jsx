import React, { useEffect, useMemo, useState } from 'react';
import { getMediaObjectUrl } from '../lib/mediaDb';
import { normalizeGoogleDriveUrl } from '../lib/urlParsers';

export default function GalleryWidget({
  enabled = false,
  items = [],
  position = 'bottom-left',
  sizePx = 210,
  opacity = 78,
  durationSec = 6,
  transition = 'fade',
  transparentBg = true,
}) {
  const activeItems = useMemo(
    () => items.filter((it) => it && it.enabled !== false),
    [items]
  );

  const [index, setIndex] = useState(0);
  const [resolvedUrl, setResolvedUrl] = useState('');

  const safeIndex = activeItems.length > 0 ? index % activeItems.length : 0;
  const current = activeItems[safeIndex] || null;

  // Cycle through gallery items automatically
  useEffect(() => {
    if (!enabled || activeItems.length <= 1) return;
    const ms = Math.max(2, Number(durationSec) || 6) * 1000;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % activeItems.length);
    }, ms);
    return () => clearInterval(timer);
  }, [enabled, activeItems.length, durationSec]);

  // Resolve IndexedDB local PNG/WebP/JPG or remote URL
  useEffect(() => {
    let active = true;
    async function load() {
      if (!enabled || !current) {
        if (active) setResolvedUrl('');
        return;
      }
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
  }, [enabled, current?.id, current?.mediaId, current?.url]);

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
}
