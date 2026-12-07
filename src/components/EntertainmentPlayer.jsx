import React, { useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import {
  ChevronLeft,
  ChevronRight,
  Gauge,
  Radio,
  RefreshCw,
  Tv,
  Volume2,
  VolumeX,
  AlertTriangle,
  SlidersHorizontal,
} from 'lucide-react';
import { getMediaObjectUrl } from '../lib/mediaDb';
import {
  normalizeGoogleDriveUrl,
  parseTwitchEmbed,
  parseVimeoEmbed,
  parseYouTubeEmbed,
} from '../lib/urlParsers';
import {
  SOURCE_TYPE_META,
  STREAM_FPS_OPTIONS,
  STREAM_QUALITY_OPTIONS,
  isBlockedPlutoUrl,
} from '../data/defaults';
import { resolvePlayableStreamUrl } from '../lib/streamResolver';

function postYouTubeCmd(iframeEl, func, args = []) {
  try {
    iframeEl?.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func, args }),
      '*'
    );
  } catch {
    // ignore cross-origin postMessage errors
  }
}

export default React.memo(function EntertainmentPlayer({
  channel,
  muted,
  streamQuality = '480p',
  streamMaxFps = '30',
  onCycleQuality,
  onCycleFps,
  onToggleAudio,
  onPrevChannel,
  onNextChannel,
  onOpenSources,
  performanceMode,
  compact = false,
  logoSrc = '',
  logoOverlayEnabled = true,
  logoOverlayPosition = 'top-right',
  logoSizePx = 104,
  logoOpacity = 62,
  topBarClearance = false,
  fullBleed = false,
}) {
  const stageRef = useRef(null);
  const videoRef = useRef(null);
  const audioRef = useRef(null);
  const iframeRef = useRef(null);
  const hlsRef = useRef(null);
  const initialMutedRef = useRef(muted);
  const latestMutedRef = useRef(muted);
  latestMutedRef.current = muted;
  const [stageSize, setStageSize] = useState({ w: 0, h: 0 });
  const [resolvedUrl, setResolvedUrl] = useState('');
  const [fallbackForKey, setFallbackForKey] = useState('');
  const channelFallbackKey = `${channel?.id || ''}::${channel?.url || ''}`;
  const useFallback = Boolean(channel?.fallbackUrl && fallbackForKey === channelFallbackKey);
  const [status, setStatus] = useState('loading'); // 'loading' | 'playing' | 'error'
  const [errorMsg, setErrorMsg] = useState('');
  const [liveResLabel, setLiveResLabel] = useState('');
  const [reloadNonce, setReloadNonce] = useState(0);
  const [hudVisible, setHudVisible] = useState(true);
  const hudTimerRef = useRef(null);
  const stallTimerRef = useRef(null);

  // Track container dimensions so YouTube iframe can be physically viewport-capped
  // (modern YouTube ignores vq= and decides resolution/60fps from physical iframe size * dpr!)
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize((prev) =>
          Math.abs(prev.w - rect.width) > 4 || Math.abs(prev.h - rect.height) > 4
            ? { w: Math.round(rect.width), h: Math.round(rect.height) }
            : prev
        );
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const clearStallTimer = () => {
    if (stallTimerRef.current) {
      clearTimeout(stallTimerRef.current);
      stallTimerRef.current = null;
    }
  };

  // Auto-hide bottom channel overlay after 4.5s of inactivity
  const bumpHud = () => {
    setHudVisible(true);
    if (hudTimerRef.current) clearTimeout(hudTimerRef.current);
    hudTimerRef.current = setTimeout(() => setHudVisible(false), 4500);
  };

  useEffect(() => {
    bumpHud();
    return () => {
      if (hudTimerRef.current) clearTimeout(hudTimerRef.current);
      clearStallTimer();
    };
  }, [channel?.id]);

  // Resolve local IndexedDB media or normalized remote URL (with automatic fallbackUrl support)
  useEffect(() => {
    let active = true;
    setErrorMsg('');
    setLiveResLabel('');
    setStatus('loading');
    initialMutedRef.current = muted;

    async function resolve() {
      if (!channel) {
        if (active) setResolvedUrl('');
        return;
      }
      if (channel.mediaId) {
        const objUrl = await getMediaObjectUrl(channel.mediaId);
        if (active) {
          if (objUrl) {
            setResolvedUrl(objUrl);
          } else {
            setStatus('error');
            setErrorMsg('El archivo local ya no se encuentra en la memoria del dispositivo.');
          }
        }
        return;
      }
      const rawSource =
        useFallback && channel.fallbackUrl ? channel.fallbackUrl : channel.url || '';
      const normalized = normalizeGoogleDriveUrl(rawSource);
      const playableUrl =
        channel.type === 'hls'
          ? await resolvePlayableStreamUrl(normalized, { forceRefresh: reloadNonce > 0 || useFallback })
          : normalized;
      if (active) {
        setResolvedUrl(playableUrl);
      }
    }

    resolve();
    return () => {
      active = false;
    };
  }, [channel?.id, channel?.url, channel?.fallbackUrl, channel?.mediaId, useFallback, reloadNonce]);

  // Apply HLS quality + FPS cap dynamically whenever streamQuality or streamMaxFps changes
  const applyHlsQualityCap = (hls, quality, fpsId) => {
    if (!hls || !Array.isArray(hls.levels) || hls.levels.length === 0) return;

    const maxFpsNum = fpsId === '24' ? 25 : fpsId === '30' ? 32 : 999;
    const maxHeight =
      quality === '360p'
        ? 360
        : quality === '480p'
          ? 480
          : quality === '720p'
            ? 720
            : 9999;

    const hasResCap = quality === '360p' || quality === '480p' || quality === '720p';
    const hasFpsCap = maxFpsNum < 60;

    if (!hasResCap && !hasFpsCap) {
      hls.autoLevelCapping = -1;
      hls.nextLevel = -1;
      return;
    }

    const getFps = (lvl) => {
      const raw = lvl?.frameRate || parseFloat(lvl?.attrs?.['FRAME-RATE'] || '0');
      return Number.isFinite(raw) && raw > 0 ? raw : 30;
    };

    // 1. Prefer levels matching BOTH resolution cap AND FPS cap
    let bestIdx = -1;
    let bestScore = -1;
    hls.levels.forEach((lvl, idx) => {
      const h = lvl.height || 0;
      const fps = getFps(lvl);
      if ((!hasResCap || h === 0 || h <= maxHeight) && (!hasFpsCap || fps <= maxFpsNum)) {
        const score = h * 100000 + (lvl.bitrate || 0) / 1000;
        if (score >= bestScore) {
          bestScore = score;
          bestIdx = idx;
        }
      }
    });

    // 2. Fallback: match resolution cap alone if stream only has 60fps variants
    if (bestIdx < 0 && hasResCap) {
      hls.levels.forEach((lvl, idx) => {
        const h = lvl.height || 0;
        if (h > 0 && h <= maxHeight) {
          bestIdx = idx;
        }
      });
    }

    // 3. Fallback: lowest level available
    const finalIdx = bestIdx >= 0 ? bestIdx : 0;
    hls.autoLevelCapping = finalIdx;
    // Immediately drop down if currently decoding a higher-FPS or higher-res level
    if (hls.currentLevel > finalIdx || (hasFpsCap && getFps(hls.levels[hls.currentLevel]) > maxFpsNum)) {
      hls.nextLevel = finalIdx;
    }
  };

  useEffect(() => {
    if (hlsRef.current) {
      applyHlsQualityCap(hlsRef.current, streamQuality, streamMaxFps);
    }
  }, [streamQuality, streamMaxFps]);

  // HLS & Direct Video playback engine (anti-stutter ABR + Wi-Fi jitter cushion)
  useEffect(() => {
    if (!channel || !resolvedUrl) return;
    if (channel.type !== 'hls' && channel.type !== 'video') return;

    const videoEl = videoRef.current;
    if (!videoEl) return;

    let hls = null;
    let retryTimeout = null;

    const tryPlay = () => {
      videoEl.muted = latestMutedRef.current;
      const p = videoEl.play();
      if (p && typeof p.catch === 'function') {
        p.catch((err) => {
          if (err?.name === 'NotAllowedError' && !videoEl.muted) {
            videoEl.muted = true;
            videoEl.play().catch(() => {});
          }
        });
      }
    };

    if (channel.type === 'hls') {
      const isHttpsPage =
        typeof window !== 'undefined' &&
        window.location.protocol === 'https:' &&
        !window.NexoraNative;
      const isHttpStream = /^http:\/\//i.test(resolvedUrl);

      if (isHttpsPage && isHttpStream) {
        setStatus('error');
        setErrorMsg(
          'Esta señal (ej. Azteca 7 / Canal 5) transmite por HTTP sin cifrado y los navegadores HTTPS bloquean contenido mixto. Funcionará directamente dentro de tu APK nativo de Android TV (Mi Box 3) o en red local http://.'
        );
        return;
      }

      if (Hls.isSupported()) {
        const startBitrate =
          streamQuality === '360p'
            ? 500000
            : streamQuality === '480p'
              ? 850000
              : streamQuality === '720p'
                ? 1800000
                : 3000000;

        hls = new Hls({
          enableWorker: true,
          lowLatencyMode: false,
          capLevelToPlayerSize: streamQuality !== 'max',
          startLevel: -1,
          abrEwmaDefaultEstimate: startBitrate,
          abrBandWidthFactor: 0.8,
          abrBandWidthUpFactor: 0.6,
          liveSyncDurationCount: performanceMode ? 4 : 5,
          liveMaxLatencyDurationCount: performanceMode ? 9 : 12,
          maxBufferLength: performanceMode ? 16 : 28,
          maxMaxBufferLength: performanceMode ? 24 : 45,
          maxBufferSize: performanceMode ? 16 * 1000 * 1000 : 35 * 1000 * 1000,
          backBufferLength: performanceMode ? 4 : 8,
          maxAudioFramesDrift: 4,
          maxBufferHole: 1.0,
          highBufferWatchdogPeriod: 3,
          maxStarvationDelay: 4,
          nudgeMaxRetry: 10,
          fragLoadingMaxRetry: 6,
          manifestLoadingMaxRetry: 6,
          levelLoadingMaxRetry: 6,
        });
        hlsRef.current = hls;
        hls.loadSource(resolvedUrl);
        hls.attachMedia(videoEl);

        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          if (retryTimeout) {
            clearTimeout(retryTimeout);
            retryTimeout = null;
          }
          applyHlsQualityCap(hls, streamQuality, streamMaxFps);
          setStatus('playing');
          setErrorMsg('');
          tryPlay();
        });

        hls.on(Hls.Events.FRAG_LOADED, () => {
          if (retryTimeout) {
            clearTimeout(retryTimeout);
            retryTimeout = null;
          }
          setErrorMsg('');
        });

        hls.on(Hls.Events.LEVEL_SWITCHED, (_evt, data) => {
          const lvl = hls.levels?.[data.level];
          if (lvl?.height) {
            const fps = Math.round(lvl.frameRate || parseFloat(lvl.attrs?.['FRAME-RATE'] || '0'));
            setLiveResLabel(fps > 0 ? `${lvl.height}p·${fps}fps` : `${lvl.height}p`);
          }
        });

        hls.on(Hls.Events.ERROR, (_evt, data) => {
          if (data.fatal) {
            if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
              // Automatically fail over to channel.fallbackUrl if configured!
              if (!useFallback && channel.fallbackUrl) {
                if (retryTimeout) {
                  clearTimeout(retryTimeout);
                  retryTimeout = null;
                }
                setErrorMsg('Cambiando a señal de respaldo verificada...');
                setFallbackForKey(channelFallbackKey);
                return;
              }
              const isPlutoBlocked =
                isBlockedPlutoUrl(channel.url || '') || isBlockedPlutoUrl(resolvedUrl || '');
              setErrorMsg(
                isPlutoBlocked
                  ? 'Pluto TV bloqueó el acceso externo (CORS)...'
                  : 'Reconectando señal en vivo...'
              );
              hls.startLoad();
              if (retryTimeout) clearTimeout(retryTimeout);
              retryTimeout = setTimeout(() => {
                setStatus('error');
                setErrorMsg(
                  isPlutoBlocked
                    ? 'Pluto TV restringe la reproducción externa por política CORS. Presiona "Siguiente canal" o usa las fuentes alternativas verificadas (Plex, Roku/ViX, Amagi, Mediastream o TV Abierta).'
                    : 'No se pudo conectar al stream HLS. Verifica que el enlace .m3u8 esté activo o intenta cambiar de canal.'
                );
              }, isPlutoBlocked ? 2500 : 9000);
            } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
              hls.recoverMediaError();
            } else {
              setStatus('error');
              setErrorMsg('Error al decodificar el stream de video.');
              hls.destroy();
            }
          }
        });
      } else if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
        videoEl.src = resolvedUrl;
        tryPlay();
      } else {
        setStatus('error');
        setErrorMsg('Este navegador no soporta streams HLS.');
      }
    } else if (channel.type === 'video') {
      videoEl.src = resolvedUrl;
      videoEl.load();
      tryPlay();
    }

    return () => {
      clearStallTimer();
      if (retryTimeout) clearTimeout(retryTimeout);
      if (hls) {
        hls.destroy();
        hlsRef.current = null;
      }
      if (videoEl) {
        videoEl.pause();
        videoEl.removeAttribute('src');
        videoEl.load();
      }
    };
  }, [channel?.id, channel?.type, channel?.fallbackUrl, resolvedUrl, useFallback, performanceMode, reloadNonce]);

  // Seamless mute sync WITHOUT destroying/reloading YouTube iframe or HLS!
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = muted;
    }
    if (audioRef.current) {
      audioRef.current.muted = muted;
    }
    if (channel?.type === 'youtube' && iframeRef.current) {
      postYouTubeCmd(iframeRef.current, muted ? 'mute' : 'unMute');
    }
  }, [muted, channel?.type]);

  // YouTube quality hint & stall recovery via postMessage API (zero iframe reload!)
  useEffect(() => {
    if (channel?.type !== 'youtube') return;

    const ytQuality =
      streamQuality === '360p'
        ? 'medium'
        : streamQuality === '480p'
          ? 'large'
          : streamQuality === '720p'
            ? 'hd720'
            : streamQuality === 'max'
              ? 'hd1080'
              : 'default';

    if (iframeRef.current) {
      postYouTubeCmd(iframeRef.current, 'setPlaybackQuality', [ytQuality]);
      postYouTubeCmd(iframeRef.current, 'setPlaybackQualityRange', [ytQuality, ytQuality]);
    }

    const onMessage = (event) => {
      if (typeof event.origin !== 'string' || !event.origin.includes('youtube.com')) return;
      let msg;
      try {
        msg = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
      } catch {
        return;
      }
      if (!msg || typeof msg !== 'object') return;

      const state = msg?.info?.playerState;
      const qualityStr = msg?.info?.playbackQuality;
      if (qualityStr && typeof qualityStr === 'string') {
        const pretty =
          qualityStr === 'hd1080'
            ? '1080p'
            : qualityStr === 'hd720'
              ? '720p'
              : qualityStr === 'large'
                ? '480p'
                : qualityStr === 'medium'
                  ? '360p'
                  : '';
        if (pretty) setLiveResLabel(pretty);
      }

      if (state === 1) {
        // Playing cleanly -> cancel any stall watchdog
        clearStallTimer();
        setStatus('playing');
      } else if (state === 3) {
        // Buffering -> start 14s stall auto-recovery watchdog
        if (!stallTimerRef.current) {
          stallTimerRef.current = setTimeout(() => {
            postYouTubeCmd(iframeRef.current, 'playVideo');
            stallTimerRef.current = setTimeout(() => {
              setReloadNonce((n) => n + 1);
            }, 8000);
          }, 14000);
        }
      }
    };

    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('message', onMessage);
      clearStallTimer();
    };
  }, [channel?.id, channel?.type, streamQuality, reloadNonce]);

  // Audio radio playback
  useEffect(() => {
    if (!channel || channel.type !== 'audio' || !resolvedUrl) return;
    const el = audioRef.current;
    if (!el) return;
    el.src = resolvedUrl;
    el.muted = muted;
    el.play()
      .then(() => setStatus('playing'))
      .catch(() => {
        setStatus('playing');
      });
    return () => {
      el.pause();
      el.removeAttribute('src');
    };
  }, [channel?.id, channel?.type, resolvedUrl, reloadNonce]);

  // Embed URL computation (stable across mute toggles so YouTube never reloads!)
  const iframeSrc = useMemo(() => {
    if (!channel || !resolvedUrl) return '';
    if (channel.type === 'youtube') {
      return (
        parseYouTubeEmbed(resolvedUrl, {
          muted: initialMutedRef.current,
          autoplay: true,
          quality: streamQuality,
        }) || resolvedUrl
      );
    }
    if (channel.type === 'iframe') {
      const twitch = parseTwitchEmbed(resolvedUrl, { muted: initialMutedRef.current });
      if (twitch) return twitch;
      const vimeo = parseVimeoEmbed(resolvedUrl, { muted: initialMutedRef.current });
      if (vimeo) return vimeo;
      return resolvedUrl;
    }
    return '';
  }, [channel?.id, channel?.type, resolvedUrl, streamQuality]);

  const handleVideoWaiting = () => {
    if (stallTimerRef.current) return;
    stallTimerRef.current = setTimeout(() => {
      if (hlsRef.current) {
        hlsRef.current.startLoad();
      } else if (videoRef.current) {
        videoRef.current.play().catch(() => {});
      }
      stallTimerRef.current = null;
    }, 10000);
  };

  const meta = SOURCE_TYPE_META[channel?.type] || SOURCE_TYPE_META.hls;
  const qualityMeta =
    STREAM_QUALITY_OPTIONS.find((q) => q.id === streamQuality) || STREAM_QUALITY_OPTIONS[0];
  const fpsMeta =
    STREAM_FPS_OPTIONS.find((f) => f.id === streamMaxFps) || STREAM_FPS_OPTIONS[0];

  // Physical viewport cap for YouTube iframe so YouTube's ABR truly serves 360p/480p (30fps)
  // instead of ignoring vq= and sending 1080p60/720p60!
  const ytFrameStyle = useMemo(() => {
    if (channel?.type !== 'youtube' || stageSize.w <= 0 || stageSize.h <= 0) {
      return undefined;
    }
    const dpr = typeof window !== 'undefined' ? Math.min(2, Math.max(1, window.devicePixelRatio || 1)) : 1;
    let maxPhysWidth = 0;
    if (streamQuality === '360p') {
      maxPhysWidth = 520;
    } else if (streamQuality === '480p') {
      maxPhysWidth = 720;
    } else if (streamQuality === '720p') {
      // If user capped FPS to 24/30 on YouTube, keep physical width below 720p60 trigger threshold
      maxPhysWidth = streamMaxFps === '60' ? 1200 : 820;
    } else if (streamMaxFps === '24' || streamMaxFps === '30') {
      maxPhysWidth = 820;
    }

    if (!maxPhysWidth) return undefined;
    const targetCssWidth = Math.max(360, Math.round(maxPhysWidth / dpr));
    if (stageSize.w <= targetCssWidth) return undefined;

    const scale = stageSize.w / targetCssWidth;
    const targetCssHeight = Math.ceil(stageSize.h / scale);
    return {
      width: `${targetCssWidth}px`,
      height: `${targetCssHeight}px`,
      transform: `scale(${scale})`,
      transformOrigin: 'top left',
    };
  }, [channel?.type, streamQuality, streamMaxFps, stageSize.w, stageSize.h]);

  const logoPosClass =
    logoOverlayPosition === 'top-left'
      ? topBarClearance
        ? 'top-16 left-4'
        : 'top-12 left-4'
      : logoOverlayPosition === 'bottom-left'
        ? 'bottom-16 left-4'
        : logoOverlayPosition === 'bottom-right'
          ? 'bottom-16 right-4'
          : topBarClearance
            ? 'top-14 right-4'
            : 'top-4 right-4';

  if (!channel) {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-center rounded-2xl bg-slate-950/90 border border-white/10 p-6 text-center">
        <Tv className="h-12 w-12 text-cyan-400/70 mb-3" />
        <p className="text-lg font-semibold text-white">Sin fuente de entretenimiento</p>
        <p className="text-sm text-slate-400 mt-1 mb-4">
          Agrega un canal TV abierta (M3U8), YouTube, video MP4 o enlace web.
        </p>
        <button
          type="button"
          onClick={onOpenSources}
          className="rounded-full bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition"
        >
          Agregar fuente
        </button>
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      data-player-status={status}
      data-channel-id={channel.id}
      data-using-fallback={useFallback ? 'true' : 'false'}
      onMouseMove={bumpHud}
      onClick={bumpHud}
      className={`group relative h-full w-full overflow-hidden bg-black ${
        fullBleed
          ? 'rounded-none border-0'
          : 'rounded-2xl border border-white/10 shadow-2xl shadow-black/50'
      }`}
    >
      {/* HLS & Direct MP4 Video */}
      {(channel.type === 'hls' || channel.type === 'video') && (
        <video
          ref={videoRef}
          className="h-full w-full object-contain bg-black"
          playsInline
          autoPlay
          disablePictureInPicture
          preload="metadata"
          loop={channel.type === 'video'}
          muted={muted}
          onPlaying={() => {
            clearStallTimer();
            setStatus('playing');
            setErrorMsg('');
          }}
          onWaiting={handleVideoWaiting}
          onStalled={handleVideoWaiting}
          onError={() => {
            if (channel.type === 'video') {
              setStatus('error');
              setErrorMsg('No se pudo reproducir el video. Comprueba el enlace o el formato (MP4/WebM).');
            }
          }}
        />
      )}

      {/* YouTube / Twitch / Vimeo / Web iframe */}
      {(channel.type === 'youtube' || channel.type === 'iframe') && iframeSrc && (
        <iframe
          ref={iframeRef}
          key={`${channel.id}_${streamQuality}_${streamMaxFps}_${reloadNonce}`}
          src={iframeSrc}
          title={channel.name}
          style={ytFrameStyle}
          className={ytFrameStyle ? 'block border-0 bg-black' : 'h-full w-full border-0 bg-black'}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => {
            setStatus('playing');
            if (channel.type === 'youtube' && iframeRef.current) {
              // Subscribe to YouTube player state updates & apply initial mute + quality hint
              try {
                iframeRef.current.contentWindow?.postMessage(
                  JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }),
                  '*'
                );
              } catch {
                // ignore
              }
              setTimeout(() => {
                postYouTubeCmd(iframeRef.current, latestMutedRef.current ? 'mute' : 'unMute');
                const ytQ =
                  streamQuality === '360p'
                    ? 'medium'
                    : streamQuality === '480p'
                      ? 'large'
                      : streamQuality === '720p'
                        ? 'hd720'
                        : streamQuality === 'max'
                          ? 'hd1080'
                          : 'default';
                if (ytQ !== 'default') {
                  postYouTubeCmd(iframeRef.current, 'setPlaybackQuality', [ytQ]);
                  postYouTubeCmd(iframeRef.current, 'setPlaybackQualityRange', [ytQ, ytQ]);
                }
              }, 1200);
            }
          }}
        />
      )}

      {/* Audio / Radio Stage */}
      {channel.type === 'audio' && (
        <div
          className="relative flex h-full w-full flex-col items-center justify-center p-8 text-center"
          style={{
            background:
              'radial-gradient(circle at 30% 25%, rgba(251,191,36,0.22), transparent 55%), radial-gradient(circle at 75% 75%, rgba(34,211,238,0.2), transparent 55%), #070d19',
          }}
        >
          <audio ref={audioRef} autoPlay muted={muted} />
          <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-3xl bg-amber-400/15 border border-amber-300/30 shadow-lg shadow-amber-500/10">
            <Radio className="h-12 w-12 text-amber-300" />
          </div>
          <span className="rounded-full bg-amber-400/15 border border-amber-300/30 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-amber-200">
            {channel.category || 'Radio en Vivo'}
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white">{channel.name}</h2>
          <p className="mt-1.5 text-sm text-slate-300">
            {muted ? 'Audio en silencio · Activa el sonido para escuchar' : 'Reproduciendo señal de audio en vivo'}
          </p>
          <div className="mt-7 flex h-12 items-end gap-1.5">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <span
                key={i}
                className="nexora-eq-bar w-2 rounded-full bg-gradient-to-t from-amber-400 to-cyan-300"
                style={{
                  height: `${24 + ((i * 13) % 24)}px`,
                  animationDelay: `${i * 0.12}s`,
                  animationPlayState: muted ? 'paused' : 'running',
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Loading Indicator */}
      {status === 'loading' && (channel.type === 'hls' || channel.type === 'video') && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-black/55">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-cyan-400/30 border-t-cyan-300" />
          <p className="mt-3 text-xs font-medium tracking-wide text-slate-200">
            Conectando {channel.name}...
          </p>
        </div>
      )}

      {/* Error Recovery Overlay */}
      {status === 'error' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/92 p-6 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 border border-rose-400/30">
            <AlertTriangle className="h-7 w-7 text-rose-400" />
          </div>
          <h3 className="text-lg font-semibold text-white">{channel.name}</h3>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-300">{errorMsg}</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setFallbackForKey('');
                setReloadNonce((n) => n + 1);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300 transition"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reintentar
            </button>
            <button
              type="button"
              onClick={onNextChannel}
              className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 transition"
            >
              Siguiente canal
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onOpenSources}
              className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 transition"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Editar fuentes
            </button>
          </div>
        </div>
      )}

      {/* Transparent Broadcast Watermark Logo ("Mosca TV") over Video */}
      {logoSrc && logoOverlayEnabled && (
        <div
          className={`pointer-events-none absolute z-20 transition-all duration-300 ${logoPosClass}`}
          style={{ opacity: Math.min(1, Math.max(0.15, (Number(logoOpacity) || 62) / 100)) }}
        >
          <img
            src={logoSrc}
            alt="Logo"
            style={{
              height: `${Math.min(180, Math.max(44, Number(logoSizePx) || 104))}px`,
              maxWidth: '280px',
            }}
            className="w-auto object-contain bg-transparent drop-shadow-[0_3px_12px_rgba(0,0,0,0.75)]"
          />
        </div>
      )}

      {/* Live Channel Pill (top-left, subtle) */}
      <div
        className={`pointer-events-none absolute ${topBarClearance ? 'top-14' : 'top-3'} left-3 flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 border border-white/10 transition-opacity duration-300 ${
          hudVisible ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}
      >
        <span
          className="h-2 w-2 rounded-full animate-pulse"
          style={{ backgroundColor: meta.color }}
        />
        <span className="text-[11px] font-semibold tracking-wide text-white/90">
          {meta.short}
        </span>
        {(liveResLabel || qualityMeta.short) && (
          <span className="rounded bg-white/12 px-1.5 py-0.5 text-[10px] font-bold text-cyan-200">
            {liveResLabel || qualityMeta.short}
          </span>
        )}
        <span className="text-[11px] text-white/60">·</span>
        <span className="max-w-[200px] truncate text-xs font-medium text-white">
          {channel.name}
        </span>
      </div>

      {/* Bottom Interactive Channel Switcher HUD */}
      {!compact && (
        <div
          className={`absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-xl nexora-glass px-3 py-2 transition-all duration-300 ${
            hudVisible
              ? 'opacity-100 translate-y-0'
              : 'pointer-events-none opacity-0 translate-y-2 group-hover:pointer-events-auto group-hover:opacity-100 group-hover:translate-y-0'
          }`}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={onPrevChannel}
              title="Canal anterior (RePág)"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 transition"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onNextChannel}
              title="Siguiente canal (AvPág)"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 transition"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <div className="ml-1.5 min-w-0">
              <p className="truncate text-xs font-semibold text-white">{channel.name}</p>
              <p className="truncate text-[10px] text-slate-300/80">{channel.category}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onCycleQuality && (channel.type === 'hls' || channel.type === 'youtube') && (
              <button
                type="button"
                onClick={onCycleQuality}
                title="Cambiar calidad de fluidez (480p / 360p / 720p / Auto / 1080p)"
                className="flex h-8 items-center gap-1 rounded-lg bg-emerald-400/18 border border-emerald-400/35 px-2.5 text-[11px] font-bold text-emerald-200 hover:bg-emerald-400/28 transition"
              >
                <Gauge className="h-3.5 w-3.5" />
                <span>{qualityMeta.short}</span>
              </button>
            )}
            {onCycleFps && (channel.type === 'hls' || channel.type === 'youtube') && (
              <button
                type="button"
                onClick={onCycleFps}
                title="Cambiar límite de FPS (30fps / 24fps / 60fps)"
                className="flex h-8 items-center rounded-lg bg-amber-400/16 border border-amber-400/35 px-2 text-[11px] font-bold text-amber-200 hover:bg-amber-400/28 transition"
              >
                <span>{fpsMeta.short}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onToggleAudio}
              title="Cambiar audio (M)"
              className={`flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition ${
                muted
                  ? 'bg-white/10 text-slate-300 hover:bg-white/20'
                  : 'bg-cyan-400/20 text-cyan-200 border border-cyan-400/30 hover:bg-cyan-400/30'
              }`}
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{muted ? 'Silencio' : 'Audio TV'}</span>
            </button>
            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              title="Recargar señal"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 transition"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onOpenSources}
              title="Cambiar o agregar canales"
              className="flex h-8 items-center gap-1.5 rounded-lg bg-white/10 px-2.5 text-xs font-medium text-white hover:bg-white/20 transition"
            >
              <Tv className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Fuentes</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
});
