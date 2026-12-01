/**
 * Permanent Local Media Downloader & Promo Quality/FPS Engine
 *
 * Ensures promotional videos/images added by URL (or imported from a theme URL)
 * are downloaded ONCE in the background (non-blocking!) and saved permanently
 * in the system (Android getFilesDir()/nexora_media/ or IndexedDB) so playback
 * NEVER interrupts live TV / YouTube streams or steals Wi-Fi bandwidth.
 */

import {
  getMediaObjectUrl,
  getStorageInfo,
  saveMediaBlobWithId,
  saveMediaFile,
} from './mediaDb';
import { normalizeGoogleDriveUrl } from './urlParsers';
import { PROMO_QUALITY_OPTIONS } from '../data/defaults';

const inFlightDownloadMap = new Map();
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

export function normalizeDirectMediaUrl(rawUrl = '') {
  let u = normalizeGoogleDriveUrl(rawUrl).trim();
  if (!u) return '';
  if (u.includes('dropbox.com')) {
    if (/[?&]dl=0\b/.test(u)) u = u.replace(/([?&])dl=0\b/, '$1dl=1');
    else if (!/[?&]dl=1\b/.test(u)) u += (u.includes('?') ? '&' : '?') + 'dl=1';
  }
  const ghBlob = u.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/i);
  if (ghBlob) {
    u = `https://raw.githubusercontent.com/${ghBlob[1]}/${ghBlob[2]}/${ghBlob[3]}`;
  }
  return u;
}

export function toCapacitorLocalUrl(filePath) {
  if (!filePath) return '';
  if (typeof window !== 'undefined' && window.Capacitor?.convertFileSrc) {
    return window.Capacitor.convertFileSrc(filePath);
  }
  const origin =
    typeof window !== 'undefined' && window.location?.origin?.startsWith('http')
      ? window.location.origin
      : 'http://localhost';
  return `${origin}/_capacitor_file_${filePath}`;
}

export function hasNativeMediaDownloader() {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.NexoraNative) &&
    typeof window.NexoraNative.startMediaDownload === 'function' &&
    typeof window.NexoraNative.getMediaDownloadStatus === 'function'
  );
}

export function hasNativeUsbMediaBridge() {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.NexoraNative) &&
    typeof window.NexoraNative.listUsbMedia === 'function' &&
    typeof window.NexoraNative.importUsbFileToSystem === 'function'
  );
}

/**
 * Scans connected USB drives + internal storage for a specific subfolder
 * (e.g. "NexoraTV/capa-frontal", "NexoraTV/galeria", "NexoraTV/promos", "NexoraTV/logo").
 */
export function scanUsbMediaFolder(subfolder = 'NexoraTV/capa-frontal', filter = 'image') {
  if (!hasNativeUsbMediaBridge()) {
    return { ok: false, files: [], scannedRoots: [], subfolder };
  }
  try {
    const raw = window.NexoraNative.listUsbMedia(subfolder || '', filter || 'all');
    const parsed = JSON.parse(raw || '{}');
    const files = Array.isArray(parsed.files) ? parsed.files : [];
    // Sort exact-folder matches & USB sources first
    files.sort((a, b) => {
      if (Boolean(a.matchedExact) !== Boolean(b.matchedExact)) return a.matchedExact ? -1 : 1;
      const aUsb = String(a.source || '').startsWith('USB');
      const bUsb = String(b.source || '').startsWith('USB');
      if (aUsb !== bUsb) return aUsb ? -1 : 1;
      return String(a.name || '').localeCompare(String(b.name || ''));
    });
    return {
      ok: Boolean(parsed.ok),
      files,
      scannedRoots: Array.isArray(parsed.scannedRoots) ? parsed.scannedRoots : [],
      subfolder: parsed.subfolder || subfolder,
    };
  } catch (err) {
    return { ok: false, files: [], scannedRoots: [], error: err?.message || 'Error leyendo USB' };
  }
}

/**
 * Copies a selected USB/internal file permanently into the Android TV app's internal storage
 * preserving exact PNG/WebP/SVG transparency so you can safely unplug the USB drive afterward!
 */
export function importUsbMediaToSystem(sourcePath) {
  if (!hasNativeUsbMediaBridge()) {
    return { ok: false, error: 'Lector USB nativo solo disponible en el APK de Android TV.' };
  }
  try {
    const raw = window.NexoraNative.importUsbFileToSystem(sourcePath);
    const parsed = JSON.parse(raw || '{}');
    if (parsed?.ok && parsed.path) {
      return {
        ...parsed,
        localNativePath: parsed.path,
        localUrl: toCapacitorLocalUrl(parsed.path),
      };
    }
    return { ok: false, error: parsed?.error || 'No se pudo copiar el archivo desde la USB.' };
  } catch (err) {
    return { ok: false, error: err?.message || 'Error importando archivo desde USB.' };
  }
}

export function readNativeMediaDataUrl(localNativePath) {
  if (
    !localNativePath ||
    typeof window === 'undefined' ||
    !window.NexoraNative ||
    typeof window.NexoraNative.readLocalMediaDataUrl !== 'function'
  ) {
    return null;
  }
  try {
    const parsed = JSON.parse(window.NexoraNative.readLocalMediaDataUrl(localNativePath));
    return parsed?.ok && parsed.dataUrl ? parsed : null;
  } catch {
    return null;
  }
}

export function isPromoSavedLocally(promo) {
  if (!promo || promo.kind === 'card') return true;
  if (promo.mediaId) return true;
  if (promo.url && (promo.url.startsWith('data:') || promo.url.startsWith('blob:'))) {
    return true;
  }
  if (promo.localNativePath) {
    if (
      typeof window !== 'undefined' &&
      window.NexoraNative &&
      typeof window.NexoraNative.localMediaExists === 'function'
    ) {
      try {
        return Boolean(window.NexoraNative.localMediaExists(promo.localNativePath));
      } catch {
        return true;
      }
    }
    return true;
  }
  return false;
}

export function deleteNativeMediaIfAny(localNativePath) {
  if (!localNativePath) return false;
  if (
    typeof window !== 'undefined' &&
    window.NexoraNative &&
    typeof window.NexoraNative.deleteLocalMedia === 'function'
  ) {
    try {
      return Boolean(window.NexoraNative.deleteLocalMedia(localNativePath));
    } catch {
      return false;
    }
  }
  return false;
}

export async function getCombinedStorageInfo() {
  const idb = await getStorageInfo().catch(() => ({
    fileCount: 0,
    usedByMedia: 0,
    usage: null,
    quota: null,
  }));
  let nativeFiles = 0;
  let nativeBytes = 0;
  if (
    typeof window !== 'undefined' &&
    window.NexoraNative &&
    typeof window.NexoraNative.getNativeMediaStorageInfo === 'function'
  ) {
    try {
      const parsed = JSON.parse(window.NexoraNative.getNativeMediaStorageInfo());
      nativeFiles = Number(parsed?.fileCount) || 0;
      nativeBytes = Number(parsed?.usedBytes) || 0;
    } catch {
      // ignore
    }
  }
  return {
    fileCount: (idb.fileCount || 0) + nativeFiles,
    usedByMedia: (idb.usedByMedia || 0) + nativeBytes,
    idbFileCount: idb.fileCount || 0,
    nativeFileCount: nativeFiles,
    usage: idb.usage,
    quota: idb.quota,
  };
}

/**
 * Resolves the best already-local playable URL for a promo (0 Wi-Fi!).
 * Returns `{ url, isLocal }` without triggering any blocking network calls.
 */
export async function resolveLocalPromoSource(promo) {
  if (!promo || promo.kind === 'card') return { url: '', isLocal: true };

  // 1. Permanent Android TV internal storage file
  if (promo.localNativePath) {
    let exists = true;
    if (
      typeof window !== 'undefined' &&
      window.NexoraNative &&
      typeof window.NexoraNative.localMediaExists === 'function'
    ) {
      try {
        exists = Boolean(window.NexoraNative.localMediaExists(promo.localNativePath));
      } catch {
        exists = true;
      }
    }
    if (exists) {
      return { url: toCapacitorLocalUrl(promo.localNativePath), isLocal: true };
    }
  }

  // 2. Permanent IndexedDB Blob
  if (promo.mediaId) {
    const objUrl = await getMediaObjectUrl(promo.mediaId);
    if (objUrl) {
      return { url: objUrl, isLocal: true };
    }
  }

  // 3. Inline data: or blob: URL -> already local
  if (promo.url && (promo.url.startsWith('data:') || promo.url.startsWith('blob:'))) {
    return { url: promo.url, isLocal: true };
  }

  // 4. Not saved locally yet -> return normalized remote URL
  return {
    url: normalizeDirectMediaUrl(promo.url || ''),
    isLocal: false,
  };
}

/**
 * Downloads a remote media URL asynchronously (NEVER freezes WebView / streams!)
 * and saves it permanently into the device's system storage:
 * - Android TV APK: permanent `getFilesDir()/nexora_media/` (CORS-free, up to 250 MB)
 * - Desktop Browser: permanent IndexedDB `media_blobs`
 */
export async function downloadMediaToSystem(
  rawUrl,
  { title = 'promo', kind = 'promo', onProgress } = {}
) {
  const url = normalizeDirectMediaUrl(rawUrl);
  if (!url || (!url.startsWith('http://') && !url.startsWith('https://'))) {
    return { ok: false, error: 'URL inválida. Debe iniciar con http:// o https://.' };
  }

  const dedupeKey = `${kind}_${url}`;
  if (inFlightDownloadMap.has(dedupeKey)) {
    return inFlightDownloadMap.get(dedupeKey);
  }

  const task = (async () => {
    // PATH A: Native Android TV background thread downloader (CORS-free, non-blocking!)
    if (hasNativeMediaDownloader()) {
      const jobId = `dl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      try {
        const startRes = JSON.parse(window.NexoraNative.startMediaDownload(jobId, url));
        if (!startRes?.ok) {
          return { ok: false, error: startRes?.error || 'No se pudo iniciar la descarga.' };
        }
        if (startRes.status === 'done' && startRes.path) {
          onProgress?.({ pct: 100, downloadedBytes: startRes.size || 0, totalBytes: startRes.size || 0 });
          return {
            ok: true,
            storage: 'native',
            localNativePath: startRes.path,
            localUrl: toCapacitorLocalUrl(startRes.path),
            size: startRes.size || 0,
            cached: Boolean(startRes.cached),
          };
        }

        // Poll status every 250ms asynchronously without blocking JS or streams
        const startedAt = Date.now();
        while (Date.now() - startedAt < 5 * 60 * 1000) {
          await new Promise((r) => setTimeout(r, 250));
          const st = JSON.parse(window.NexoraNative.getMediaDownloadStatus(jobId));
          if (st.status === 'downloading') {
            onProgress?.({
              pct: Number(st.progress) || 0,
              downloadedBytes: Number(st.downloadedBytes) || 0,
              totalBytes: Number(st.totalBytes) || 0,
            });
            continue;
          }
          if (st.status === 'done' && st.path) {
            onProgress?.({
              pct: 100,
              downloadedBytes: Number(st.downloadedBytes) || 0,
              totalBytes: Number(st.totalBytes) || 0,
            });
            return {
              ok: true,
              storage: 'native',
              localNativePath: st.path,
              localUrl: toCapacitorLocalUrl(st.path),
              size: Number(st.downloadedBytes) || 0,
              cached: false,
            };
          }
          return {
            ok: false,
            error: st.error || 'Error descargando el archivo al almacenamiento del TV Box.',
          };
        }
        return { ok: false, error: 'La descarga tardó demasiado y se canceló.' };
      } catch (err) {
        return { ok: false, error: err?.message || 'Error en el descargador nativo.' };
      }
    }

    // PATH B: Browser fetch with ReadableStream progress -> permanent IndexedDB storage
    try {
      const resp = await fetch(url, { mode: 'cors' });
      if (!resp.ok) {
        return { ok: false, error: `El servidor respondió HTTP ${resp.status}.` };
      }
      const contentType = resp.headers.get('content-type') || '';
      if (contentType.toLowerCase().includes('text/html')) {
        return {
          ok: false,
          error:
            'El enlace devolvió una página web HTML en vez de un archivo directo (.mp4/.webm/.jpg/.png).',
        };
      }

      const totalBytes = Number(resp.headers.get('content-length') || 0);
      let blob;

      if (resp.body && typeof resp.body.getReader === 'function') {
        const reader = resp.body.getReader();
        const chunks = [];
        let downloadedBytes = 0;
        let lastEmit = 0;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(value);
            downloadedBytes += value.byteLength;
            const now = Date.now();
            if (now - lastEmit > 180) {
              lastEmit = now;
              const pct = totalBytes > 0 ? Math.min(99, Math.round((downloadedBytes / totalBytes) * 100)) : 0;
              onProgress?.({ pct, downloadedBytes, totalBytes });
            }
          }
        }
        blob = new Blob(chunks, {
          type: contentType || (kind === 'image' ? 'image/jpeg' : 'video/mp4'),
        });
      } else {
        blob = await resp.blob();
      }

      if (!blob || blob.size < 512) {
        return { ok: false, error: 'El archivo descargado está vacío o dañado.' };
      }

      const ext = blob.type.includes('webm')
        ? 'webm'
        : blob.type.includes('png')
          ? 'png'
          : blob.type.includes('webp')
            ? 'webp'
            : blob.type.includes('jpeg') || blob.type.includes('jpg')
              ? 'jpg'
              : 'mp4';

      const safeTitle = (title || 'promo').replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 40) || 'promo';
      const file = new File([blob], `${safeTitle}.${ext}`, {
        type: blob.type || 'video/mp4',
      });
      const saved = await saveMediaFile(file, kind);
      onProgress?.({ pct: 100, downloadedBytes: saved.size, totalBytes: saved.size });

      return {
        ok: true,
        storage: 'indexeddb',
        mediaId: saved.id,
        localUrl: saved.url,
        size: saved.size,
        cached: false,
      };
    } catch {
      return {
        ok: false,
        corsBlocked: true,
        error:
          'Este servidor bloquea descargas desde navegador de PC (CORS). En tu APK de Android TV se descargará automáticamente sin bloqueos.',
      };
    }
  })();

  inFlightDownloadMap.set(dedupeKey, task);
  try {
    return await task;
  } finally {
    inFlightDownloadMap.delete(dedupeKey);
  }
}

/**
 * Legacy helper alias (now uses non-blocking downloadMediaToSystem!)
 */
export async function resolveCachedPromoUrl(rawUrl) {
  if (!rawUrl) return '';
  if (rawUrl.startsWith('blob:') || rawUrl.startsWith('data:')) return rawUrl;
  const res = await downloadMediaToSystem(rawUrl, { kind: 'promo' });
  return res.ok && res.localUrl ? res.localUrl : normalizeDirectMediaUrl(rawUrl);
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
            resolve({
              url: sourceUrl,
              optimized: false,
              reason: err?.message || 'Error guardando copia optimizada.',
            });
          }
        };

        const maxDurSec = Math.min(
          Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 15,
          45
        );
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
