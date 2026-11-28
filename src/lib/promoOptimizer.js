/**
 * Promo Video Quality, FPS & Local Cache Engine
 *
 * Solves two major Android TV (Xiaomi Mi Box 3 / Amlogic S905X) bottlenecks:
 * 1. Caches remote promo MP4s locally (via NexoraNative flash cache on Android TV
 *    or Blob cache on desktop) so looping promos NEVER re-download over Wi-Fi.
 * 2. Lets the user keep HD Original OR downscale promo videos to 480p@24fps,
 *    360p@15fps (real cached transcode in IndexedDB), or Zero-Decoder HD Slides
 *    so live YouTube/HLS streams never suffer dual-decoder audio skips.
 */

import { getMediaObjectUrl, saveMediaBlobWithId } from './mediaDb';
import { PROMO_QUALITY_OPTIONS } from '../data/defaults';

const remoteCachedUrlMap = new Map();
const inFlightCacheMap = new Map();
const inFlightTranscodeMap = new Map();
const keyframeCacheMap = new Map();

function simpleHash(str = '') {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function toCapacitorLocalUrl(filePath) {
  if (typeof window !== 'undefined' && window.Capacitor?.convertFileSrc) {
    return window.Capacitor.convertFileSrc(filePath);
  }
  const origin =
    typeof window !== 'undefined' && window.location?.origin?.startsWith('http')
      ? window.location.origin
      : 'http://localhost';
  return `${origin}/_capacitor_file_${filePath}`;
}

/**
 * Caches a remote promo video locally so looping never steals Wi-Fi bandwidth
 * and so same-origin canvas/MediaRecorder optimization works without CORS errors.
 */
export async function resolveCachedPromoUrl(rawUrl) {
  if (!rawUrl) return '';
  if (rawUrl.startsWith('blob:') || rawUrl.startsWith('data:')) return rawUrl;
  if (remoteCachedUrlMap.has(rawUrl)) return remoteCachedUrlMap.get(rawUrl);
  if (inFlightCacheMap.has(rawUrl)) return inFlightCacheMap.get(rawUrl);

  const task = (async () => {
    // 1. Native Android TV flash cache (16 KB streaming buffer, zero heap spike, same-origin!)
    if (
      typeof window !== 'undefined' &&
      window.NexoraNative &&
      typeof window.NexoraNative.cacheRemoteMedia === 'function'
    ) {
      try {
        const parsed = JSON.parse(window.NexoraNative.cacheRemoteMedia(rawUrl));
        if (parsed?.ok && parsed.path) {
          const localUrl = toCapacitorLocalUrl(parsed.path);
          remoteCachedUrlMap.set(rawUrl, localUrl);
          return localUrl;
        }
      } catch {
        // fallback below
      }
    }

    // 2. Browser same-origin / CORS Blob cache (avoids re-downloading on every loop)
    try {
      const resp = await fetch(rawUrl, { mode: 'cors' });
      if (resp.ok) {
        const blob = await resp.blob();
        if (blob.size > 0 && blob.size <= 45 * 1024 * 1024) {
          const blobUrl = URL.createObjectURL(blob);
          remoteCachedUrlMap.set(rawUrl, blobUrl);
          return blobUrl;
        }
      }
    } catch {
      // Remote server does not send CORS headers -> fall back to direct URL
    }

    return rawUrl;
  })();

  inFlightCacheMap.set(rawUrl, task);
  try {
    return await task;
  } finally {
    inFlightCacheMap.delete(rawUrl);
  }
}

function pickSupportedRecorderMime() {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp8',
    'video/webm;codecs=vp9',
    'video/webm',
    'video/mp4',
  ];
  for (const mime of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(mime)) return mime;
    } catch {
      // continue
    }
  }
  return '';
}

function getVariantId(cacheKey, mode) {
  return `opt_${mode}_${simpleHash(cacheKey)}`;
}

/**
 * Returns (or creates and caches in IndexedDB) a real downscaled + lower-FPS
 * copy of a promo video (`480p24` or `360p15`).
 */
export async function getOptimizedPromoVideo(cacheKey, sourceUrl, mode, onProgress) {
  const preset = PROMO_QUALITY_OPTIONS.find((p) => p.id === mode);
  if (!preset || !preset.fps || !sourceUrl) {
    return { url: sourceUrl, optimized: false };
  }

  const variantId = getVariantId(cacheKey, mode);

  // Instant cache hit from IndexedDB
  try {
    const existing = await getMediaObjectUrl(variantId);
    if (existing) {
      return { url: existing, optimized: true, variantId, cached: true };
    }
  } catch {
    // proceed to generate
  }

  if (inFlightTranscodeMap.has(variantId)) {
    return inFlightTranscodeMap.get(variantId);
  }

  const mimeType = pickSupportedRecorderMime();
  if (
    !mimeType ||
    typeof document === 'undefined' ||
    typeof HTMLCanvasElement === 'undefined' ||
    typeof HTMLCanvasElement.prototype.captureStream !== 'function'
  ) {
    return {
      url: sourceUrl,
      optimized: false,
      reason: 'Este navegador no soporta compresión MediaRecorder.',
    };
  }

  const job = new Promise((resolve) => {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    if (!sourceUrl.startsWith('blob:') && !sourceUrl.startsWith('data:')) {
      video.crossOrigin = 'anonymous';
    }
    video.src = sourceUrl;

    let finished = false;
    let drawTimer = null;
    let recorder = null;
    let hardTimeout = null;

    const cleanup = () => {
      if (drawTimer) clearInterval(drawTimer);
      if (hardTimeout) clearTimeout(hardTimeout);
      try {
        video.pause();
        video.removeAttribute('src');
        video.load();
      } catch {
        // ignore
      }
    };

    const fail = (reason) => {
      if (finished) return;
      finished = true;
      cleanup();
      resolve({ url: sourceUrl, optimized: false, reason });
    };

    video.onerror = () => fail('No se pudo leer el video origen (posible bloqueo CORS).');

    video.onloadedmetadata = async () => {
      try {
        const srcW = video.videoWidth || 640;
        const srcH = video.videoHeight || 360;
        const scale = Math.min(1, preset.maxHeight / Math.max(1, srcH));
        const outW = Math.max(2, Math.round((srcW * scale) / 2) * 2);
        const outH = Math.max(2, Math.round((srcH * scale) / 2) * 2);

        const canvas = document.createElement('canvas');
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) {
          fail('Canvas 2D no disponible.');
          return;
        }

        // Verify canvas isn't CORS-tainted before starting recorder
        video.currentTime = 0;
        await new Promise((r) => {
          const done = () => r();
          video.addEventListener('seeked', done, { once: true });
          setTimeout(done, 1200);
        });
        ctx.drawImage(video, 0, 0, outW, outH);
        try {
          ctx.getImageData(0, 0, 1, 1);
        } catch {
          fail('Video remoto bloqueado por CORS para recodificación en navegador.');
          return;
        }

        const stream = canvas.captureStream(preset.fps);
        const chunks = [];
        recorder = new MediaRecorder(stream, {
          mimeType,
          videoBitsPerSecond: preset.bitrate || 700000,
        });

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) chunks.push(ev.data);
        };

        recorder.onstop = async () => {
          if (finished) return;
          finished = true;
          cleanup();
          try {
            const blob = new Blob(chunks, { type: mimeType.split(';')[0] || 'video/webm' });
            if (blob.size < 2048) {
              resolve({ url: sourceUrl, optimized: false, reason: 'Archivo optimizado vacío.' });
              return;
            }
            const saved = await saveMediaBlobWithId(variantId, blob, {
              name: `${variantId}.webm`,
              mime: blob.type,
              kind: 'promo-optimized',
            });
            resolve({
              url: saved.url,
              optimized: true,
              variantId,
              bytes: blob.size,
              width: outW,
              height: outH,
              fps: preset.fps,
            });
          } catch (err) {
            resolve({ url: sourceUrl, optimized: false, reason: err?.message || 'Error guardando copia optimizada.' });
          }
        };

        const maxDurSec = Math.min(Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 15, 45);
        const frameIntervalMs = Math.max(25, Math.round(1000 / preset.fps));

        recorder.start(500);
        await video.play();

        drawTimer = setInterval(() => {
          if (video.paused || video.ended || video.currentTime >= maxDurSec) {
            if (recorder && recorder.state === 'recording') {
              recorder.stop();
            }
            return;
          }
          try {
            ctx.drawImage(video, 0, 0, outW, outH);
          } catch {
            // ignore frame skip
          }
          if (onProgress && maxDurSec > 0) {
            onProgress(Math.min(99, Math.round((video.currentTime / maxDurSec) * 100)));
          }
        }, frameIntervalMs);

        video.onended = () => {
          if (recorder && recorder.state === 'recording') {
            recorder.stop();
          }
        };

        hardTimeout = setTimeout(() => {
          if (recorder && recorder.state === 'recording') {
            recorder.stop();
          } else {
            fail('Tiempo excedido optimizando video.');
          }
        }, (maxDurSec + 10) * 1000);
      } catch (err) {
        fail(err?.message || 'No se pudo optimizar el video.');
      }
    };
  });

  inFlightTranscodeMap.set(variantId, job);
  try {
    return await job;
  } finally {
    inFlightTranscodeMap.delete(variantId);
  }
}

/**
 * Extracts 4 crisp HD JPEG keyframes from a promo video so `slides` mode
 * can show promotional visuals with ZERO hardware video decoders running
 * alongside live YouTube/HLS streams!
 */
export async function extractPromoKeyframes(cacheKey, sourceUrl, count = 4) {
  if (!sourceUrl) return [];
  const key = `kf_${simpleHash(cacheKey || sourceUrl)}`;
  if (keyframeCacheMap.has(key)) return keyframeCacheMap.get(key);

  const frames = await new Promise((resolve) => {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    if (!sourceUrl.startsWith('blob:') && !sourceUrl.startsWith('data:')) {
      video.crossOrigin = 'anonymous';
    }
    video.src = sourceUrl;

    const cleanup = () => {
      try {
        video.pause();
        video.removeAttribute('src');
        video.load();
      } catch {
        // ignore
      }
    };

    const fail = () => {
      cleanup();
      resolve([]);
    };

    const timeout = setTimeout(fail, 12000);
    video.onerror = () => {
      clearTimeout(timeout);
      fail();
    };

    video.onloadedmetadata = async () => {
      try {
        const dur = Number.isFinite(video.duration) && video.duration > 0.5 ? video.duration : 4;
        const srcW = video.videoWidth || 720;
        const srcH = video.videoHeight || 1280;
        const scale = Math.min(1, 720 / Math.max(srcW, srcH));
        const outW = Math.max(2, Math.round(srcW * scale));
        const outH = Math.max(2, Math.round(srcH * scale));
        const canvas = document.createElement('canvas');
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) {
          clearTimeout(timeout);
          fail();
          return;
        }

        const results = [];
        const points = count === 1 ? [0.2] : [0.08, 0.34, 0.62, 0.86].slice(0, count);
        for (const frac of points) {
          video.currentTime = Math.min(dur - 0.1, Math.max(0.05, dur * frac));
          await new Promise((r) => {
            const done = () => r();
            video.addEventListener('seeked', done, { once: true });
            setTimeout(done, 1500);
          });
          ctx.drawImage(video, 0, 0, outW, outH);
          try {
            const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
            if (dataUrl && dataUrl.length > 500) results.push(dataUrl);
          } catch {
            // CORS tainted
            break;
          }
        }
        clearTimeout(timeout);
        cleanup();
        resolve(results);
      } catch {
        clearTimeout(timeout);
        fail();
      }
    };
  });

  if (frames.length > 0) {
    keyframeCacheMap.set(key, frames);
  }
  return frames;
}
