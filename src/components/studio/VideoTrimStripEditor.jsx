import React, { useEffect, useRef, useState } from 'react';
import {
  Clock,
  Copy,
  Pause,
  Play,
  RotateCcw,
  Scissors,
  SplitSquareHorizontal,
  StepForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { resolveLocalPromoSource } from '../../lib/promoOptimizer';

export function formatSecShort(sec) {
  const s = Math.max(0, Number(sec) || 0);
  const mins = Math.floor(s / 60);
  const rem = s - mins * 60;
  const whole = Math.floor(rem);
  const tenths = Math.round((rem - whole) * 10);
  const carryWhole = tenths >= 10 ? whole + 1 : whole;
  const safeTenths = tenths >= 10 ? 0 : tenths;
  const padSec = String(carryWhole).padStart(2, '0');
  return safeTenths > 0 ? `${mins}:${padSec}.${safeTenths}` : `${mins}:${padSec}`;
}

export default function VideoTrimStripEditor({
  item,
  onUpdateItem,
  onDuplicateStrip,
  onDuplicateNextSegment,
  onSplitAtTime,
  onClose,
}) {
  const videoRef = useRef(null);
  const [srcUrl, setSrcUrl] = useState('');
  const [loadingSrc, setLoadingSrc] = useState(true);
  const [videoDuration, setVideoDuration] = useState(
    Number(item?.videoDurationSec) > 0 ? Number(item.videoDurationSec) : 0
  );
  const [currentTime, setCurrentTime] = useState(Math.max(0, Number(item?.trimStartSec) || 0));
  const [isPlaying, setIsPlaying] = useState(false);
  const [previewMuted, setPreviewMuted] = useState(false);
  const [loopTrimOnly, setLoopTrimOnly] = useState(true);

  const trimStart = Math.max(0, Number(item?.trimStartSec) || 0);
  const rawEnd = Number(item?.trimEndSec) || 0;
  const effectiveDuration = videoDuration > 0 ? videoDuration : Math.max(60, rawEnd || 30);
  const trimEnd =
    rawEnd > trimStart
      ? Math.min(effectiveDuration, rawEnd)
      : videoDuration > 0
        ? videoDuration
        : effectiveDuration;
  const clipLengthSec = Math.max(0.5, Number((trimEnd - trimStart).toFixed(1)));

  useEffect(() => {
    let active = true;
    setLoadingSrc(true);
    resolveLocalPromoSource(item)
      .then((res) => {
        if (!active) return;
        setSrcUrl(res?.url || item?.url || '');
        setLoadingSrc(false);
      })
      .catch(() => {
        if (!active) return;
        setSrcUrl(item?.url || '');
        setLoadingSrc(false);
      });
    return () => {
      active = false;
    };
  }, [item?.id, item?.mediaId, item?.localNativePath, item?.url]);

  // Cleanly release preview decoder on unmount
  useEffect(() => {
    return () => {
      const el = videoRef.current;
      if (el) {
        try {
          el.pause();
          el.removeAttribute('src');
          el.load();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const seekTo = (t) => {
    const clamped = Math.max(0, Math.min(effectiveDuration, Number(t) || 0));
    setCurrentTime(clamped);
    if (videoRef.current) {
      try {
        videoRef.current.currentTime = clamped;
      } catch {
        // ignore
      }
    }
  };

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      if (loopTrimOnly && (el.currentTime < trimStart || el.currentTime >= trimEnd - 0.15)) {
        seekTo(trimStart);
      }
      el.play().catch(() => {
        el.muted = true;
        setPreviewMuted(true);
        el.play().catch(() => {});
      });
    } else {
      el.pause();
    }
  };

  const playSelectedClip = () => {
    const el = videoRef.current;
    if (!el) return;
    setLoopTrimOnly(true);
    seekTo(trimStart);
    el.play().catch(() => {
      el.muted = true;
      setPreviewMuted(true);
      el.play().catch(() => {});
    });
  };

  const updateTrimRange = (nextStartRaw, nextEndRaw) => {
    const maxD = videoDuration > 0 ? videoDuration : Math.max(effectiveDuration, nextEndRaw || 60);
    const start = Math.max(0, Math.min(maxD - 0.5, Number((Number(nextStartRaw) || 0).toFixed(1))));
    const end = Math.max(
      start + 0.5,
      Math.min(maxD, Number((Number(nextEndRaw) || maxD).toFixed(1)))
    );
    const isFull = start <= 0.05 && videoDuration > 0 && Math.abs(end - videoDuration) <= 0.15;
    onUpdateItem(item.id, {
      trimStartSec: isFull ? 0 : start,
      trimEndSec: isFull ? 0 : end,
      videoDurationSec: videoDuration > 0 ? Number(videoDuration.toFixed(1)) : item.videoDurationSec || 0,
    });
  };

  const handleMarkStartHere = () => {
    const t = Number(currentTime.toFixed(1));
    const nextEnd = trimEnd > t + 0.5 ? trimEnd : Math.min(effectiveDuration, t + 10);
    updateTrimRange(t, nextEnd);
  };

  const handleMarkEndHere = () => {
    const t = Number(currentTime.toFixed(1));
    if (t <= trimStart + 0.5) {
      updateTrimRange(Math.max(0, t - 5), Math.max(0.5, t));
    } else {
      updateTrimRange(trimStart, t);
    }
  };

  const handleResetFullVideo = () => {
    onUpdateItem(item.id, {
      trimStartSec: 0,
      trimEndSec: 0,
    });
    seekTo(0);
  };

  const handleTimelineClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    seekTo(Number((ratio * effectiveDuration).toFixed(1)));
  };

  const startPct = effectiveDuration > 0 ? (trimStart / effectiveDuration) * 100 : 0;
  const endPct = effectiveDuration > 0 ? (trimEnd / effectiveDuration) * 100 : 100;
  const playheadPct = effectiveDuration > 0 ? (currentTime / effectiveDuration) * 100 : 0;
  const canSplitHere = currentTime > trimStart + 0.6 && currentTime < trimEnd - 0.6;
  const canNextSegment = videoDuration <= 0 || trimEnd < videoDuration - 0.8;

  return (
    <div
      data-video-trim-editor={item.id}
      className="mt-2.5 rounded-2xl border border-cyan-400/40 bg-slate-950/95 p-4 space-y-4 shadow-xl shadow-black/60"
    >
      {/* Header + Editable Strip Title */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cyan-400/20 text-cyan-300">
            <Scissors className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-cyan-300">
              Editor de Recorte, Tiempo y Tiras Promocionales
            </p>
            <input
              type="text"
              value={item.title || ''}
              onChange={(e) => onUpdateItem(item.id, { title: e.target.value })}
              placeholder="Nombre de esta tira promocional"
              className="mt-0.5 w-full max-w-md rounded-lg bg-black/50 border border-white/15 px-2.5 py-1 text-xs font-bold text-white"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/20 transition"
        >
          <X className="h-3.5 w-3.5" />
          <span>Listo</span>
        </button>
      </div>

      {/* Main Split: Live Video Preview + Trim Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Video Preview Viewport */}
        <div className="lg:col-span-5 space-y-2">
          <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black border border-white/15">
            {loadingSrc ? (
              <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                Cargando vista previa...
              </div>
            ) : srcUrl ? (
              <video
                ref={videoRef}
                src={srcUrl}
                muted={previewMuted}
                playsInline
                preload="metadata"
                className="h-full w-full object-contain bg-black"
                onLoadedMetadata={(e) => {
                  const d = e.currentTarget.duration;
                  if (Number.isFinite(d) && d > 0) {
                    const rounded = Number(d.toFixed(1));
                    setVideoDuration(rounded);
                    if (!item.videoDurationSec || Math.abs(item.videoDurationSec - rounded) > 0.5) {
                      onUpdateItem(item.id, { videoDurationSec: rounded });
                    }
                    if (trimStart > 0 && trimStart < d) {
                      try {
                        e.currentTarget.currentTime = trimStart;
                        setCurrentTime(trimStart);
                      } catch {
                        // ignore
                      }
                    }
                  }
                }}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onTimeUpdate={(e) => {
                  const t = e.currentTarget.currentTime;
                  setCurrentTime(t);
                  if (loopTrimOnly && trimEnd > trimStart && t >= trimEnd - 0.08) {
                    try {
                      e.currentTarget.currentTime = trimStart;
                    } catch {
                      // ignore
                    }
                  }
                }}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs text-amber-300 px-4 text-center">
                No se pudo abrir la vista previa local. Igual puedes editar los segundos de inicio/fin.
              </div>
            )}

            {/* Timecode Badge */}
            <div className="pointer-events-none absolute bottom-2 left-2 rounded-lg bg-black/75 border border-white/15 px-2 py-0.5 text-[10px] font-mono font-bold text-white">
              {formatSecShort(currentTime)} / {videoDuration > 0 ? formatSecShort(videoDuration) : '--:--'}
            </div>
          </div>

          {/* Playback controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex items-center gap-1 rounded-lg bg-cyan-400 px-3 py-1.5 text-[11px] font-extrabold text-slate-950 hover:bg-cyan-300 transition"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? 'Pausar' : 'Reproducir'}</span>
            </button>
            <button
              type="button"
              onClick={playSelectedClip}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-1.5 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/30 transition"
            >
              <Scissors className="h-3 w-3" />
              <span>Probar recorte</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewMuted((m) => !m)}
              title={previewMuted ? 'Activar sonido de vista previa' : 'Silenciar vista previa'}
              className="ml-auto inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-slate-200 hover:bg-white/20"
            >
              {previewMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-cyan-300" />}
            </button>
          </div>
        </div>

        {/* Visual Trim Selector + Per-Video Duration + Strip Actions */}
        <div className="lg:col-span-7 space-y-3.5">
          {/* Interactive Timeline Track */}
          <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                Selección del Recorte (haz clic en la barra para mover el cursor)
              </span>
              <span className="rounded-full bg-cyan-400/20 border border-cyan-400/40 px-2.5 py-0.5 text-[10px] font-mono font-bold text-cyan-200">
                Tramo: {formatSecShort(trimStart)} → {formatSecShort(trimEnd)} ({clipLengthSec}s)
              </span>
            </div>

            {/* Clickable visual timeline bar */}
            <div
              onClick={handleTimelineClick}
              className="relative h-8 w-full cursor-pointer overflow-hidden rounded-lg bg-slate-900 border border-white/15 select-none"
              title="Haz clic para saltar a cualquier segundo del video"
            >
              {/* Excluded dark wings + bright active trim window */}
              <div
                className="absolute inset-y-0 bg-gradient-to-r from-cyan-400/45 via-emerald-400/40 to-cyan-400/45 border-x-2 border-cyan-300"
                style={{
                  left: `${Math.min(100, Math.max(0, startPct))}%`,
                  width: `${Math.max(1, Math.min(100, endPct - startPct))}%`,
                }}
              />
              {/* Playhead needle */}
              <div
                className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_8px_#fff]"
                style={{ left: `${Math.min(100, Math.max(0, playheadPct))}%` }}
              />
            </div>

            {/* Start / End Range Sliders + Exact Numeric Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-cyan-200">Inicio del corte</span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min={0}
                      max={Math.max(0, Number((trimEnd - 0.5).toFixed(1)))}
                      step={0.5}
                      value={trimStart}
                      onChange={(e) => updateTrimRange(Number(e.target.value), trimEnd)}
                      className="w-16 rounded-md bg-black/55 border border-white/15 px-1.5 py-0.5 text-right font-mono text-[11px] text-white"
                    />
                    <span className="text-[10px] text-slate-400">seg</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={effectiveDuration}
                  step={0.5}
                  value={trimStart}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    updateTrimRange(val, Math.max(val + 0.5, trimEnd));
                    seekTo(val);
                  }}
                  className="w-full accent-cyan-400"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-emerald-200">Fin del corte</span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min={Number((trimStart + 0.5).toFixed(1))}
                      max={effectiveDuration}
                      step={0.5}
                      value={Number(trimEnd.toFixed(1))}
                      onChange={(e) => updateTrimRange(trimStart, Number(e.target.value))}
                      className="w-16 rounded-md bg-black/55 border border-white/15 px-1.5 py-0.5 text-right font-mono text-[11px] text-white"
                    />
                    <span className="text-[10px] text-slate-400">seg</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={effectiveDuration}
                  step={0.5}
                  value={trimEnd}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    updateTrimRange(Math.min(trimStart, Math.max(0, val - 0.5)), val);
                    seekTo(Math.max(0, val - 0.3));
                  }}
                  className="w-full accent-emerald-400"
                />
              </div>
            </div>

            {/* Instant Mark Buttons */}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={handleMarkStartHere}
                className="rounded-lg bg-cyan-400/18 border border-cyan-400/40 px-2.5 py-1 text-[11px] font-bold text-cyan-200 hover:bg-cyan-400/28 transition"
              >
                [ Marcar Inicio aquí ({formatSecShort(currentTime)})
              </button>
              <button
                type="button"
                onClick={handleMarkEndHere}
                className="rounded-lg bg-emerald-400/18 border border-emerald-400/40 px-2.5 py-1 text-[11px] font-bold text-emerald-200 hover:bg-emerald-400/28 transition"
              >
                Marcar Fin aquí ({formatSecShort(currentTime)}) ]
              </button>
              <button
                type="button"
                onClick={handleResetFullVideo}
                className="ml-auto inline-flex items-center gap-1 rounded-lg bg-white/8 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:bg-white/15 transition"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Video completo</span>
              </button>
            </div>
          </div>

          {/* Custom Video Playback Duration Control */}
          <div className="rounded-xl bg-amber-400/[0.06] border border-amber-400/25 p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-amber-100 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(item.customDurationEnabled)}
                  onChange={(e) =>
                    onUpdateItem(item.id, {
                      customDurationEnabled: e.target.checked,
                      durationSec:
                        Number(item.durationSec) >= 2
                          ? Number(item.durationSec)
                          : Math.max(5, Math.round(clipLengthSec)),
                    })
                  }
                  className="h-4 w-4 accent-amber-400"
                />
                <Clock className="h-3.5 w-3.5 text-amber-300" />
                <span>Modificar tiempo personalizado de este video</span>
              </label>

              {item.customDurationEnabled ? (
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={2}
                    max={600}
                    value={Number(item.durationSec) || 10}
                    onChange={(e) =>
                      onUpdateItem(item.id, {
                        durationSec: Math.max(2, Math.min(600, Number(e.target.value) || 10)),
                      })
                    }
                    className="w-16 rounded-lg bg-black/55 border border-amber-400/40 px-2 py-1 text-center font-mono text-xs font-bold text-amber-200"
                  />
                  <span className="text-[11px] text-amber-200/80">seg</span>
                </div>
              ) : (
                <span className="text-[11px] text-slate-400">
                  Automático: {clipLengthSec}s (lo que dura el recorte)
                </span>
              )}
            </div>

            {item.customDurationEnabled && (
              <div className="flex flex-wrap items-center gap-1.5">
                {[6, 10, 15, 20, 30, 45, 60].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => onUpdateItem(item.id, { durationSec: sec })}
                    className={`rounded-lg px-2.5 py-1 text-[10px] font-bold transition ${
                      Number(item.durationSec) === sec
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-white/8 text-slate-200 hover:bg-white/15'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
                <span className="text-[10px] text-slate-400 ml-1">
                  Si el tiempo es mayor al recorte lo repite suavemente; si es menor corta al llegar.
                </span>
              </div>
            )}
          </div>

          {/* One-Click Promo Strip Duplication & Splitting */}
          <div className="rounded-xl bg-violet-500/10 border border-violet-400/30 p-3 space-y-2">
            <div>
              <p className="text-xs font-bold text-violet-200">
                Duplicar y Crear Varias Tiras Promocionales desde este Video
              </p>
              <p className="text-[10px] text-slate-300/85">
                Todas las tiras comparten el mismo archivo guardado en tu dispositivo (0 MB adicionales en memoria).
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onDuplicateStrip(item)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 border border-white/15 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/20 transition"
              >
                <Copy className="h-3.5 w-3.5 text-cyan-300" />
                <span>Duplicar esta tira</span>
              </button>

              <button
                type="button"
                disabled={!canNextSegment}
                onClick={() => onDuplicateNextSegment(item, trimEnd, clipLengthSec, effectiveDuration)}
                title="Crea otra tira empezando justo donde termina este recorte"
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-400 px-3 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-violet-300 disabled:opacity-40 transition"
              >
                <StepForward className="h-3.5 w-3.5" />
                <span>+ Siguiente tramo (Nueva tira)</span>
              </button>

              <button
                type="button"
                disabled={!canSplitHere}
                onClick={() => onSplitAtTime(item, Number(currentTime.toFixed(1)), trimStart, trimEnd)}
                title="Corta este video justo donde está el cursor en 2 tiras independientes"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400/20 border border-emerald-400/45 px-3 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-400/30 disabled:opacity-35 transition"
              >
                <SplitSquareHorizontal className="h-3.5 w-3.5" />
                <span>Dividir aquí ({formatSecShort(currentTime)}) en 2 tiras</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
