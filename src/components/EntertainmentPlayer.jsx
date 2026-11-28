import React, { useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import {
  ChevronLeft,
  ChevronRight,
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
import { SOURCE_TYPE_META } from '../data/defaults';

export default function EntertainmentPlayer({
  channel,
  muted,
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
}) {
  const videoRef = useRef(null);
  const audioRef = useRef(null);
  const [resolvedUrl, setResolvedUrl] = useState('');
  const [status, setStatus] = useState('loading'); // 'loading' | 'playing' | 'error'
  const [errorMsg, setErrorMsg] = useState('');
  const [reloadNonce, setReloadNonce] = useState(0);
  const [hudVisible, setHudVisible] = useState(true);
  const hudTimerRef = useRef(null);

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
    };
  }, [channel?.id]);

  // Resolve local IndexedDB media or normalized remote URL
  useEffect(() => {
    let active = true;
    setErrorMsg('');
    setStatus('loading');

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
      if (active) {
        setResolvedUrl(normalizeGoogleDriveUrl(channel.url || ''));
      }
    }

    resolve();
    return () => {
      active = false;
    };
  }, [channel?.id, channel?.url, channel?.mediaId, reloadNonce]);

  // HLS & Direct Video playback engine
  useEffect(() => {
    if (!channel || !resolvedUrl) return;
    if (channel.type !== 'hls' && channel.type !== 'video') return;

    const videoEl = videoRef.current;
    if (!videoEl) return;

    let hls = null;
    let retryTimeout = null;

    const tryPlay = () => {
      videoEl.muted = muted;
      const p = videoEl.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // Fallback to muted autoplay if browser policy blocks unmuted playback
          videoEl.muted = true;
          videoEl.play().catch(() => {});
        });
      }
    };

    if (channel.type === 'hls') {
      const isHttpsPage =
        typeof window !== 'undefined' && window.location.protocol === 'https:';
      const isHttpStream = /^http:\/\//i.test(resolvedUrl);

      if (isHttpsPage && isHttpStream) {
        setStatus('error');
        setErrorMsg(
          'Esta señal (ej. Azteca 7 / Canal 5) transmite por HTTP sin cifrado y los navegadores HTTPS bloquean contenido mixto. Funcionará directamente dentro de tu APK nativo de Android TV (Mi Box 3) o en red local http://.'
        );
        return;
      }

      if (Hls.isSupported()) {
        hls = new Hls({
          enableWorker: !performanceMode,
          lowLatencyMode: false,
          maxBufferLength: performanceMode ? 14 : 24,
          maxMaxBufferLength: performanceMode ? 24 : 45,
          backBufferLength: 10,
          fragLoadingMaxRetry: 4,
          manifestLoadingMaxRetry: 4,
        });
        hls.loadSource(resolvedUrl);
        hls.attachMedia(videoEl);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          setStatus('playing');
          setErrorMsg('');
          tryPlay();
        });
        hls.on(Hls.Events.ERROR, (_evt, data) => {
          if (data.fatal) {
            if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
              setErrorMsg('Reconectando señal en vivo...');
              hls.startLoad();
              retryTimeout = setTimeout(() => {
                setStatus('error');
                setErrorMsg(
                  'No se pudo conectar al stream HLS. Verifica que el enlace .m3u8 esté activo o permita reproducción web (CORS).'
                );
              }, 8000);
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
      if (retryTimeout) clearTimeout(retryTimeout);
      if (hls) {
        hls.destroy();
      }
      if (videoEl) {
        videoEl.pause();
        videoEl.removeAttribute('src');
        videoEl.load();
      }
    };
  }, [channel?.id, channel?.type, resolvedUrl, performanceMode, reloadNonce]);

  // Keep mute synced cleanly without reloading HLS/video streams
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = muted;
    }
    if (audioRef.current) {
      audioRef.current.muted = muted;
    }
  }, [muted]);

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

  // Embed URL computation for YouTube / Twitch / Vimeo / Web iframe
  const iframeSrc = useMemo(() => {
    if (!channel || !resolvedUrl) return '';
    if (channel.type === 'youtube') {
      return parseYouTubeEmbed(resolvedUrl, { muted, autoplay: true }) || resolvedUrl;
    }
    if (channel.type === 'iframe') {
      const twitch = parseTwitchEmbed(resolvedUrl, { muted });
      if (twitch) return twitch;
      const vimeo = parseVimeoEmbed(resolvedUrl, { muted });
      if (vimeo) return vimeo;
      return resolvedUrl;
    }
    return '';
  }, [channel?.type, resolvedUrl, muted]);

  const meta = SOURCE_TYPE_META[channel?.type] || SOURCE_TYPE_META.hls;

  const logoPosClass =
    logoOverlayPosition === 'top-left'
      ? 'top-12 left-4'
      : logoOverlayPosition === 'bottom-left'
        ? 'bottom-16 left-4'
        : logoOverlayPosition === 'bottom-right'
          ? 'bottom-16 right-4'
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
      onMouseMove={bumpHud}
      onClick={bumpHud}
      className="group relative h-full w-full overflow-hidden rounded-2xl bg-black border border-white/10 shadow-2xl shadow-black/50"
    >
      {/* HLS & Direct MP4 Video */}
      {(channel.type === 'hls' || channel.type === 'video') && (
        <video
          ref={videoRef}
          className="h-full w-full object-contain bg-black"
          playsInline
          autoPlay
          loop={channel.type === 'video'}
          muted={muted}
          onPlaying={() => {
            setStatus('playing');
            setErrorMsg('');
          }}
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
          key={`${channel.id}_${muted}_${reloadNonce}`}
          src={iframeSrc}
          title={channel.name}
          className="h-full w-full border-0 bg-black"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => setStatus('playing')}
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
              onClick={() => setReloadNonce((n) => n + 1)}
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
        className={`pointer-events-none absolute top-3 left-3 flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 border border-white/10 transition-opacity duration-300 ${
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
        <span className="text-[11px] text-white/60">·</span>
        <span className="max-w-[220px] truncate text-xs font-medium text-white">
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
}
