import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  downloadMediaToSystem,
  resolveLocalPromoSource,
} from '../lib/promoOptimizer';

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
          className={`h-6 w-6 border ${mutedFill}`}
        />
        <div className="flex flex-col items-center gap-0.5 -translate-y-1">
          <div
            style={{ borderRadius: `${miniR}px` }}
            className={`h-8 w-8 border-2 ${accentFill} shadow`}
          />
          <span className="h-0.5 w-4 rounded-full bg-white/90" />
        </div>
        <div
          style={{ borderRadius: `${miniR}px` }}
          className={`h-6 w-6 border ${mutedFill}`}
        />
        <div
          style={{ borderRadius: `${miniR}px` }}
          className={`h-6 w-6 border ${mutedFill}`}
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
  className = '',
  style = {},
  showDockIndicator = false,
}) {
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

  // Use cycle key on pop/hub animations so every rotation replays the crisp Samsung spring bounce
  const motionKey =
    samsungAnim === 'samsung-hub' || samsungAnim === 'samsung-pop'
      ? `${item.id}_${slotIdx}_${cycleKey}_${isFocused ? 'f' : 'n'}`
      : `${item.id}_${slotIdx}`;

  const cardSurface = transparentBg
    ? isFocused && samsungAnim !== 'none'
      ? 'bg-slate-950/20'
      : 'bg-transparent'
    : 'bg-slate-950/65 border border-white/15 shadow-xl shadow-black/50';

  const imgFitClass = imageFit === 'cover' ? 'object-cover' : 'object-contain';

  return (
    <div
      key={motionKey}
      data-gallery-tile
      data-gallery-focused={isFocused ? 'true' : 'false'}
      className={`relative flex flex-col items-center ${animClass} ${className}`}
      style={{ ...animStyle, ...style }}
    >
      <div
        className={`relative h-full w-full overflow-hidden transition-transform duration-500 ${cardSurface} ${
          showFocusRing ? 'samsung-focus-ring' : ''
        }`}
        style={{ borderRadius: `${radiusPx}px` }}
      >
        <img
          key={`${item.id}_${cycleKey}`}
          src={url}
          alt={item.title || 'Galería'}
          decoding="async"
          style={{ borderRadius: `${radiusPx}px` }}
          className={`${transitionClass} h-full w-full ${imgFitClass} bg-transparent ${
            transparentBg ? 'drop-shadow-[0_6px_18px_rgba(0,0,0,0.72)]' : ''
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
  const onSavedRef = useRef(onGalleryItemSavedLocal);
  onSavedRef.current = onGalleryItemSavedLocal;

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
    // 1. SINGLE HERO (modernized up to 880px + rounded + Samsung spring pop)
    if (layout === 'single') {
      const entry = pickAt(0);
      const heroH = Math.round(clampedSize * 0.72);
      return (
        <div style={{ width: `min(${clampedSize}px, 92vw)`, height: `min(${heroH}px, 80vh)` }}>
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
            className="h-full w-full"
          />
        </div>
      );
    }

    // 2. SAMSUNG TIZEN DOCK (Smart Hub Bottom Menu Inspired Row)
    if (layout === 'samsung-dock') {
      const slotCount = readyItems.length >= 4 ? 4 : Math.max(2, readyItems.length);
      // When <= 4 items, keep fixed order & hop the Samsung focus highlight across tiles!
      // When > 4 items, slide a rolling window while keeping center-left tile focused!
      const fixedDock = readyItems.length <= slotCount;
      const focusedSlot = fixedDock ? step % slotCount : 1;
      const entries = Array.from({ length: slotCount }, (_, i) =>
        fixedDock ? readyItems[i % readyItems.length] : pickAt(i)
      );
      const tileH = Math.max(88, Math.min(340, Math.round((clampedSize / slotCount) * 0.92)));

      return (
        <div
          className="flex items-end justify-center pt-3 pb-1"
          style={{
            width: `min(${clampedSize}px, 94vw)`,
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
                showDockIndicator
                className="flex-1 min-w-0"
                style={{
                  height: `${isFocus ? Math.round(tileH * 1.12) : tileH}px`,
                  zIndex: isFocus ? 15 : 5,
                  opacity: isFocus ? 1 : 0.86,
                }}
              />
            );
          })}
        </div>
      );
    }

    // 3. BENTO HERO COLLAGE (1 Large Hero Left + 2 Stacked Right)
    if (layout === 'bento-hero') {
      const e0 = pickAt(0);
      const e1 = pickAt(1);
      const e2 = pickAt(2);
      const bentoH = Math.round(clampedSize * 0.62);

      return (
        <div
          className="grid grid-cols-[1.55fr_1fr] grid-rows-2 p-1.5"
          style={{
            width: `min(${clampedSize}px, 92vw)`,
            height: `min(${bentoH}px, 78vh)`,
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
            className="h-full w-full"
          />
        </div>
      );
    }

    // 4. MOSAIC 2x2 GRID (4 Cards with Rotating Samsung Focus)
    if (layout === 'mosaic-2x2') {
      const entries = [pickAt(0), pickAt(1), pickAt(2), pickAt(3)];
      const focusedSlot = step % 4;
      const gridH = Math.round(clampedSize * 0.72);

      return (
        <div
          className="grid grid-cols-2 grid-rows-2 p-2"
          style={{
            width: `min(${clampedSize}px, 92vw)`,
            height: `min(${gridH}px, 80vh)`,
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
              className="h-full w-full"
              style={{ zIndex: idx === focusedSlot ? 10 : 1 }}
            />
          ))}
        </div>
      );
    }

    // 5. POLAROID 3D FAN (Center Elevated Hero + 2 Tilted Side Cards)
    if (layout === 'polaroid-fan') {
      const leftEntry = pickAt(readyItems.length - 1);
      const centerEntry = pickAt(0);
      const rightEntry = pickAt(1);
      const fanH = Math.round(clampedSize * 0.66);

      return (
        <div
          className="relative flex items-center justify-center py-3"
          style={{
            width: `min(${clampedSize}px, 92vw)`,
            height: `min(${fanH}px, 78vh)`,
          }}
        >
          <div
            className="absolute left-[4%] h-[78%] w-[44%] origin-bottom-right"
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
              className="h-full w-full opacity-85"
            />
          </div>
          <div
            className="absolute right-[4%] h-[78%] w-[44%] origin-bottom-left"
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
              className="h-full w-full opacity-85"
            />
          </div>
          <div className="relative z-20 h-[92%] w-[56%]">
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
              className="h-full w-full"
            />
          </div>
        </div>
      );
    }

    // 6. VERTICAL STACK PRO (3 Vertical Cards with Center Samsung Focus)
    const vEntries = [pickAt(0), pickAt(1), pickAt(2)];
    const colW = Math.min(clampedSize, 420);
    const colH = Math.min(Math.round(clampedSize * 1.12), 620);
    return (
      <div
        className="flex flex-col p-1.5"
        style={{
          width: `min(${colW}px, 86vw)`,
          height: `min(${colH}px, 82vh)`,
          gap: `${gapPx}px`,
        }}
      >
        {vEntries.map((entry, idx) => {
          const isMid = idx === 1;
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
      className="pointer-events-none fixed z-30 transition-all duration-300"
      style={{
        ...posStyle,
        opacity: Math.min(1, Math.max(0.15, (Number(opacity) || 88) / 100)),
      }}
    >
      <div
        className={
          transparentBg
            ? 'bg-transparent overflow-visible'
            : 'nexora-glass p-2.5 shadow-2xl shadow-black/60 overflow-visible'
        }
        style={transparentBg ? undefined : { borderRadius: `${outerRadius}px` }}
      >
        {renderBody()}
      </div>
    </div>
  );
});
