import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronRight,
  Download,
  Expand,
  Film,
  Gauge,
  HardDrive,
  Sparkles,
  Upload,
  Volume2,
  VolumeX,
  Wifi,
} from 'lucide-react';
import { formatBytes } from '../lib/mediaDb';
import {
  downloadMediaToSystem,
  extractPromoKeyframes,
  getOptimizedPromoVideo,
  resolveLocalPromoSource,
} from '../lib/promoOptimizer';
import { PROMO_QUALITY_OPTIONS } from '../data/defaults';
import QrCodeBox from './QrCodeBox';

function flushVideoElement(el) {
  if (!el) return;
  try {
    el.pause();
    el.removeAttribute('src');
    // Calling load() after removeAttribute('src') forces Chromium / Android WebView
    // to IMMEDIATELY release hardware MediaCodec and decoded RAM frame buffers!
    el.load();
  } catch {
    // ignore cleanup errors
  }
}

export default React.memo(function PromoPlayer({
  promos = [],
  businessName,
  wifiName,
  wifiPassword,
  logoSrc,
  muted = true,
  promoVideoMode = 'hd',
  promoLoopRepeats = 2,
  onCyclePromoMode,
  onPromoSavedLocal,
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
  const [videoReady, setVideoReady] = useState(false);
  const [isPlayingLocal, setIsPlayingLocal] = useState(false);
  const [downloadState, setDownloadState] = useState(null); // { pct, downloadedBytes, totalBytes } | null
  const [slideFrames, setSlideFrames] = useState([]);
  const [slideIdx, setSlideIdx] = useState(0);
  const [optimizingPct, setOptimizingPct] = useState(0);
  const [optimizedTag, setOptimizedTag] = useState('');
  const videoRef = useRef(null);
  const progressBarRef = useRef(null);
  const lastProgressTickRef = useRef(0);
  const repeatCounterRef = useRef(0);
  const attachedSrcRef = useRef('');
  const pendingSeekStartRef = useRef(false);
  const segmentEndLockRef = useRef(0);
  const [customLoopNonce, setCustomLoopNonce] = useState(0);
  const latestMutedRef = useRef(muted);
  latestMutedRef.current = muted;
  const onPromoSavedLocalRef = useRef(onPromoSavedLocal);
  onPromoSavedLocalRef.current = onPromoSavedLocal;

  const safeIndex = activePromos.length > 0 ? index % activePromos.length : 0;
  const current = activePromos[safeIndex] || null;

  // Per-video non-destructive trim range & optional custom duration
  const trimStartSec =
    current?.kind === 'video' ? Math.max(0, Number(current.trimStartSec) || 0) : 0;
  const trimEndSec =
    current?.kind === 'video' && Number(current.trimEndSec) > trimStartSec
      ? Number(current.trimEndSec)
      : 0;
  const hasCustomVideoDuration =
    current?.kind === 'video' &&
    Boolean(current.customDurationEnabled) &&
    Number(current.durationSec) >= 2;
  const customVideoDurationSec = hasCustomVideoDuration
    ? Math.max(2, Math.min(600, Number(current.durationSec)))
    : 0;

  // In fullscreen Takeover / Solo Promo, TV is hidden so we can always play full HD smoothly!
  const effectivePromoMode = isFullscreen ? 'hd' : promoVideoMode || 'hd';
  const modeMeta =
    PROMO_QUALITY_OPTIONS.find((m) => m.id === (promoVideoMode || 'hd')) ||
    PROMO_QUALITY_OPTIONS[0];

  const advance = () => {
    if (activePromos.length <= 1) return;
    repeatCounterRef.current = 0;
    setIndex((prev) => (prev + 1) % activePromos.length);
  };

  // Reset repeat counter when promo changes
  useEffect(() => {
    repeatCounterRef.current = 0;
  }, [current?.id, safeIndex]);

  // Resolve local system file first; if remote URL, download ONCE asynchronously into
  // permanent storage so playback NEVER interrupts live TV/YouTube streams!
  // IMPORTANT: Do NOT clear `resolvedUrl` to '' synchronously on local switch so the
  // single persistent <video> element never unmounts/flashes "Cargando..."!
  useEffect(() => {
    let active = true;
    setDownloadState(null);
    setSlideFrames([]);
    setSlideIdx(0);
    setOptimizingPct(0);
    setOptimizedTag('');
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'scaleX(0)';
    }

    async function load() {
      if (!current || current.kind === 'card') {
        if (active) setResolvedUrl('');
        return;
      }

      const resolved = await resolveLocalPromoSource(current);
      if (!active) return;

      let baseUrl = resolved.url;
      let savedLocally = resolved.isLocal;

      // If promo is still only a remote URL, download it permanently to the system ONCE!
      if (
        !savedLocally &&
        baseUrl &&
        (baseUrl.startsWith('http://') || baseUrl.startsWith('https://'))
      ) {
        setResolvedUrl('');
        setDownloadState({ pct: 0, downloadedBytes: 0, totalBytes: 0 });
        const dl = await downloadMediaToSystem(baseUrl, {
          title: current.title || 'promo',
          kind: current.kind === 'image' ? 'promo-img' : 'promo',
          onProgress: (st) => {
            if (active) setDownloadState(st);
          },
        });
        if (!active) return;
        setDownloadState(null);
        if (dl.ok && dl.localUrl) {
          baseUrl = dl.localUrl;
          savedLocally = true;
          onPromoSavedLocalRef.current?.(current.id, {
            mediaId: dl.mediaId || '',
            localNativePath: dl.localNativePath || '',
            localSizeBytes: dl.size || 0,
          });
        }
      }

      if (!active || !baseUrl) {
        if (active) setResolvedUrl('');
        return;
      }

      setIsPlayingLocal(savedLocally);

      if (current.kind !== 'video' || effectivePromoMode === 'hd') {
        setResolvedUrl(baseUrl);
        return;
      }

      const cacheKey = current.mediaId || current.localNativePath || current.url || current.id;

      // Mode: Zero-decoder HD Keyframe Slides (frees 100% of 2nd video decoder in split-screen!)
      if (effectivePromoMode === 'slides') {
        setResolvedUrl(baseUrl);
        const frames = await extractPromoKeyframes(cacheKey, baseUrl, 4);
        if (active && frames.length > 0) {
          setSlideFrames(frames);
          setOptimizedTag('Cuadros HD · 0-Dec');
        }
        return;
      }

      // Mode: 480p@24fps or 360p@15fps (real downscaled & lower-FPS copy cached in IndexedDB)
      setResolvedUrl(baseUrl);
      const res = await getOptimizedPromoVideo(
        cacheKey,
        baseUrl,
        effectivePromoMode,
        (pct) => {
          if (active) setOptimizingPct(pct);
        }
      );
      if (!active) return;
      setOptimizingPct(0);
      if (res?.optimized && res.url) {
        setResolvedUrl(res.url);
        setOptimizedTag(effectivePromoMode === '360p15' ? '360p · 15fps' : '480p · 24fps');
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [
    current?.id,
    current?.mediaId,
    current?.localNativePath,
    current?.url,
    current?.kind,
    effectivePromoMode,
  ]);

  const usingSlidesImages =
    current?.kind === 'video' && effectivePromoMode === 'slides' && slideFrames.length > 0;

  // SINGLE PERSISTENT <video> ENGINE:
  // Imperatively swaps `src` on ONE reused <video> element with explicit MediaCodec/RAM flush
  // + 180ms cooldown breath between different files -> ZERO zombie decoders, ZERO RAM spikes!
  // When consecutive strips share the SAME video file (duplicated trims), we simply seek
  // in-place to `trimStartSec` with 0ms blackout and 0 RAM reallocation!
  useEffect(() => {
    const el = videoRef.current;
    if (!current || current.kind !== 'video' || usingSlidesImages || !resolvedUrl || !el) {
      if (el && attachedSrcRef.current) {
        flushVideoElement(el);
        attachedSrcRef.current = '';
      }
      setVideoReady(false);
      return;
    }

    let cancelled = false;
    let swapTimer = null;

    const seekToTrimStart = (v) => {
      if (!v) return;
      try {
        const dur = Number.isFinite(v.duration) && v.duration > 0.5 ? v.duration : 0;
        const safeStart = dur > 0 ? Math.min(trimStartSec, Math.max(0, dur - 0.25)) : trimStartSec;
        v.currentTime = safeStart;
      } catch {
        // ignore if metadata not yet loaded
      }
    };

    const attachNextSource = () => {
      if (cancelled || !videoRef.current) return;
      const v = videoRef.current;
      v.muted = latestMutedRef.current;
      v.preload = 'metadata';
      pendingSeekStartRef.current = trimStartSec > 0;
      v.src = resolvedUrl;
      attachedSrcRef.current = resolvedUrl;
      v.load();

      if (effectivePromoMode !== 'slides') {
        const p = v.play();
        if (p && typeof p.catch === 'function') {
          p.catch((err) => {
            if (err?.name === 'NotAllowedError' && !v.muted) {
              v.muted = true;
              v.play().catch(() => {});
            }
          });
        }
      }
    };

    if (attachedSrcRef.current && attachedSrcRef.current !== resolvedUrl) {
      // Smooth fade + immediate MediaCodec/RAM release + brief 180ms breath before next file
      setVideoReady(false);
      flushVideoElement(el);
      attachedSrcRef.current = '';
      swapTimer = setTimeout(attachNextSource, 180);
    } else if (attachedSrcRef.current !== resolvedUrl) {
      setVideoReady(false);
      attachNextSource();
    } else {
      // Same underlying video file (e.g., next duplicated trim strip) -> instant zero-cost seek!
      setVideoReady(true);
      pendingSeekStartRef.current = false;
      seekToTrimStart(el);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = 'scaleX(0)';
      }
      if (effectivePromoMode === 'slides') {
        el.pause();
      } else if (el.paused) {
        el.play().catch(() => {});
      }
    }

    return () => {
      cancelled = true;
      if (swapTimer) clearTimeout(swapTimer);
    };
  }, [resolvedUrl, current?.id, current?.kind, trimStartSec, effectivePromoMode, usingSlidesImages]);

  // Guaranteed MediaCodec/RAM cleanup on PromoPlayer unmount
  useEffect(() => {
    return () => {
      flushVideoElement(videoRef.current);
      attachedSrcRef.current = '';
    };
  }, []);

  // Zero-decoder keyframe slideshow timer (when effectivePromoMode === 'slides')
  useEffect(() => {
    if (!current || current.kind !== 'video' || effectivePromoMode !== 'slides') return;

    if (slideFrames.length > 0) {
      const perFrameMs = 3000;
      let count = 0;
      const timer = setInterval(() => {
        count += 1;
        if (count >= slideFrames.length && activePromos.length > 1) {
          advance();
        } else {
          setSlideIdx((prev) => (prev + 1) % slideFrames.length);
        }
      }, perFrameMs);
      return () => clearInterval(timer);
    }

    const el = videoRef.current;
    if (!el) return;
    el.pause();
    let step = 0;
    const timer = setInterval(() => {
      if (!el) return;
      el.pause();
      const dur = Number.isFinite(el.duration) && el.duration > 1 ? el.duration : 8;
      step += 1;
      if (step >= 4 && activePromos.length > 1) {
        advance();
        return;
      }
      const nextT = ((step % 4) / 4) * dur;
      try {
        el.currentTime = Math.min(dur - 0.2, nextT + 0.15);
      } catch {
        // ignore seek error
      }
    }, 3500);
    return () => clearInterval(timer);
  }, [current?.id, current?.kind, effectivePromoMode, slideFrames.length, activePromos.length, safeIndex]);

  // Auto-advance timer for image & custom promo cards (ZERO 180ms setInterval re-renders!)
  useEffect(() => {
    if (!current || current.kind === 'video') return;
    const durationMs = Math.max(4, Number(current.durationSec) || 10) * 1000;
    const timer = setTimeout(() => {
      if (activePromos.length > 1) {
        advance();
      }
    }, durationMs);
    return () => clearTimeout(timer);
  }, [current?.id, current?.kind, current?.durationSec, activePromos.length, safeIndex]);

  // Custom per-video duration timer (lets the user set exact seconds for any video strip!)
  useEffect(() => {
    if (
      !current ||
      current.kind !== 'video' ||
      !hasCustomVideoDuration ||
      effectivePromoMode === 'slides' ||
      downloadState ||
      !resolvedUrl
    ) {
      return undefined;
    }
    const durationMs = customVideoDurationSec * 1000;
    const timer = setTimeout(() => {
      if (activePromos.length > 1) {
        advance();
      } else {
        const el = videoRef.current;
        if (el) {
          try {
            el.currentTime = trimStartSec;
            el.play().catch(() => {});
          } catch {
            // ignore
          }
        }
        setCustomLoopNonce((n) => n + 1);
      }
    }, durationMs);
    return () => clearTimeout(timer);
  }, [
    current?.id,
    current?.kind,
    hasCustomVideoDuration,
    customVideoDurationSec,
    effectivePromoMode,
    downloadState,
    resolvedUrl,
    trimStartSec,
    activePromos.length,
    safeIndex,
    customLoopNonce,
  ]);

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

  const handleVideoSegmentComplete = (el) => {
    const nowTs = Date.now();
    if (nowTs - segmentEndLockRef.current < 320) return;
    segmentEndLockRef.current = nowTs;

    // If user configured a custom duration for this video, loop inside the trim until timer expires
    if (hasCustomVideoDuration || activePromos.length <= 1) {
      if (el) {
        try {
          el.currentTime = trimStartSec;
          el.play().catch(() => {});
        } catch {
          // ignore
        }
      }
      return;
    }

    const targetRepeats = Math.max(1, Number(promoLoopRepeats) || 2);
    if (repeatCounterRef.current + 1 < targetRepeats) {
      // Zero-cost in-place loop on same open decoder -> ZERO RAM spike & ZERO flash!
      repeatCounterRef.current += 1;
      try {
        el.currentTime = trimStartSec;
        el.play().catch(() => {});
      } catch {
        advance();
      }
    } else {
      repeatCounterRef.current = 0;
      advance();
    }
  };

  const isCssTimed = current.kind !== 'video' || hasCustomVideoDuration;
  const cssDurationSec = hasCustomVideoDuration
    ? customVideoDurationSec
    : Math.max(4, Number(current.durationSec) || 10);

  return (
    <div className="group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-white/12 bg-slate-950 shadow-2xl shadow-black/50">
      {/* Top Progress Bar (pure GPU transform: scaleX -> ZERO React re-renders!) */}
      <div className="absolute inset-x-0 top-0 z-20 h-1 bg-white/10 overflow-hidden">
        {isCssTimed ? (
          <div
            key={`bar_${current.id}_${safeIndex}_${customLoopNonce}`}
            className="nexora-progress-bar h-full w-full"
            style={{
              backgroundColor: 'var(--nexora-accent)',
              animation: `nexora-progress-linear ${cssDurationSec}s linear 1 forwards`,
            }}
          />
        ) : (
          <div
            ref={progressBarRef}
            className="nexora-progress-bar h-full w-full"
            style={{
              backgroundColor: 'var(--nexora-accent)',
              transform: 'scaleX(0)',
            }}
          />
        )}
      </div>

      {/* Main Promotional Media Canvas */}
      <div className="relative flex-1 overflow-hidden">
        {current.kind === 'video' && (
          <div className="relative h-full w-full bg-black">
            {usingSlidesImages ? (
              <img
                src={slideFrames[slideIdx % slideFrames.length]}
                alt={current.title || 'Promoción'}
                decoding="async"
                className={`h-full w-full transition-opacity duration-300 ${
                  current.fit === 'contain' ? 'object-contain' : 'object-cover'
                }`}
              />
            ) : downloadState ? (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 p-5 text-center bg-slate-950">
                <Download className="h-7 w-7 text-cyan-300" />
                <p className="text-xs font-bold text-white">
                  Guardando video promo en el sistema...
                </p>
                <div className="w-44 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-cyan-400 transition-all duration-200"
                    style={{ width: `${Math.max(8, downloadState.pct || 0)}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-400">
                  {downloadState.pct > 0
                    ? `${downloadState.pct}%${downloadState.totalBytes ? ` · ${formatBytes(downloadState.downloadedBytes)} / ${formatBytes(downloadState.totalBytes)}` : ''}`
                    : 'Descargando una sola vez para 0 cortes en vivo'}
                </p>
              </div>
            ) : (
              /* Single persistent <video> element reused across promos (NO key remount!) */
              <video
                ref={videoRef}
                className={`h-full w-full transition-opacity duration-200 ${
                  videoReady ? 'opacity-100' : 'opacity-0'
                } ${current.fit === 'contain' ? 'object-contain' : 'object-cover'}`}
                playsInline
                disablePictureInPicture
                preload="metadata"
                muted={muted}
                loop={
                  activePromos.length <= 1 &&
                  effectivePromoMode !== 'slides' &&
                  trimStartSec <= 0 &&
                  trimEndSec <= 0 &&
                  !hasCustomVideoDuration
                }
                onLoadedMetadata={(e) => {
                  if (pendingSeekStartRef.current && trimStartSec > 0) {
                    pendingSeekStartRef.current = false;
                    const el = e.currentTarget;
                    try {
                      const safeStart =
                        Number.isFinite(el.duration) && el.duration > 0.5
                          ? Math.min(trimStartSec, Math.max(0, el.duration - 0.25))
                          : trimStartSec;
                      el.currentTime = safeStart;
                    } catch {
                      // ignore
                    }
                  }
                }}
                onLoadedData={(e) => {
                  if (pendingSeekStartRef.current && trimStartSec > 0) {
                    pendingSeekStartRef.current = false;
                    try {
                      e.currentTarget.currentTime = trimStartSec;
                    } catch {
                      // ignore
                    }
                  }
                  setVideoReady(true);
                  if (effectivePromoMode === 'slides') {
                    e.currentTarget.pause();
                  }
                }}
                onPlaying={() => setVideoReady(true)}
                onTimeUpdate={(e) => {
                  const el = e.currentTarget;
                  if (trimEndSec > trimStartSec && el.currentTime >= trimEndSec - 0.08) {
                    handleVideoSegmentComplete(el);
                    return;
                  }
                  if (hasCustomVideoDuration) return;
                  const nowTs = Date.now();
                  if (nowTs - lastProgressTickRef.current < 350) return;
                  lastProgressTickRef.current = nowTs;
                  const segEnd =
                    trimEndSec > trimStartSec
                      ? trimEndSec
                      : Number.isFinite(el.duration) && el.duration > 0
                        ? el.duration
                        : 0;
                  if (progressBarRef.current && segEnd > trimStartSec) {
                    const ratio = Math.min(
                      1,
                      Math.max(0, (el.currentTime - trimStartSec) / (segEnd - trimStartSec))
                    );
                    progressBarRef.current.style.transform = `scaleX(${ratio})`;
                  }
                }}
                onStalled={(e) => {
                  if (effectivePromoMode === 'slides') return;
                  const el = e.currentTarget;
                  setTimeout(() => {
                    if (el && el.paused && attachedSrcRef.current) {
                      el.play().catch(() => {});
                    }
                  }, 1500);
                }}
                onEnded={(e) => {
                  handleVideoSegmentComplete(e.currentTarget);
                }}
                onError={() => {
                  if (activePromos.length > 1) {
                    setTimeout(advance, 2500);
                  }
                }}
              />
            )}

            {/* Optional subtle overlay badge on video */}
            {(current.badge || optimizingPct > 0 || optimizedTag || isPlayingLocal) && !compact && (
              <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                {current.badge && (
                  <div className="rounded-full bg-black/65 border border-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-cyan-200">
                    {current.badge}
                  </div>
                )}
                {isPlayingLocal && (
                  <div className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-200">
                    <HardDrive className="h-2.5 w-2.5" />
                    <span>Local</span>
                  </div>
                )}
                {optimizingPct > 0 ? (
                  <div className="rounded-full bg-amber-400/25 border border-amber-300/40 px-2.5 py-1 text-[10px] font-bold text-amber-100">
                    Optimizando {modeMeta.short} ({optimizingPct}%)
                  </div>
                ) : optimizedTag ? (
                  <div className="rounded-full bg-emerald-400/20 border border-emerald-300/35 px-2.5 py-1 text-[10px] font-bold text-emerald-200">
                    {optimizedTag}
                  </div>
                ) : null}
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
                decoding="async"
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
        {current.kind === 'video' && onCyclePromoMode && !isFullscreen && (
          <button
            type="button"
            onClick={onCyclePromoMode}
            title="Cambiar calidad y FPS del video promo (HD / 480p·24fps / 360p·15fps / Cuadros HD)"
            className="flex h-7 items-center gap-1 rounded-lg bg-emerald-500/25 border border-emerald-400/45 px-2 text-[10px] font-bold text-emerald-100 hover:bg-emerald-500/35 transition"
          >
            <Gauge className="h-3 w-3" />
            <span>{modeMeta.short}</span>
          </button>
        )}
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
