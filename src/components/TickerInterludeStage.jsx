import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Film, Image as ImageIcon, Play, Sparkles, Tv, Volume2, X } from 'lucide-react';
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

const TICKER_SIZE_MAP = {
  sm: {
    cardW: 'w-[275px]',
    dockW: 'w-[268px]',
    polaroidW: 'w-[252px]',
    ribbonW: 'w-[260px]',
    mediaH: 'h-[154px]',
    capsuleW: 'w-[380px] max-w-[92vw]',
    capsuleMedia: 'h-[96px] w-[156px]',
    capsulePureW: 'w-[290px] max-w-[90vw]',
    capsulePureH: 'h-[164px]',
    drawerMedia: 'h-[96px] w-[170px]',
    drawerPureH: 'h-[160px]',
  },
  md: {
    cardW: 'w-[360px] max-w-[90vw]',
    dockW: 'w-[355px] max-w-[90vw]',
    polaroidW: 'w-[335px] max-w-[90vw]',
    ribbonW: 'w-[350px] max-w-[90vw]',
    mediaH: 'h-[202px]',
    capsuleW: 'w-[500px] max-w-[92vw]',
    capsuleMedia: 'h-[126px] w-[220px]',
    capsulePureW: 'w-[390px] max-w-[92vw]',
    capsulePureH: 'h-[218px]',
    drawerMedia: 'h-[128px] w-[228px]',
    drawerPureH: 'h-[206px]',
  },
  lg: {
    cardW: 'w-[480px] max-w-[90vw]',
    dockW: 'w-[475px] max-w-[90vw]',
    polaroidW: 'w-[445px] max-w-[90vw]',
    ribbonW: 'w-[465px] max-w-[90vw]',
    mediaH: 'h-[270px]',
    capsuleW: 'w-[650px] max-w-[94vw]',
    capsuleMedia: 'h-[170px] w-[300px]',
    capsulePureW: 'w-[520px] max-w-[92vw]',
    capsulePureH: 'h-[292px]',
    drawerMedia: 'h-[166px] w-[296px]',
    drawerPureH: 'h-[274px]',
  },
  xl: {
    cardW: 'w-[630px] max-w-[92vw]',
    dockW: 'w-[625px] max-w-[92vw]',
    polaroidW: 'w-[580px] max-w-[92vw]',
    ribbonW: 'w-[610px] max-w-[92vw]',
    mediaH: 'h-[354px]',
    capsuleW: 'w-[820px] max-w-[95vw]',
    capsuleMedia: 'h-[222px] w-[392px]',
    capsulePureW: 'w-[670px] max-w-[94vw]',
    capsulePureH: 'h-[376px]',
    drawerMedia: 'h-[214px] w-[380px]',
    drawerPureH: 'h-[356px]',
  },
};

const ALL_DESIGN_IDS = [
  'broadcast-riser',
  'dock-spotlight',
  'cinema-drawer',
  'polaroid-float',
  'split-ribbon',
  'orbit-capsule',
];

const CENTER_SIZE_MAP = {
  sm: 'w-[44vw] min-w-[320px] max-w-[520px]',
  md: 'w-[58vw] min-w-[420px] max-w-[720px]',
  lg: 'w-[74vw] min-w-[520px] max-w-[960px]',
  xl: 'w-[88vw] min-w-[600px] max-w-[1180px]',
};

/**
 * RAM-safe media renderer for ticker/center interludes.
 * Supports non-destructive video trimming (trimStartSec / trimEndSec), optional audio takeover,
 * local system storage (0 Wi-Fi), and explicit hardware MediaCodec flush on unmount!
 */
function InterludeMediaViewport({
  item,
  resolvedUrl,
  className = '',
  transparentGallery = false,
  unmuted = false,
  finishOnEnd = false,
  onMediaEnded,
  onDurationResolved,
}) {
  const videoRef = useRef(null);
  const endedFiredRef = useRef(false);
  const onMediaEndedRef = useRef(onMediaEnded);
  onMediaEndedRef.current = onMediaEnded;
  const onDurationResolvedRef = useRef(onDurationResolved);
  onDurationResolvedRef.current = onDurationResolved;

  const trimStart = Math.max(0, Number(item?.trimStartSec) || 0);
  const trimEnd = Number(item?.trimEndSec) > trimStart ? Number(item.trimEndSec) : 0;

  useEffect(() => {
    endedFiredRef.current = false;
    const el = videoRef.current;
    if (!el || item?.mediaKind !== 'video' || !resolvedUrl) return undefined;

    let seekedStart = false;
    el.muted = !unmuted;
    el.preload = 'metadata';
    el.src = resolvedUrl;
    el.load();

    const startPlay = () => {
      el.muted = !unmuted;
      if (trimStart > 0 && !seekedStart) {
        seekedStart = true;
        try {
          el.currentTime = trimStart;
        } catch {
          // ignore seek error before metadata ready
        }
      }
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch((err) => {
          // Autoplay policy fallback ONLY if browser explicitly blocked unmuted autoplay
          if (err?.name === 'NotAllowedError' && !el.muted) {
            el.muted = true;
            el.play().catch(() => {});
          }
        });
      }
    };

    const onLoadedMetadata = () => {
      if (Number.isFinite(el.duration) && el.duration > 0.5) {
        const effEnd = trimEnd > trimStart ? Math.min(trimEnd, el.duration) : el.duration;
        const clipSec = Math.max(1, Number((effEnd - trimStart).toFixed(1)));
        onDurationResolvedRef.current?.(clipSec);
      }
      if (trimStart > 0) {
        seekedStart = true;
        try {
          const safeStart =
            Number.isFinite(el.duration) && el.duration > 0.5
              ? Math.min(trimStart, Math.max(0, el.duration - 0.3))
              : trimStart;
          el.currentTime = safeStart;
        } catch {
          // ignore
        }
      }
      startPlay();
    };

    el.addEventListener('loadedmetadata', onLoadedMetadata);
    startPlay();

    return () => {
      el.removeEventListener('loadedmetadata', onLoadedMetadata);
      flushVideo(el);
    };
  }, [item?.mediaKind, resolvedUrl, trimStart, trimEnd]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = !unmuted;
    }
  }, [unmuted]);

  const fireEndedOnce = () => {
    if (endedFiredRef.current) return;
    endedFiredRef.current = true;
    onMediaEndedRef.current?.();
  };

  if (!item) return null;

  if (item.mediaKind === 'video') {
    const fitClass = item.fit === 'contain' ? 'object-contain' : 'object-cover';
    return (
      <div className={`relative overflow-hidden bg-black ${className}`}>
        <video
          ref={videoRef}
          muted={!unmuted}
          playsInline
          loop={!finishOnEnd && trimEnd <= 0 && trimStart <= 0}
          disablePictureInPicture
          preload="metadata"
          className={`h-full w-full ${fitClass}`}
          onTimeUpdate={(e) => {
            if (trimEnd > trimStart && e.currentTarget.currentTime >= trimEnd - 0.08) {
              if (finishOnEnd) {
                fireEndedOnce();
                return;
              }
              try {
                e.currentTarget.currentTime = trimStart;
                if (e.currentTarget.paused) e.currentTarget.play().catch(() => {});
              } catch {
                // ignore
              }
            }
          }}
          onEnded={(e) => {
            if (finishOnEnd) {
              fireEndedOnce();
              return;
            }
            try {
              e.currentTarget.currentTime = trimStart;
              e.currentTarget.play().catch(() => {});
            } catch {
              // ignore
            }
          }}
        />
      </div>
    );
  }

  if (item.mediaKind === 'image') {
    const isGallery = item.origin === 'gallery';
    const fitClass = isGallery || item.fit === 'contain' ? 'object-contain p-1.5' : 'object-cover';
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
            className={`h-full w-full ${fitClass}`}
          />
        ) : null}
      </div>
    );
  }

  // Built-in Promo Card rendered cleanly in broadcast form
  return (
    <div
      className={`relative flex flex-col justify-center overflow-hidden p-4 text-left ${className}`}
      style={{
        background:
          item.gradient ||
          'linear-gradient(145deg, #0c2340 0%, #0b3a4a 52%, #071322 100%)',
      }}
    >
      {item.highlight && (
        <p
          className="text-3xl font-black leading-none tracking-tight"
          style={{ color: 'var(--nexora-accent)' }}
        >
          {item.highlight}
        </p>
      )}
      <p className="mt-1.5 line-clamp-2 text-sm font-extrabold text-white leading-snug">
        {item.title || 'Promoción Especial'}
      </p>
      {item.subtitle && (
        <p className="mt-1 line-clamp-2 text-xs text-slate-200/80">
          {item.subtitle}
        </p>
      )}
    </div>
  );
}

/**
 * Live Ticker Interlude Scheduler + 6 Creative Broadcast Designs + Center Showcase Mode.
 * Supports:
 * - Toggle title/caption ON or OFF (clean pure media when OFF)
 * - 4 selectable sizes (sm, md, lg, xl)
 * - Position: above ticker OR center of the TV screen
 * - Audio takeover: mutes live TV & plays promo video audio, then restores TV audio on exit
 * - Respects per-video trim range (trimStartSec..trimEndSec) and per-video custom duration
 */
export function TickerInterludeOverlay({
  enabled = true,
  designId = 'broadcast-riser',
  designMode = 'fixed',
  designPool = ALL_DESIGN_IDS,
  designReps = 1,
  intervalSec = 30,
  durationMode = 'video-auto',
  durationSec = 10,
  sourceMode = 'both',
  showTitle = true,
  size = 'md',
  position = 'ticker',
  altStartPhase = 'ticker',
  tickerReps = 3,
  centerReps = 1,
  swapAudio = false,
  forceBottomMuted = false,
  promos = [],
  galleryItems = [],
  businessName = 'NEXORA',
  manualTriggerNonce = 0,
  onActiveChange,
  onAudioTakeoverChange,
}) {
  const [activeSlot, setActiveSlot] = useState(null); // { item, url, nonce, durationMs, designId, position, phaseStep, phaseTotal }
  const lastPickedIdRef = useRef('');
  const hideTimerRef = useRef(null);
  const designCycleRef = useRef({ currentDesign: designId || 'broadcast-riser', countOnDesign: 0, cycleIdx: 0 });
  const phaseCycleRef = useRef({
    phase: altStartPhase === 'center' ? 'center' : 'ticker',
    countInPhase: 0,
  });
  const onActiveChangeRef = useRef(onActiveChange);
  onActiveChangeRef.current = onActiveChange;
  const onAudioTakeoverRef = useRef(onAudioTakeoverChange);
  onAudioTakeoverRef.current = onAudioTakeoverChange;

  const eligibleDesigns = useMemo(() => {
    const valid = Array.isArray(designPool)
      ? designPool.filter((id) => ALL_DESIGN_IDS.includes(id))
      : [];
    return valid.length > 0 ? valid : ALL_DESIGN_IDS;
  }, [designPool]);

  // Reset phase counter cleanly if user changes position mode or starting phase
  useEffect(() => {
    phaseCycleRef.current = {
      phase: altStartPhase === 'center' ? 'center' : 'ticker',
      countInPhase: 0,
    };
  }, [position, altStartPhase]);

  // Reset design rotation counter if user switches design alternation mode
  useEffect(() => {
    designCycleRef.current = {
      currentDesign: designId || 'broadcast-riser',
      countOnDesign: 0,
      cycleIdx: 0,
    };
  }, [designMode, designId]);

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
    onAudioTakeoverRef.current?.(false);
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

    // Compute playback duration:
    // - In 'video-auto' mode: videos automatically adapt to their REAL duration (or trim / per-video custom time),
    //   finishing cleanly on `onEnded` / `trimEnd` without cutting the video short!
    // - In 'custom' mode (or for images/cards): uses the configured custom interlude duration (`durationSec`).
    const baseCustomSec = Math.max(4, Math.min(180, Number(durationSec) || 10));
    let targetSec = baseCustomSec;
    let autoAdaptVideo = false;

    if (picked.mediaKind === 'video') {
      const trimStart = Math.max(0, Number(picked.trimStartSec) || 0);
      const trimEnd = Number(picked.trimEndSec) > trimStart ? Number(picked.trimEndSec) : 0;
      if (durationMode !== 'custom') {
        if (picked.customDurationEnabled && Number(picked.durationSec) >= 2) {
          targetSec = Math.max(2, Math.min(300, Number(picked.durationSec)));
        } else {
          autoAdaptVideo = true;
          if (trimEnd > trimStart) {
            targetSec = Math.max(2, Math.min(300, Number((trimEnd - trimStart).toFixed(1))));
          } else if (Number(picked.videoDurationSec) >= 2) {
            targetSec = Math.max(2, Math.min(300, Number(picked.videoDurationSec)));
          } else {
            // Generous fallback while video metadata resolves exact real duration
            targetSec = 90;
          }
        }
      } else {
        targetSec = baseCustomSec;
      }
    }

    const durMs = Math.round(targetSec * 1000);
    // In auto-adapt mode, give safety timeout +1.5s cushion so `onMediaEnded` dismisses on the exact final frame
    const safetyHideMs = autoAdaptVideo ? durMs + 1500 : durMs;
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);

    // 1. Resolve active presentation design (fixed | sequential cycle | random alternation)
    let resolvedDesignId = designId || 'broadcast-riser';
    if (designMode === 'cycle' || designMode === 'random') {
      const repsPerDesign = Math.max(1, Math.min(20, Number(designReps) || 1));
      const st = designCycleRef.current;
      if (st.countOnDesign === 0 || !eligibleDesigns.includes(st.currentDesign)) {
        const firstIdx =
          designMode === 'random'
            ? Math.floor(Math.random() * eligibleDesigns.length)
            : 0;
        resolvedDesignId = eligibleDesigns[firstIdx];
        designCycleRef.current = {
          currentDesign: resolvedDesignId,
          countOnDesign: 1,
          cycleIdx: firstIdx,
        };
      } else if (st.countOnDesign < repsPerDesign) {
        resolvedDesignId = st.currentDesign;
        designCycleRef.current = {
          ...st,
          countOnDesign: st.countOnDesign + 1,
        };
      } else if (designMode === 'cycle') {
        const nextIdx = (st.cycleIdx + 1) % eligibleDesigns.length;
        resolvedDesignId = eligibleDesigns[nextIdx];
        designCycleRef.current = {
          currentDesign: resolvedDesignId,
          countOnDesign: 1,
          cycleIdx: nextIdx,
        };
      } else {
        const dCandidates =
          eligibleDesigns.length > 1
            ? eligibleDesigns.filter((d) => d !== st.currentDesign)
            : eligibleDesigns;
        resolvedDesignId = dCandidates[Math.floor(Math.random() * dCandidates.length)] || eligibleDesigns[0];
        designCycleRef.current = {
          currentDesign: resolvedDesignId,
          countOnDesign: 1,
          cycleIdx: Math.max(0, eligibleDesigns.indexOf(resolvedDesignId)),
        };
      }
    }

    // 2. Resolve active screen position phase ('ticker' | 'center' | 'alternate' by repetition count)
    // During scheduled fullscreen promo takeover (`forceBottomMuted`), ALWAYS show at the bottom
    // above the ticker (never center) and ALWAYS muted, without consuming center-phase turns!
    let resolvedPosition = forceBottomMuted
      ? 'ticker'
      : position === 'center'
        ? 'center'
        : 'ticker';
    let phaseStep = 1;
    let phaseTotal = 1;
    if (!forceBottomMuted && position === 'alternate') {
      const tReps = Math.max(1, Math.min(20, Number(tickerReps) || 3));
      const cReps = Math.max(1, Math.min(20, Number(centerReps) || 1));
      const curPhase = phaseCycleRef.current.phase === 'center' ? 'center' : 'ticker';
      const limit = curPhase === 'center' ? cReps : tReps;
      const nextCount = phaseCycleRef.current.countInPhase + 1;
      resolvedPosition = curPhase;
      phaseStep = Math.min(nextCount, limit);
      phaseTotal = limit;
      if (nextCount >= limit) {
        phaseCycleRef.current = {
          phase: curPhase === 'ticker' ? 'center' : 'ticker',
          countInPhase: 0,
        };
      } else {
        phaseCycleRef.current = {
          phase: curPhase,
          countInPhase: nextCount,
        };
      }
    }

    const wantsAudioSwap = Boolean(!forceBottomMuted && swapAudio && picked.mediaKind === 'video');
    setActiveSlot({
      item: picked,
      url: resolvedUrl,
      nonce: Date.now(),
      durationMs: durMs,
      autoAdaptVideo,
      durationResolvedNonce: 0,
      designId: resolvedDesignId,
      position: resolvedPosition,
      phaseStep,
      phaseTotal,
    });
    onActiveChangeRef.current?.(true);
    onAudioTakeoverRef.current?.(wantsAudioSwap);

    hideTimerRef.current = setTimeout(() => {
      setActiveSlot(null);
      onActiveChangeRef.current?.(false);
      onAudioTakeoverRef.current?.(false);
      hideTimerRef.current = null;
    }, safetyHideMs);
  }, [
    mediaPool,
    durationMode,
    durationSec,
    swapAudio,
    forceBottomMuted,
    designId,
    designMode,
    eligibleDesigns,
    designReps,
    position,
    tickerReps,
    centerReps,
  ]);

  // When a video's real duration resolves in 'video-auto' mode, update progress bar & safety timeout!
  const handleAutoDurationResolved = useCallback((realSec) => {
    const safeSec = Math.max(2, Math.min(600, Number(realSec) || 10));
    const exactMs = Math.round(safeSec * 1000);
    setActiveSlot((prev) => {
      if (!prev || !prev.autoAdaptVideo) return prev;
      if (Math.abs(prev.durationMs - exactMs) < 400 && prev.durationResolvedNonce > 0) {
        return prev;
      }
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      hideTimerRef.current = setTimeout(() => {
        setActiveSlot(null);
        onActiveChangeRef.current?.(false);
        onAudioTakeoverRef.current?.(false);
        hideTimerRef.current = null;
      }, exactMs + 1500);
      return {
        ...prev,
        durationMs: exactMs,
        durationResolvedNonce: (prev.durationResolvedNonce || 0) + 1,
      };
    });
  }, []);

  // Keep live audio takeover synchronized if user toggles swapAudio or takeover starts mid-interlude
  useEffect(() => {
    const shouldTake = Boolean(
      !forceBottomMuted && activeSlot && swapAudio && activeSlot.item?.mediaKind === 'video'
    );
    onAudioTakeoverRef.current?.(shouldTake);
  }, [activeSlot, swapAudio, forceBottomMuted]);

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

  // Guaranteed cleanup of timers & TV audio restoration on unmount
  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      onAudioTakeoverRef.current?.(false);
    };
  }, []);

  if (!activeSlot) return null;

  const {
    item,
    url,
    nonce,
    durationMs,
    autoAdaptVideo = false,
    durationResolvedNonce = 0,
    designId: slotDesignId,
    position: slotPosition,
    phaseStep = 1,
    phaseTotal = 1,
  } = activeSlot;
  const activeDesignId = slotDesignId || designId || 'broadcast-riser';
  const activePosition = forceBottomMuted
    ? 'ticker'
    : slotPosition || (position === 'center' ? 'center' : 'ticker');
  const durationSecCss = Math.max(2, durationMs / 1000);
  const isVideo = item.mediaKind === 'video';
  const playPromoAudio = Boolean(!forceBottomMuted && swapAudio && isVideo);
  const sz = TICKER_SIZE_MAP[size] || TICKER_SIZE_MAP.md;
  const centerSizeClass = CENTER_SIZE_MAP[size] || CENTER_SIZE_MAP.md;
  const showMeta = showTitle !== false;

  const viewportAdaptiveProps = {
    finishOnEnd: Boolean(autoAdaptVideo),
    onMediaEnded: autoAdaptVideo ? dismiss : undefined,
    onDurationResolved: autoAdaptVideo ? handleAutoDurationResolved : undefined,
  };

  const ProgressStrip = (
    <div className="h-1 w-full bg-white/10 overflow-hidden">
      <div
        key={`pbar_${nonce}_${durationResolvedNonce}`}
        className="nexora-progress-bar h-full w-full"
        style={{
          backgroundColor: 'var(--nexora-accent)',
          animation: `nexora-progress-linear ${durationSecCss}s linear 1 forwards`,
        }}
      />
    </div>
  );

  const AudioActiveChip = playPromoAudio ? (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-400/20 border border-emerald-400/45 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-emerald-200">
      <Volume2 className="h-2.5 w-2.5" />
      <span>Audio Promo</span>
    </span>
  ) : null;

  const SubtleCornerCloseBtn = (
    <button
      type="button"
      onClick={dismiss}
      title="Cerrar interludio"
      className="absolute top-2 right-2 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-black/55 text-white/75 opacity-60 hover:opacity-100 hover:bg-black/80 hover:text-white transition"
    >
      <X className="h-3.5 w-3.5" />
    </button>
  );

  // ============================================================================
  // CENTER-OF-SCREEN SHOWCASE MODE (works with all 6 design aesthetics + sizes + clean/titled!)
  // ============================================================================
  if (activePosition === 'center') {
    const isPolaroid = activeDesignId === 'polaroid-float';
    const isRibbon = activeDesignId === 'split-ribbon';
    const isAccentFrame = activeDesignId === 'dock-spotlight' || activeDesignId === 'orbit-capsule';
    const isTransparentGallery = item.origin === 'gallery';

    return (
      <div
        key={nonce}
        data-interlude-design={activeDesignId}
        data-interlude-position="center"
        data-interlude-phase-step={phaseStep}
        data-interlude-phase-total={phaseTotal}
        data-interlude-size={size}
        data-interlude-show-title={String(showMeta)}
        data-interlude-audio-swap={String(playPromoAudio)}
        data-interlude-duration-mode={durationMode}
        data-interlude-auto-adapt={String(Boolean(autoAdaptVideo))}
        className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center bg-black/45 p-6"
      >
        <div
          className={`interlude-anim-center pointer-events-auto relative overflow-hidden shadow-2xl shadow-black/90 ${centerSizeClass} ${
            isPolaroid
              ? isTransparentGallery
                ? 'rounded-3xl bg-slate-950/85 border border-white/25 p-2.5'
                : 'rounded-3xl bg-white/95 text-slate-950 p-2.5'
              : isRibbon
                ? 'flex rounded-3xl bg-slate-950/95 border border-white/18'
                : isAccentFrame
                  ? 'rounded-3xl bg-slate-950/95 border-2'
                  : 'rounded-3xl nexora-glass border border-white/18'
          }`}
          style={isAccentFrame ? { borderColor: 'var(--nexora-accent)' } : undefined}
        >
          {isRibbon && (
            <div className="w-2.5 shrink-0" style={{ backgroundColor: 'var(--nexora-accent)' }} />
          )}

          <div className="relative flex-1 min-w-0">
            {showMeta && !isPolaroid && (
              <div
                className={`flex items-center justify-between gap-2 px-4 py-2 border-b ${
                  activeDesignId === 'dock-spotlight'
                    ? 'text-slate-950 border-black/10'
                    : 'bg-black/60 text-white border-white/10'
                }`}
                style={
                  activeDesignId === 'dock-spotlight'
                    ? { backgroundColor: 'var(--nexora-accent)' }
                    : undefined
                }
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor:
                        activeDesignId === 'dock-spotlight' ? '#020617' : 'var(--nexora-accent)',
                    }}
                  />
                  <span className="truncate text-xs font-black uppercase tracking-widest">
                    {item.badgeLabel}
                  </span>
                  {AudioActiveChip}
                </div>
                <button
                  type="button"
                  onClick={dismiss}
                  title="Cerrar interludio"
                  className={
                    activeDesignId === 'dock-spotlight'
                      ? 'text-slate-950/75 hover:text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <div className={`relative ${isPolaroid ? 'overflow-hidden rounded-2xl' : ''}`}>
              <InterludeMediaViewport
                item={item}
                resolvedUrl={url}
                transparentGallery={isPolaroid}
                unmuted={playPromoAudio}
              {...viewportAdaptiveProps}
                className="aspect-video max-h-[68vh] w-full"
              />
              {(!showMeta || isPolaroid) && SubtleCornerCloseBtn}
              {showMeta && isPolaroid && (
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-slate-950 shadow"
                    style={{ backgroundColor: 'var(--nexora-accent)' }}
                  >
                    {item.badgeLabel}
                  </span>
                  {AudioActiveChip}
                </div>
              )}
            </div>

            {showMeta && (
              <div
                className={`flex items-center justify-between gap-3 px-4 py-2.5 ${
                  isPolaroid && !isTransparentGallery
                    ? 'bg-transparent text-slate-900'
                    : 'bg-slate-950/92 text-white'
                }`}
              >
                <p
                  data-interlude-title
                  className="truncate text-sm md:text-base font-extrabold"
                >
                  {item.title || businessName}
                </p>
                <span
                  className={`shrink-0 text-[10px] font-bold uppercase tracking-wider ${
                    isPolaroid && !isTransparentGallery ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  {isVideo ? 'Video Promo' : businessName}
                </span>
              </div>
            )}

            <div className={isPolaroid ? 'mt-1 rounded-full overflow-hidden' : ''}>
              {ProgressStrip}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // ANCHORED ABOVE TICKER — 6 CREATIVE DESIGNS (scaled by `size`, respects `showTitle`)
  // ============================================================================

  // DESIGN 1: Emergente Noticiero (rises vertically out of the right side of the ticker)
  if (activeDesignId === 'broadcast-riser') {
    return (
      <div
        key={nonce}
        data-interlude-design="broadcast-riser"
        data-interlude-position="ticker"
        data-interlude-phase-step={phaseStep}
        data-interlude-phase-total={phaseTotal}
        data-interlude-size={size}
        data-interlude-show-title={String(showMeta)}
        data-interlude-audio-swap={String(playPromoAudio)}
        data-interlude-duration-mode={durationMode}
        data-interlude-auto-adapt={String(Boolean(autoAdaptVideo))}
        className={`interlude-anim-riser pointer-events-auto absolute bottom-full right-3 z-30 mb-2 ${sz.cardW} overflow-hidden rounded-2xl nexora-glass shadow-2xl shadow-black/80 border border-white/18`}
      >
        {showMeta && (
          <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-black/55 border-b border-white/10">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: 'var(--nexora-accent)' }}
              />
              <span className="truncate text-[10px] font-extrabold uppercase tracking-widest text-white">
                {item.badgeLabel}
              </span>
              {AudioActiveChip}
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
        )}
        <div className="relative">
          <InterludeMediaViewport
            item={item}
            resolvedUrl={url}
            unmuted={playPromoAudio}
            {...viewportAdaptiveProps}
            className={`${sz.mediaH} w-full`}
          />
          {!showMeta && SubtleCornerCloseBtn}
        </div>
        {showMeta && (
          <div className="flex items-center justify-between gap-2 bg-slate-950/90 px-3 py-1.5">
            <p data-interlude-title className="truncate text-xs font-bold text-white">
              {item.title || businessName}
            </p>
            <span className="shrink-0 text-[9px] font-semibold uppercase tracking-wider text-slate-400">
              {isVideo ? 'Clip' : 'Destacado'}
            </span>
          </div>
        )}
        {ProgressStrip}
      </div>
    );
  }

  // DESIGN 2: Escenario del Logo (rises flush above the left brand pill like a glowing stage)
  if (activeDesignId === 'dock-spotlight') {
    return (
      <div
        key={nonce}
        data-interlude-design="dock-spotlight"
        data-interlude-position="ticker"
        data-interlude-phase-step={phaseStep}
        data-interlude-phase-total={phaseTotal}
        data-interlude-size={size}
        data-interlude-show-title={String(showMeta)}
        data-interlude-audio-swap={String(playPromoAudio)}
        data-interlude-duration-mode={durationMode}
        data-interlude-auto-adapt={String(Boolean(autoAdaptVideo))}
        className={`interlude-anim-spotlight pointer-events-auto absolute bottom-full left-0 z-30 mb-1.5 ${sz.dockW} overflow-hidden rounded-2xl bg-slate-950/95 shadow-2xl shadow-black/85 border-2`}
        style={{ borderColor: 'var(--nexora-accent)' }}
      >
        {showMeta && (
          <div
            className="flex items-center justify-between gap-2 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-slate-950"
            style={{ backgroundColor: 'var(--nexora-accent)' }}
          >
            <span data-interlude-title className="inline-flex items-center gap-1 truncate">
              <Sparkles className="h-3 w-3 shrink-0" />
              <span>{item.title || `${businessName} · ${item.badgeLabel}`}</span>
            </span>
            <button type="button" onClick={dismiss} className="text-slate-950/75 hover:text-slate-950 shrink-0">
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
        <div className="relative">
          <InterludeMediaViewport
            item={item}
            resolvedUrl={url}
            unmuted={playPromoAudio}
            {...viewportAdaptiveProps}
            className={`${sz.mediaH} w-full`}
          />
          {!showMeta && SubtleCornerCloseBtn}
        </div>
        {ProgressStrip}
      </div>
    );
  }

  // DESIGN 3: Cajón Cinemático (wide horizontal broadcast drawer docked directly across the ticker)
  if (activeDesignId === 'cinema-drawer') {
    return (
      <div
        key={nonce}
        data-interlude-design="cinema-drawer"
        data-interlude-position="ticker"
        data-interlude-phase-step={phaseStep}
        data-interlude-phase-total={phaseTotal}
        data-interlude-size={size}
        data-interlude-show-title={String(showMeta)}
        data-interlude-audio-swap={String(playPromoAudio)}
        data-interlude-duration-mode={durationMode}
        data-interlude-auto-adapt={String(Boolean(autoAdaptVideo))}
        className={`interlude-anim-drawer pointer-events-auto absolute bottom-full ${
          showMeta ? 'inset-x-0' : `right-0 ${sz.cardW}`
        } z-30 mb-1.5 overflow-hidden rounded-2xl nexora-glass border border-white/15 shadow-2xl shadow-black/80`}
      >
        {showMeta ? (
          <div className="flex items-center justify-between gap-3 p-2.5">
            <div className="flex items-center gap-3 min-w-0 flex-1 pl-1">
              <div
                className="flex h-12 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: 'var(--nexora-accent)' }}
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-slate-950"
                    style={{ backgroundColor: 'var(--nexora-accent)' }}
                  >
                    {item.badgeLabel}
                  </span>
                  {AudioActiveChip}
                </div>
                <p data-interlude-title className="mt-1 truncate text-sm md:text-base font-extrabold text-white">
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
                unmuted={playPromoAudio}
              {...viewportAdaptiveProps}
                className={`${sz.drawerMedia} rounded-xl border border-white/15`}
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
        ) : (
          <div className="relative">
            <InterludeMediaViewport
              item={item}
              resolvedUrl={url}
              unmuted={playPromoAudio}
              {...viewportAdaptiveProps}
              className={`${sz.drawerPureH} w-full`}
            />
            {SubtleCornerCloseBtn}
          </div>
        )}
        {ProgressStrip}
      </div>
    );
  }

  // DESIGN 4: Postal Creativa (artistic slightly-tilted polaroid / transparent bounce above ticker)
  if (activeDesignId === 'polaroid-float') {
    const isTransparentGallery = item.origin === 'gallery';
    return (
      <div
        key={nonce}
        data-interlude-design="polaroid-float"
        data-interlude-position="ticker"
        data-interlude-phase-step={phaseStep}
        data-interlude-phase-total={phaseTotal}
        data-interlude-size={size}
        data-interlude-show-title={String(showMeta)}
        data-interlude-audio-swap={String(playPromoAudio)}
        data-interlude-duration-mode={durationMode}
        data-interlude-auto-adapt={String(Boolean(autoAdaptVideo))}
        className={`interlude-anim-polaroid pointer-events-auto absolute bottom-full right-6 z-30 mb-3 ${sz.polaroidW} overflow-hidden rounded-2xl shadow-2xl shadow-black/80 ${
          isTransparentGallery
            ? 'bg-slate-950/75 border border-white/25 p-2'
            : 'bg-white/95 text-slate-950 p-2 pb-2.5'
        }`}
      >
        <div className="relative overflow-hidden rounded-xl">
          <InterludeMediaViewport
            item={item}
            resolvedUrl={url}
            transparentGallery
            unmuted={playPromoAudio}
            {...viewportAdaptiveProps}
            className={`${sz.mediaH} w-full rounded-xl`}
          />
          {showMeta && (
            <span
              className="absolute top-2 left-2 rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-slate-950 shadow"
              style={{ backgroundColor: 'var(--nexora-accent)' }}
            >
              {item.badgeLabel}
            </span>
          )}
          {SubtleCornerCloseBtn}
        </div>
        {showMeta && (
          <div className="mt-2 flex items-center justify-between gap-2 px-1">
            <p
              data-interlude-title
              className={`truncate text-xs font-extrabold ${
                isTransparentGallery ? 'text-white' : 'text-slate-900'
              }`}
            >
              {item.title || businessName}
            </p>
            {playPromoAudio ? (
              <Volume2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            ) : (
              <span
                className={`text-[9px] font-bold uppercase ${
                  isTransparentGallery ? 'text-cyan-200' : 'text-slate-500'
                }`}
              >
                {businessName}
              </span>
            )}
          </div>
        )}
        <div className="mt-1.5 rounded-full overflow-hidden">{ProgressStrip}</div>
      </div>
    );
  }

  // DESIGN 5: Cinta Deportiva TV (sweeps in horizontally from right edge like broadcast bug)
  if (activeDesignId === 'split-ribbon') {
    return (
      <div
        key={nonce}
        data-interlude-design="split-ribbon"
        data-interlude-position="ticker"
        data-interlude-phase-step={phaseStep}
        data-interlude-phase-total={phaseTotal}
        data-interlude-size={size}
        data-interlude-show-title={String(showMeta)}
        data-interlude-audio-swap={String(playPromoAudio)}
        data-interlude-duration-mode={durationMode}
        data-interlude-auto-adapt={String(Boolean(autoAdaptVideo))}
        className={`interlude-anim-ribbon pointer-events-auto absolute bottom-full right-0 z-30 mb-2 flex ${sz.ribbonW} overflow-hidden rounded-l-2xl bg-slate-950/95 border border-r-0 border-white/15 shadow-2xl shadow-black/85`}
      >
        <div className="w-2 shrink-0" style={{ backgroundColor: 'var(--nexora-accent)' }} />
        <div className="flex-1 min-w-0">
          {showMeta && (
            <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-white/[0.05] border-b border-white/10">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="truncate text-[10px] font-black uppercase tracking-[0.18em]"
                  style={{ color: 'var(--nexora-accent)' }}
                >
                  FLASH · {item.badgeLabel}
                </span>
                {AudioActiveChip}
              </div>
              <button type="button" onClick={dismiss} className="text-slate-400 hover:text-white">
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
          <div className="relative">
            <InterludeMediaViewport
              item={item}
              resolvedUrl={url}
              unmuted={playPromoAudio}
              {...viewportAdaptiveProps}
              className={`${sz.mediaH} w-full`}
            />
            {!showMeta && SubtleCornerCloseBtn}
          </div>
          {showMeta && (
            <div className="px-3 py-1.5">
              <p data-interlude-title className="truncate text-xs font-black uppercase tracking-wide text-white">
                {item.title || businessName}
              </p>
            </div>
          )}
          {ProgressStrip}
        </div>
      </div>
    );
  }

  // DESIGN 6: Cápsula Neón Central (blooms upward from dead center of the ticker)
  return (
    <div
      key={nonce}
      data-interlude-design="orbit-capsule"
      data-interlude-position="ticker"
      data-interlude-phase-step={phaseStep}
      data-interlude-phase-total={phaseTotal}
      data-interlude-size={size}
      data-interlude-show-title={String(showMeta)}
      data-interlude-audio-swap={String(playPromoAudio)}
      data-interlude-duration-mode={durationMode}
      data-interlude-auto-adapt={String(Boolean(autoAdaptVideo))}
      className="pointer-events-auto absolute bottom-full left-1/2 z-30 mb-2.5 -translate-x-1/2"
    >
      {showMeta ? (
        <div
          className={`interlude-anim-capsule flex ${sz.capsuleW} items-center gap-3 overflow-hidden rounded-3xl nexora-glass p-2 pr-3.5 shadow-2xl shadow-black/85 border-2`}
          style={{ borderColor: 'var(--nexora-accent)' }}
        >
          <InterludeMediaViewport
            item={item}
            resolvedUrl={url}
            unmuted={playPromoAudio}
            {...viewportAdaptiveProps}
            className={`${sz.capsuleMedia} shrink-0 rounded-2xl border border-white/15`}
          />
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-slate-950"
                  style={{ backgroundColor: 'var(--nexora-accent)' }}
                >
                  <Sparkles className="h-2.5 w-2.5" />
                  <span>{item.badgeLabel}</span>
                </span>
                {AudioActiveChip}
              </div>
              <button type="button" onClick={dismiss} className="text-slate-400 hover:text-white">
                <X className="h-3 w-3" />
              </button>
            </div>
            <p data-interlude-title className="truncate text-sm font-extrabold text-white">
              {item.title || businessName}
            </p>
            <p className="truncate text-[10px] text-slate-300/80">
              {item.subtitle || businessName}
            </p>
            <div className="pt-1 rounded-full overflow-hidden">{ProgressStrip}</div>
          </div>
        </div>
      ) : (
        <div
          className={`interlude-anim-capsule relative ${sz.capsulePureW} overflow-hidden rounded-3xl bg-slate-950/95 shadow-2xl shadow-black/85 border-2`}
          style={{ borderColor: 'var(--nexora-accent)' }}
        >
          <InterludeMediaViewport
            item={item}
            resolvedUrl={url}
            unmuted={playPromoAudio}
            {...viewportAdaptiveProps}
            className={`${sz.capsulePureH} w-full`}
          />
          {SubtleCornerCloseBtn}
          {ProgressStrip}
        </div>
      )}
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
