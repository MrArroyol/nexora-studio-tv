import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  downloadMediaToSystem,
  resolveLocalPromoSource,
} from '../lib/promoOptimizer';

function clampAspectRatio(ratio, minR = 0.28, maxR = 3.5) {
  if (!Number.isFinite(ratio) || ratio <= 0) return null;
  return Math.min(maxR, Math.max(minR, ratio));
}

/**
 * Computes exact pixel dimensions that hug an image's real natural aspect ratio
 * inside (maxW × maxH) with ZERO letterboxing/pillarboxing or empty margins!
 */
function computeFittedBox(maxW, maxH, ratio) {
  const safeMaxW = Math.max(48, Math.round(Number(maxW) || 240));
  const safeMaxH = Math.max(48, Math.round(Number(maxH) || 240));
  const r = clampAspectRatio(ratio);
  if (!r) return null;

  if (safeMaxW / safeMaxH > r) {
    const h = safeMaxH;
    const w = Math.max(44, Math.min(safeMaxW, Math.round(h * r)));
    return { width: w, height: h };
  }
  const w = safeMaxW;
  const h = Math.max(44, Math.min(safeMaxH, Math.round(w / r)));
  return { width: w, height: h };
}

/**
 * Compact live visual diagram used inside Ajustes -> Widgets -> Galería PNG
 * so the user immediately sees each collage geometry, rounded corners and Samsung focus style.
 */
export function GalleryLayoutMiniPreview({
  layoutId = 'samsung-dock',
  radiusPx = 22,
  active = false,
}) {
  const miniR = Math.min(12, Math.max(2, Math.round((Number(radiusPx) || 0) * 0.28)));
  const accentFill = active
    ? 'bg-emerald-400/85 border-white/80'
    : 'bg-cyan-400/55 border-cyan-200/55';
  const mutedFill = active
    ? 'bg-white/25 border-white/35'
    : 'bg-white/12 border-white/20';

  if (layoutId === 'single') {
    return (
      <div className="flex h-12 w-full items-center justify-center">
        <div
          style={{ borderRadius: `${miniR}px` }}
          className={`h-10 w-16 border ${accentFill} shadow-sm`}
        />
      </div>
    );
  }

  if (layoutId === 'samsung-dock') {
    return (
      <div className="flex h-12 w-full items-end justify-center gap-1.5 pb-1">
        <div
          style={{ borderRadius: `${miniR}px` }}
          className={`h-6 w-5 border ${mutedFill}`}
        />
        <div className="flex flex-col items-center gap-0.5 -translate-y-1">
          <div
            style={{ borderRadius: `${miniR}px` }}
            className={`h-8 w-10 border-2 ${accentFill} shadow`}
          />
          <span className="h-0.5 w-4 rounded-full bg-white/90" />
        </div>
        <div
          style={{ borderRadius: `${miniR}px` }}
          className={`h-6 w-6 border ${mutedFill}`}
        />
        <div
          style={{ borderRadius: `${miniR}px` }}
          className={`h-6 w-8 border ${mutedFill}`}
        />
      </div>
    );
  }

  if (layoutId === 'bento-hero') {
    return (
      <div className="grid h-12 w-full grid-cols-[1.5fr_1fr] grid-rows-2 gap-1 px-3 py-0.5">
        <div
          style={{ borderRadius: `${miniR}px` }}
          className={`row-span-2 border ${accentFill}`}
        />
        <div
          style={{ borderRadius: `${Math.max(2, miniR - 2)}px` }}
          className={`border ${mutedFill}`}
        />
        <div
          style={{ borderRadius: `${Math.max(2, miniR - 2)}px` }}
          className={`border ${mutedFill}`}
        />
      </div>
    );
  }

  if (layoutId === 'mosaic-2x2') {
    return (
      <div className="grid h-12 w-full grid-cols-2 grid-rows-2 gap-1 px-4 py-0.5">
        <div style={{ borderRadius: `${Math.max(2, miniR - 2)}px` }} className={`border ${accentFill}`} />
        <div style={{ borderRadius: `${Math.max(2, miniR - 2)}px` }} className={`border ${mutedFill}`} />
        <div style={{ borderRadius: `${Math.max(2, miniR - 2)}px` }} className={`border ${mutedFill}`} />
        <div style={{ borderRadius: `${Math.max(2, miniR - 2)}px` }} className={`border ${mutedFill}`} />
      </div>
    );
  }

  if (layoutId === 'polaroid-fan') {
    return (
      <div className="relative flex h-12 w-full items-center justify-center">
        <div
          style={{ borderRadius: `${miniR}px` }}
          className={`absolute left-[22%] h-8 w-7 -rotate-12 border ${mutedFill}`}
        />
        <div
          style={{ borderRadius: `${miniR}px` }}
          className={`absolute right-[22%] h-8 w-7 rotate-12 border ${mutedFill}`}
        />
        <div
          style={{ borderRadius: `${miniR}px` }}
          className={`relative z-10 h-9 w-9 -translate-y-0.5 border-2 ${accentFill} shadow`}
        />
      </div>
    );
  }

  // vertical-stack
  return (
    <div className="flex h-12 w-full flex-col items-center justify-center gap-0.5">
      <div style={{ borderRadius: `${Math.max(2, miniR - 3)}px` }} className={`h-2.5 w-10 border ${mutedFill}`} />
      <div style={{ borderRadius: `${Math.max(2, miniR - 2)}px` }} className={`h-4 w-12 border-2 ${accentFill}`} />
      <div style={{ borderRadius: `${Math.max(2, miniR - 3)}px` }} className={`h-2.5 w-10 border ${mutedFill}`} />
    </div>
  );
}

function GalleryTile({
  item,
  url,
  radiusPx,
  imageFit,
  transparentBg,
  isFocused,
  slotIdx,
  cycleKey,
  samsungAnim,
  transitionClass,
  maxWidth,
  maxHeight,
  naturalRatio,
  onReportRatio,
  className = '',
  style = {},
  showDockIndicator = false,
}) {
  // Adaptive per-image border mode (default whenever user hasn't picked fixed-crop 'cover')
  const adaptiveBorder = imageFit !== 'cover';
  const fitted = adaptiveBorder ? computeFittedBox(maxWidth, maxHeight, naturalRatio) : null;

  // Compute Samsung Smart Hub / Tizen animation class & stagger delay
  let animClass = '';
  const animStyle = {};

  if (samsungAnim === 'samsung-hub') {
    animClass = isFocused ? 'samsung-tile-focus' : 'samsung-tile-pop';
    if (!isFocused) {
      animStyle.animationDelay = `${slotIdx * 75}ms`;
    }
  } else if (samsungAnim === 'samsung-wave') {
    animClass = 'samsung-tile-wave';
    animStyle.animationDelay = `${slotIdx * 230}ms`;
  } else if (samsungAnim === 'samsung-pop') {
    animClass = 'samsung-tile-pop';
    animStyle.animationDelay = `${slotIdx * 85}ms`;
  } else if (samsungAnim === 'float-zen') {
    animClass = 'samsung-tile-float';
    animStyle.animationDelay = `${slotIdx * 260}ms`;
  }

  const showFocusRing =
    isFocused && (samsungAnim === 'samsung-hub' || samsungAnim === 'samsung-pop');
  const showSheen = isFocused && samsungAnim === 'samsung-hub';

  const motionKey =
    samsungAnim === 'samsung-hub' || samsungAnim === 'samsung-pop'
      ? `${item.id}_${slotIdx}_${cycleKey}_${isFocused ? 'f' : 'n'}`
      : `${item.id}_${slotIdx}`;

  // Clean border hugging the exact image edges
  const cardSurface = transparentBg
    ? showFocusRing
      ? 'bg-transparent'
      : 'bg-transparent border border-white/25 shadow-lg shadow-black/45'
    : 'bg-slate-950/60 border border-white/20 shadow-xl shadow-black/55';

  const handleImgLoad = (e) => {
    const nw = e.currentTarget.naturalWidth;
    const nh = e.currentTarget.naturalHeight;
    if (nw > 0 && nh > 0 && onReportRatio) {
      onReportRatio(item.id, nw / nh);
    }
  };

  // Dynamic frame dimensions: exact fitted width & height when known, CSS shrink-wrap fallback before load
  const frameStyle = {
    borderRadius: `${radiusPx}px`,
    ...(adaptiveBorder
      ? fitted
        ? { width: `${fitted.width}px`, height: `${fitted.height}px` }
        : {
            maxWidth: maxWidth ? `${Math.round(maxWidth)}px` : '100%',
            maxHeight: maxHeight ? `${Math.round(maxHeight)}px` : '100%',
          }
      : {}),
  };

  const frameSizeClass = adaptiveBorder
    ? fitted
      ? 'block'
      : 'inline-flex items-center justify-center w-fit h-fit'
    : 'h-full w-full';

  // When fitted matches exact natural aspect ratio, object-cover fills 100.0% of rounded corners with 0 cropping & 0 gap
  const imgClass = adaptiveBorder
    ? fitted
      ? 'block h-full w-full object-cover'
      : 'block w-auto h-auto max-w-full max-h-full object-contain'
    : 'block h-full w-full object-cover';

  return (
    <div
      key={motionKey}
      data-gallery-tile
      data-gallery-focused={isFocused ? 'true' : 'false'}
      data-gallery-adaptive={adaptiveBorder ? 'true' : 'false'}
      className={`relative flex flex-col items-center justify-center ${animClass} ${className}`}
      style={{ ...animStyle, ...style }}
    >
      <div
        data-gallery-frame
        data-gallery-item-id={item.id}
        data-gallery-fitted-w={fitted ? fitted.width : ''}
        data-gallery-fitted-h={fitted ? fitted.height : ''}
        className={`relative overflow-hidden transition-[width,height,border-radius,transform] duration-500 ease-out ${frameSizeClass} ${cardSurface} ${
          showFocusRing ? 'samsung-focus-ring' : ''
        }`}
        style={frameStyle}
      >
        <img
          key={`${item.id}_${cycleKey}`}
          src={url}
          alt={item.title || 'Galería'}
          decoding="async"
          onLoad={handleImgLoad}
          style={{
            borderRadius: `${radiusPx}px`,
            ...(adaptiveBorder && !fitted
              ? {
                  maxWidth: maxWidth ? `${Math.round(maxWidth)}px` : '100%',
                  maxHeight: maxHeight ? `${Math.round(maxHeight)}px` : '100%',
                }
              : {}),
          }}
          className={`${transitionClass} ${imgClass} bg-transparent ${
            transparentBg ? 'drop-shadow-[0_6px_18px_rgba(0,0,0,0.68)]' : ''
          }`}
        />
        {showSheen && <span key={`sheen_${cycleKey}_${slotIdx}`} className="samsung-sheen-bar" />}
      </div>
      {showDockIndicator && (
        <span
          className={`mt-1.5 h-1 rounded-full transition-all duration-300 ${
            isFocused
              ? 'w-7 bg-white shadow-[0_0_10px_rgba(255,255,255,0.9)]'
              : 'w-2 bg-white/25'
          }`}
        />
      )}
    </div>
  );
}

export default React.memo(function GalleryWidget({
  enabled = false,
  items = [],
  layout = 'samsung-dock',
  position = 'bottom-left',
  centerOffset = 0,
  sizePx = 320,
  radiusPx = 22,
  samsungAnim = 'samsung-hub',
  imageFit = 'contain',
  opacity = 88,
  durationSec = 6,
  transition = 'fade',
  transparentBg = true,
  onGalleryItemSavedLocal,
}) {
  const activeItems = useMemo(
    () => items.filter((it) => it && it.enabled !== false),
    [items]
  );

  const [step, setStep] = useState(0);
  // Map of itemId -> local URL (cached once so cycling every N sec uses 0 Wi-Fi & 0ms latency!)
  const [urlMap, setUrlMap] = useState({});
  // Map of itemId -> natural aspect ratio (naturalWidth / naturalHeight) for tight per-image border fitting!
  const [aspectMap, setAspectMap] = useState({});
  const [vp, setVp] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 720,
  }));

  const onSavedRef = useRef(onGalleryItemSavedLocal);
  onSavedRef.current = onGalleryItemSavedLocal;

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onResize = () => {
      setVp({ w: window.innerWidth || 1280, h: window.innerHeight || 720 });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleReportRatio = useCallback((itemId, ratio) => {
    const safe = clampAspectRatio(ratio);
    if (!itemId || !safe) return;
    setAspectMap((prev) => {
      const existing = prev[itemId];
      if (existing && Math.abs(existing - safe) < 0.01) return prev;
      return { ...prev, [itemId]: safe };
    });
  }, []);

  // Cycle automatically across images (and focus slots in Samsung Dock / collages)
  useEffect(() => {
    if (!enabled || activeItems.length === 0) return;
    if (activeItems.length <= 1 && layout === 'single') return;
    const ms = Math.max(2, Number(durationSec) || 6) * 1000;
    const timer = setInterval(() => {
      setStep((prev) => prev + 1);
    }, ms);
    return () => clearInterval(timer);
  }, [enabled, activeItems.length, durationSec, layout]);

  // Resolve ALL active gallery items ONCE to permanent local URLs.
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

  const readyItems = useMemo(
    () =>
      activeItems
        .map((item) => ({ item, url: urlMap[item.id] || '' }))
        .filter((entry) => Boolean(entry.url)),
    [activeItems, urlMap]
  );

  if (!enabled || readyItems.length === 0) return null;

  const animClass =
    transition === 'slide'
      ? 'gallery-anim-slide'
      : transition === 'zoom'
        ? 'gallery-anim-zoom'
        : transition === 'flip'
          ? 'gallery-anim-flip'
          : 'gallery-anim-fade';

  // Expanded Ultra Size Range: 110px -> 880px (+520px beyond previous 360px cap!)
  const clampedSize = Math.min(880, Math.max(110, Number(sizePx) || 320));
  const clampedRadius = Math.min(56, Math.max(0, Number(radiusPx ?? 22)));
  const clampedOffset = Math.min(100, Math.max(0, Number(centerOffset) || 0));
  const t = clampedOffset / 100; // 0 = corner, 1 = dead center of screen
  const gapPx = Math.max(8, Math.min(18, Math.round(clampedSize * 0.025)));
  const outerRadius = Math.min(60, clampedRadius + 6);
  const adaptiveMode = imageFit !== 'cover';

  const maxViewportW = Math.round(vp.w * 0.92);
  const maxViewportH = Math.round(vp.h * 0.78);

  // Smooth corner-to-center interpolation that works symmetrically on any TV resolution
  let posStyle = {};
  if (position === 'center' || clampedOffset >= 100) {
    posStyle = {
      left: '50%',
      top: '50%',
      transform: 'translate(-50%, -50%)',
    };
  } else {
    const xPct = (1.6 + (50 - 1.6) * t).toFixed(2);
    const yPct = (9 + (50 - 9) * t).toFixed(2);
    if (position === 'top-left') {
      posStyle = {
        left: `${xPct}%`,
        top: `${yPct}%`,
        transform: `translate(${(-50 * t).toFixed(2)}%, ${(-50 * t).toFixed(2)}%)`,
      };
    } else if (position === 'top-right') {
      posStyle = {
        right: `${xPct}%`,
        top: `${yPct}%`,
        transform: `translate(${(50 * t).toFixed(2)}%, ${(-50 * t).toFixed(2)}%)`,
      };
    } else if (position === 'bottom-right') {
      posStyle = {
        right: `${xPct}%`,
        bottom: `${yPct}%`,
        transform: `translate(${(50 * t).toFixed(2)}%, ${(50 * t).toFixed(2)}%)`,
      };
    } else {
      // bottom-left (default)
      posStyle = {
        left: `${xPct}%`,
        bottom: `${yPct}%`,
        transform: `translate(${(-50 * t).toFixed(2)}%, ${(50 * t).toFixed(2)}%)`,
      };
    }
  }

  const pickAt = (offset) => readyItems[(step + offset) % readyItems.length];

  const renderBody = () => {
    // 1. SINGLE HERO — Dynamically morphs rounded border to hug EACH image's exact aspect ratio!
    if (layout === 'single') {
      const entry = pickAt(0);
      const boundW = Math.min(clampedSize, maxViewportW);
      const boundH = Math.min(Math.round(clampedSize * 0.86), maxViewportH);
      return (
        <div
          className="inline-flex items-center justify-center"
          style={
            adaptiveMode
              ? { maxWidth: `${boundW}px`, maxHeight: `${boundH}px` }
              : { width: `${boundW}px`, height: `${boundH}px` }
          }
        >
          <GalleryTile
            item={entry.item}
            url={entry.url}
            radiusPx={clampedRadius}
            imageFit={imageFit}
            transparentBg={transparentBg}
            isFocused
            slotIdx={0}
            cycleKey={step}
            samsungAnim={samsungAnim}
            transitionClass={animClass}
            maxWidth={boundW}
            maxHeight={boundH}
            naturalRatio={aspectMap[entry.item.id]}
            onReportRatio={handleReportRatio}
            className={adaptiveMode ? '' : 'h-full w-full'}
          />
        </div>
      );
    }

    // 2. SAMSUNG TIZEN DOCK — Each tile adapts its width/border tightly to its own photo's proportions!
    if (layout === 'samsung-dock') {
      const slotCount = readyItems.length >= 4 ? 4 : Math.max(2, readyItems.length);
      const fixedDock = readyItems.length <= slotCount;
      const focusedSlot = fixedDock ? step % slotCount : 1;
      const entries = Array.from({ length: slotCount }, (_, i) =>
        fixedDock ? readyItems[i % readyItems.length] : pickAt(i)
      );
      const baseTileH = Math.max(82, Math.min(340, Math.round((clampedSize / slotCount) * 0.96)));
      const dockMaxW = Math.min(clampedSize, Math.round(vp.w * 0.94));

      if (adaptiveMode) {
        const rawWidths = entries.map((entry, idx) => {
          const r = clampAspectRatio(aspectMap[entry.item.id] || 1, 0.45, 2.1) || 1;
          const h = idx === focusedSlot ? baseTileH * 1.14 : baseTileH;
          return h * r;
        });
        const totalRawW =
          rawWidths.reduce((a, b) => a + b, 0) + gapPx * Math.max(0, slotCount - 1);
        const scale = totalRawW > dockMaxW ? dockMaxW / totalRawW : 1;

        return (
          <div
            className="inline-flex items-end justify-center pt-3 pb-1"
            style={{
              maxWidth: `${dockMaxW}px`,
              gap: `${gapPx}px`,
            }}
          >
            {entries.map((entry, idx) => {
              const isFocus = idx === focusedSlot;
              const tileH = Math.max(54, Math.round((isFocus ? baseTileH * 1.14 : baseTileH) * scale));
              const tileMaxW = Math.max(48, Math.round(tileH * 2.1));
              return (
                <GalleryTile
                  key={`dock_${idx}`}
                  item={entry.item}
                  url={entry.url}
                  radiusPx={clampedRadius}
                  imageFit={imageFit}
                  transparentBg={transparentBg}
                  isFocused={isFocus}
                  slotIdx={idx}
                  cycleKey={step}
                  samsungAnim={samsungAnim}
                  transitionClass={animClass}
                  maxWidth={tileMaxW}
                  maxHeight={tileH}
                  naturalRatio={aspectMap[entry.item.id]}
                  onReportRatio={handleReportRatio}
                  showDockIndicator
                  className="shrink-0"
                  style={{
                    zIndex: isFocus ? 15 : 5,
                    opacity: isFocus ? 1 : 0.88,
                  }}
                />
              );
            })}
          </div>
        );
      }

      // Cover (fixed-box) dock fallback
      return (
        <div
          className="flex items-end justify-center pt-3 pb-1"
          style={{
            width: `${dockMaxW}px`,
            gap: `${gapPx}px`,
          }}
        >
          {entries.map((entry, idx) => {
            const isFocus = idx === focusedSlot;
            return (
              <GalleryTile
                key={`dock_${idx}`}
                item={entry.item}
                url={entry.url}
                radiusPx={clampedRadius}
                imageFit={imageFit}
                transparentBg={transparentBg}
                isFocused={isFocus}
                slotIdx={idx}
                cycleKey={step}
                samsungAnim={samsungAnim}
                transitionClass={animClass}
                onReportRatio={handleReportRatio}
                showDockIndicator
                className="flex-1 min-w-0"
                style={{
                  height: `${isFocus ? Math.round(baseTileH * 1.12) : baseTileH}px`,
                  zIndex: isFocus ? 15 : 5,
                  opacity: isFocus ? 1 : 0.86,
                }}
              />
            );
          })}
        </div>
      );
    }

    // 3. BENTO HERO COLLAGE (1 Large Hero Left + 2 Stacked Right, each frame hugging its photo!)
    if (layout === 'bento-hero') {
      const e0 = pickAt(0);
      const e1 = pickAt(1);
      const e2 = pickAt(2);
      const bentoW = Math.min(clampedSize, maxViewportW);
      const bentoH = Math.min(Math.round(clampedSize * 0.64), maxViewportH);
      const leftMaxW = Math.round((bentoW - gapPx - 12) * 0.6);
      const rightMaxW = Math.round((bentoW - gapPx - 12) * 0.4);
      const rightMaxH = Math.round((bentoH - gapPx - 12) / 2);

      return (
        <div
          className="grid grid-cols-[1.55fr_1fr] grid-rows-2 items-center justify-items-center p-1.5"
          style={{
            width: `${bentoW}px`,
            height: `${bentoH}px`,
            gap: `${gapPx}px`,
          }}
        >
          <GalleryTile
            item={e0.item}
            url={e0.url}
            radiusPx={clampedRadius}
            imageFit={imageFit}
            transparentBg={transparentBg}
            isFocused
            slotIdx={0}
            cycleKey={step}
            samsungAnim={samsungAnim}
            transitionClass={animClass}
            maxWidth={leftMaxW}
            maxHeight={bentoH - 12}
            naturalRatio={aspectMap[e0.item.id]}
            onReportRatio={handleReportRatio}
            className="row-span-2 h-full w-full"
          />
          <GalleryTile
            item={e1.item}
            url={e1.url}
            radiusPx={Math.max(4, Math.round(clampedRadius * 0.82))}
            imageFit={imageFit}
            transparentBg={transparentBg}
            isFocused={false}
            slotIdx={1}
            cycleKey={step}
            samsungAnim={samsungAnim}
            transitionClass={animClass}
            maxWidth={rightMaxW}
            maxHeight={rightMaxH}
            naturalRatio={aspectMap[e1.item.id]}
            onReportRatio={handleReportRatio}
            className="h-full w-full"
          />
          <GalleryTile
            item={e2.item}
            url={e2.url}
            radiusPx={Math.max(4, Math.round(clampedRadius * 0.82))}
            imageFit={imageFit}
            transparentBg={transparentBg}
            isFocused={false}
            slotIdx={2}
            cycleKey={step}
            samsungAnim={samsungAnim}
            transitionClass={animClass}
            maxWidth={rightMaxW}
            maxHeight={rightMaxH}
            naturalRatio={aspectMap[e2.item.id]}
            onReportRatio={handleReportRatio}
            className="h-full w-full"
          />
        </div>
      );
    }

    // 4. MOSAIC 2x2 GRID (4 Cards with Rotating Samsung Focus, each border fitted to its image!)
    if (layout === 'mosaic-2x2') {
      const entries = [pickAt(0), pickAt(1), pickAt(2), pickAt(3)];
      const focusedSlot = step % 4;
      const gridW = Math.min(clampedSize, maxViewportW);
      const gridH = Math.min(Math.round(clampedSize * 0.72), maxViewportH);
      const cellW = Math.round((gridW - gapPx - 16) / 2);
      const cellH = Math.round((gridH - gapPx - 16) / 2);

      return (
        <div
          className="grid grid-cols-2 grid-rows-2 items-center justify-items-center p-2"
          style={{
            width: `${gridW}px`,
            height: `${gridH}px`,
            gap: `${gapPx}px`,
          }}
        >
          {entries.map((entry, idx) => (
            <GalleryTile
              key={`m2x2_${idx}`}
              item={entry.item}
              url={entry.url}
              radiusPx={Math.max(4, Math.round(clampedRadius * 0.85))}
              imageFit={imageFit}
              transparentBg={transparentBg}
              isFocused={idx === focusedSlot}
              slotIdx={idx}
              cycleKey={step}
              samsungAnim={samsungAnim}
              transitionClass={animClass}
              maxWidth={cellW}
              maxHeight={cellH}
              naturalRatio={aspectMap[entry.item.id]}
              onReportRatio={handleReportRatio}
              className="h-full w-full"
              style={{ zIndex: idx === focusedSlot ? 10 : 1 }}
            />
          ))}
        </div>
      );
    }

    // 5. POLAROID 3D FAN (Center Elevated Hero + 2 Tilted Side Cards — each hugs its own photo!)
    if (layout === 'polaroid-fan') {
      const leftEntry = pickAt(readyItems.length - 1);
      const centerEntry = pickAt(0);
      const rightEntry = pickAt(1);
      const fanW = Math.min(clampedSize, maxViewportW);
      const fanH = Math.min(Math.round(clampedSize * 0.68), maxViewportH);

      return (
        <div
          className="relative flex items-center justify-center py-3"
          style={{
            width: `${fanW}px`,
            height: `${fanH}px`,
          }}
        >
          <div
            className="absolute left-[4%] flex h-[78%] w-[44%] items-center justify-center origin-bottom-right"
            style={{ transform: 'rotate(-7deg) translateY(8px)' }}
          >
            <GalleryTile
              item={leftEntry.item}
              url={leftEntry.url}
              radiusPx={clampedRadius}
              imageFit={imageFit}
              transparentBg={transparentBg}
              isFocused={false}
              slotIdx={0}
              cycleKey={step}
              samsungAnim={samsungAnim}
              transitionClass={animClass}
              maxWidth={Math.round(fanW * 0.44)}
              maxHeight={Math.round(fanH * 0.78)}
              naturalRatio={aspectMap[leftEntry.item.id]}
              onReportRatio={handleReportRatio}
              className="h-full w-full opacity-85"
            />
          </div>
          <div
            className="absolute right-[4%] flex h-[78%] w-[44%] items-center justify-center origin-bottom-left"
            style={{ transform: 'rotate(7deg) translateY(8px)' }}
          >
            <GalleryTile
              item={rightEntry.item}
              url={rightEntry.url}
              radiusPx={clampedRadius}
              imageFit={imageFit}
              transparentBg={transparentBg}
              isFocused={false}
              slotIdx={2}
              cycleKey={step}
              samsungAnim={samsungAnim}
              transitionClass={animClass}
              maxWidth={Math.round(fanW * 0.44)}
              maxHeight={Math.round(fanH * 0.78)}
              naturalRatio={aspectMap[rightEntry.item.id]}
              onReportRatio={handleReportRatio}
              className="h-full w-full opacity-85"
            />
          </div>
          <div className="relative z-20 flex h-[92%] w-[56%] items-center justify-center">
            <GalleryTile
              item={centerEntry.item}
              url={centerEntry.url}
              radiusPx={clampedRadius}
              imageFit={imageFit}
              transparentBg={transparentBg}
              isFocused
              slotIdx={1}
              cycleKey={step}
              samsungAnim={samsungAnim}
              transitionClass={animClass}
              maxWidth={Math.round(fanW * 0.56)}
              maxHeight={Math.round(fanH * 0.92)}
              naturalRatio={aspectMap[centerEntry.item.id]}
              onReportRatio={handleReportRatio}
              className="h-full w-full"
            />
          </div>
        </div>
      );
    }

    // 6. VERTICAL STACK PRO (3 Vertical Cards with Center Samsung Focus — each hugs its own photo!)
    const vEntries = [pickAt(0), pickAt(1), pickAt(2)];
    const colW = Math.min(clampedSize, 420, maxViewportW);
    const colH = Math.min(Math.round(clampedSize * 1.12), 620, maxViewportH);
    return (
      <div
        className="flex flex-col items-center p-1.5"
        style={{
          width: `${colW}px`,
          height: `${colH}px`,
          gap: `${gapPx}px`,
        }}
      >
        {vEntries.map((entry, idx) => {
          const isMid = idx === 1;
          const slotMaxH = Math.round(
            (colH - gapPx * 2 - 12) * (isMid ? 0.43 : 0.285)
          );
          return (
            <GalleryTile
              key={`vstack_${idx}`}
              item={entry.item}
              url={entry.url}
              radiusPx={Math.max(4, Math.round(clampedRadius * 0.85))}
              imageFit={imageFit}
              transparentBg={transparentBg}
              isFocused={isMid}
              slotIdx={idx}
              cycleKey={step}
              samsungAnim={samsungAnim}
              transitionClass={animClass}
              maxWidth={colW - 12}
              maxHeight={slotMaxH}
              naturalRatio={aspectMap[entry.item.id]}
              onReportRatio={handleReportRatio}
              className="w-full"
              style={{
                flex: isMid ? '1.35 1 0%' : '0.9 1 0%',
                zIndex: isMid ? 10 : 2,
              }}
            />
          );
        })}
      </div>
    );
  };

  return (
    <div
      data-gallery-widget
      data-gallery-layout={layout}
      data-gallery-size={clampedSize}
      data-gallery-radius={clampedRadius}
      data-gallery-samsung-anim={samsungAnim}
      data-gallery-position={position}
      data-gallery-center-offset={clampedOffset}
      data-gallery-adaptive-border={adaptiveMode ? 'true' : 'false'}
      className="pointer-events-none fixed z-30 transition-all duration-300"
      style={{
        ...posStyle,
        opacity: Math.min(1, Math.max(0.15, (Number(opacity) || 88) / 100)),
      }}
    >
      <div
        className={
          transparentBg
            ? 'w-fit h-fit bg-transparent overflow-visible'
            : 'w-fit h-fit nexora-glass p-2.5 shadow-2xl shadow-black/60 overflow-visible transition-all duration-500'
        }
        style={transparentBg ? undefined : { borderRadius: `${outerRadius}px` }}
      >
        {renderBody()}
      </div>
    </div>
  );
});
