/**
 * Portable Nexora Theme Pack (.nexora.json) Exporter & Importer
 *
 * Supports:
 * 1. Exporting full theme + IndexedDB binary media into one .nexora.json file.
 * 2. Importing from a direct URL (GitHub Raw/Release, Gist, Google Drive, Dropbox,
 *    short links like bit.ly/tinyurl, or local HTTP) — uses native Android bridge
 *    (window.NexoraNative.fetchText) inside the APK so there are ZERO CORS blocks!
 * 3. Scanning Download/ and USB drives directly inside the Android TV APK without
 *    relying on Android TV 9's missing DocumentsUI file picker.
 * 4. Standard browser file picker on PC/mobile.
 */

import { DEFAULT_CONFIG } from '../data/defaults';
import { getMediaRecord, saveMediaFile } from './mediaDb';
import { downloadMediaToSystem, readNativeMediaDataUrl } from './promoOptimizer';

export const THEME_FORMAT = 'nexora-theme-pack';

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error || new Error('No se pudo leer el archivo multimedia'));
    reader.readAsDataURL(blob);
  });
}

async function dataUrlToFile(dataUrl, name, mime) {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  const safeMime = mime || blob.type || 'application/octet-stream';
  try {
    return new File([blob], name || `media_${Date.now()}`, { type: safeMime });
  } catch {
    blob.name = name || `media_${Date.now()}`;
    return blob;
  }
}

export function normalizeThemeDownloadUrl(rawUrl = '') {
  let url = rawUrl.trim();
  if (!url) return '';
  if (!/^https?:\/\//i.test(url)) {
    url = `https://${url}`;
  }

  // GitHub web blob URL -> raw content URL
  const ghBlob = url.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/i);
  if (ghBlob) {
    return `https://raw.githubusercontent.com/${ghBlob[1]}/${ghBlob[2]}/${ghBlob[3]}`;
  }

  // Google Drive share link -> direct download URL
  const driveFile = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (driveFile && driveFile[1]) {
    return `https://drive.google.com/uc?export=download&confirm=t&id=${driveFile[1]}`;
  }
  const driveId = url.includes('drive.google.com') && url.match(/[?&]id=([a-zA-Z0-9_-]+)/i);
  if (driveId && driveId[1]) {
    return `https://drive.google.com/uc?export=download&confirm=t&id=${driveId[1]}`;
  }

  // Dropbox share link -> direct download
  if (url.includes('dropbox.com')) {
    if (url.includes('dl=0')) {
      return url.replace('dl=0', 'dl=1');
    }
    if (!url.includes('dl=1')) {
      return `${url}${url.includes('?') ? '&' : '?'}dl=1`;
    }
  }

  return url;
}

export function hasNativeTvBridge() {
  return typeof window !== 'undefined' && Boolean(window.NexoraNative);
}

export function hasNativeDownloadsExporter() {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.NexoraNative) &&
    typeof window.NexoraNative.beginDownloadFile === 'function' &&
    typeof window.NexoraNative.appendDownloadFileChunk === 'function' &&
    typeof window.NexoraNative.finishDownloadFile === 'function'
  );
}

/**
 * Saves a text/JSON export directly into the Android device's public Downloads folder
 * (`Download/<filename>`) via chunked native streaming when running inside the APK,
 * or triggers a standard browser download on desktop/web.
 */
export async function saveTextFileToDeviceDownloads(
  filename,
  text,
  { mimeType = 'application/json', onProgress } = {}
) {
  const safeName = filename || `tema-nexora-${new Date().toISOString().slice(0, 10)}.nexora.json`;
  const payload = String(text || '');

  if (hasNativeDownloadsExporter()) {
    let handle = '';
    try {
      const start = JSON.parse(window.NexoraNative.beginDownloadFile(safeName) || '{}');
      if (!start?.ok || !start.handle) {
        throw new Error(start?.error || 'No se pudo iniciar el guardado en Descargas.');
      }
      handle = start.handle;

      const chunkSize = 512 * 1024;
      const totalLen = payload.length;
      let offset = 0;
      let chunks = 0;

      while (offset < totalLen) {
        const slice = payload.slice(offset, offset + chunkSize);
        const stepRes = JSON.parse(
          window.NexoraNative.appendDownloadFileChunk(handle, slice) || '{}'
        );
        if (!stepRes?.ok) {
          throw new Error(stepRes?.error || 'Error escribiendo el archivo en Descargas.');
        }
        offset += slice.length;
        chunks += 1;
        const pct = totalLen > 0 ? Math.min(99, Math.round((offset / totalLen) * 100)) : 100;
        onProgress?.(`Guardando en carpeta Descargas (${pct}%)...`);
        if (chunks % 4 === 0) {
          await new Promise((r) => setTimeout(r, 0));
        }
      }

      onProgress?.('Finalizando archivo en Descargas...');
      const finish = JSON.parse(window.NexoraNative.finishDownloadFile(handle, mimeType) || '{}');
      handle = '';
      if (!finish?.ok) {
        throw new Error(finish?.error || 'No se pudo guardar el archivo en la carpeta Descargas.');
      }
      return {
        ok: true,
        savedToNativeDownloads: true,
        filename: finish.filename || safeName,
        savedPath: finish.savedPath || `Download/${finish.filename || safeName}`,
        bytes: Number(finish.bytes) || payload.length,
        method: finish.method || 'PublicDownloads',
        fallback: Boolean(finish.fallback),
      };
    } catch (err) {
      if (handle && typeof window.NexoraNative.abortDownloadFile === 'function') {
        try {
          window.NexoraNative.abortDownloadFile(handle);
        } catch {
          // ignore
        }
      }
      throw err;
    }
  }

  // Standard Desktop / Mobile Web Browser download
  const fileBlob = new Blob([payload], { type: mimeType });
  const url = URL.createObjectURL(fileBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = safeName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);

  return {
    ok: true,
    savedToNativeDownloads: false,
    filename: safeName,
    savedPath: `Descargas (${safeName})`,
    bytes: fileBlob.size,
    method: 'BrowserDownload',
    fallback: false,
  };
}

export async function exportLightConfigJson(config, onProgress) {
  const filename = `nexora-tv-config-${new Date().toISOString().slice(0, 10)}.json`;
  const jsonText = JSON.stringify(config, null, 2);
  const saved = await saveTextFileToDeviceDownloads(filename, jsonText, {
    mimeType: 'application/json',
    onProgress,
  });
  return {
    ...saved,
    packageBytes: saved.bytes,
  };
}

export function listNativeDeviceThemes() {
  if (!hasNativeTvBridge() || typeof window.NexoraNative.listLocalThemes !== 'function') {
    return [];
  }
  try {
    const raw = window.NexoraNative.listLocalThemes();
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function collectReferencedMediaIds(config) {
  const ids = new Set();
  if (!config || typeof config !== 'object') return [];

  if (config.logoMediaId) ids.add(config.logoMediaId);
  if (config.customWallpaperMediaId) ids.add(config.customWallpaperMediaId);

  for (const ch of config.channels || []) {
    if (ch?.mediaId) ids.add(ch.mediaId);
  }
  for (const p of config.promos || []) {
    if (p?.mediaId) ids.add(p.mediaId);
  }
  for (const g of config.galleryItems || []) {
    if (g?.mediaId) ids.add(g.mediaId);
  }
  for (const s of config.sideOverlayItems || []) {
    if (s?.mediaId) ids.add(s.mediaId);
  }

  return Array.from(ids);
}

export function countPortableThemeMedia(config) {
  const seen = new Set(collectReferencedMediaIds(config));
  if (config?.logoLocalNativePath) seen.add(config.logoLocalNativePath);
  for (const p of config?.promos || []) {
    if (p?.localNativePath) seen.add(p.localNativePath);
  }
  for (const g of config?.galleryItems || []) {
    if (g?.localNativePath) seen.add(g.localNativePath);
  }
  for (const s of config?.sideOverlayItems || []) {
    if (s?.localNativePath) seen.add(s.localNativePath);
  }
  return seen.size;
}

/**
 * Exports the entire active theme + all IndexedDB binary media into one .nexora.json package.
 */
export async function exportThemePackage(config, onProgress) {
  const mediaIds = collectReferencedMediaIds(config);
  const mediaMap = {};
  let bundledCount = 0;
  let totalBytes = 0;

  for (let i = 0; i < mediaIds.length; i += 1) {
    const id = mediaIds[i];
    onProgress?.(`Empaquetando archivo ${i + 1} de ${mediaIds.length}...`);
    const rec = await getMediaRecord(id).catch(() => null);
    if (!rec || !rec.blob) continue;

    const dataUrl = await blobToDataUrl(rec.blob);
    mediaMap[id] = {
      name: rec.name || `${id}`,
      mime: rec.mime || rec.blob.type || 'application/octet-stream',
      kind: rec.kind || 'media',
      size: rec.size || rec.blob.size || 0,
      dataUrl,
    };
    bundledCount += 1;
    totalBytes += mediaMap[id].size;
  }

  onProgress?.('Generando archivo de tema portátil...');

  const safeSlug =
    (config.businessName || 'nexora-tema')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'nexora-tema';

  const portableConfig = structuredClone(config);

  // Helper: if an item was imported from USB into Android native storage (`localNativePath`)
  // and has no external `url`, bundle its binary bytes ONCE into `mediaMap` (deduplicated across duplicated strips!)
  const nativePathToSyntheticId = new Map();
  const bundleNativeItemIfNeeded = (item, kindLabel) => {
    if (!item || item.mediaId || !item.localNativePath || item.url) return item;
    if (nativePathToSyntheticId.has(item.localNativePath)) {
      return { ...item, mediaId: nativePathToSyntheticId.get(item.localNativePath) };
    }
    const nativeData = readNativeMediaDataUrl(item.localNativePath);
    if (!nativeData?.dataUrl) return item;
    const syntheticId = `usb_${kindLabel}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    mediaMap[syntheticId] = {
      name: nativeData.name || `${syntheticId}.png`,
      mime: nativeData.mime || 'image/png',
      kind: kindLabel,
      size: nativeData.size || 0,
      dataUrl: nativeData.dataUrl,
    };
    nativePathToSyntheticId.set(item.localNativePath, syntheticId);
    bundledCount += 1;
    totalBytes += mediaMap[syntheticId].size;
    return { ...item, mediaId: syntheticId };
  };

  if (portableConfig.logoLocalNativePath && !portableConfig.logoMediaId && !portableConfig.logoUrl) {
    const logoNative = readNativeMediaDataUrl(portableConfig.logoLocalNativePath);
    if (logoNative?.dataUrl) {
      const id = `usb_logo_${Date.now()}`;
      mediaMap[id] = {
        name: logoNative.name || 'logo.png',
        mime: logoNative.mime || 'image/png',
        kind: 'logo',
        size: logoNative.size || 0,
        dataUrl: logoNative.dataUrl,
      };
      portableConfig.logoMediaId = id;
      bundledCount += 1;
      totalBytes += mediaMap[id].size;
    }
  }

  delete portableConfig.logoLocalNativePath;
  delete portableConfig.customWallpaperLocalNativePath;
  if (Array.isArray(portableConfig.promos)) {
    portableConfig.promos = portableConfig.promos.map((p) => {
      const bundled = bundleNativeItemIfNeeded(p, 'promo');
      const { localNativePath, ...rest } = bundled;
      return rest;
    });
  }
  if (Array.isArray(portableConfig.galleryItems)) {
    portableConfig.galleryItems = portableConfig.galleryItems.map((g) => {
      const bundled = bundleNativeItemIfNeeded(g, 'gallery');
      const { localNativePath, ...rest } = bundled;
      return rest;
    });
  }
  if (Array.isArray(portableConfig.sideOverlayItems)) {
    portableConfig.sideOverlayItems = portableConfig.sideOverlayItems.map((s) => {
      const bundled = bundleNativeItemIfNeeded(s, 'side-overlay');
      const { localNativePath, ...rest } = bundled;
      return rest;
    });
  }

  const bundle = {
    format: THEME_FORMAT,
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    themeName: config.businessName || 'Mi Tema Nexora',
    mediaCount: bundledCount,
    totalMediaBytes: totalBytes,
    config: portableConfig,
    media: mediaMap,
  };

  const jsonText = JSON.stringify(bundle);
  const filename = `tema-${safeSlug}-${new Date().toISOString().slice(0, 10)}.nexora.json`;

  const saved = await saveTextFileToDeviceDownloads(filename, jsonText, {
    mimeType: 'application/json',
    onProgress,
  });

  return {
    filename: saved.filename,
    savedPath: saved.savedPath,
    savedToNativeDownloads: saved.savedToNativeDownloads,
    method: saved.method,
    fallback: saved.fallback,
    bundledCount,
    totalBytes,
    packageBytes: saved.bytes,
  };
}

/**
 * Core parser: restores a .nexora.json string (or legacy plain JSON config) into IndexedDB + config.
 */
export async function importThemeFromText(text, onProgress) {
  onProgress?.('Analizando paquete de tema...');
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error(
      'El archivo descargado no es un JSON válido (si usaste Google Drive o Dropbox, asegúrate de que el archivo sea público "Cualquier persona con el enlace").'
    );
  }

  const isFullBundle = parsed && parsed.format === THEME_FORMAT && parsed.config;
  const rawConfig = isFullBundle ? parsed.config : parsed;
  if (!rawConfig || typeof rawConfig !== 'object') {
    throw new Error('El archivo no contiene una configuración válida de Nexora Studio TV.');
  }

  const mediaEntries = isFullBundle && parsed.media ? Object.entries(parsed.media) : [];
  const idRemap = new Map();
  let restoredMediaCount = 0;

  for (let i = 0; i < mediaEntries.length; i += 1) {
    const [oldId, entry] = mediaEntries[i];
    if (!entry?.dataUrl) continue;
    onProgress?.(
      `Restaurando multimedia ${i + 1} de ${mediaEntries.length} (${entry.name || 'archivo'})...`
    );
    const restoredFile = await dataUrlToFile(entry.dataUrl, entry.name, entry.mime);
    const saved = await saveMediaFile(restoredFile, entry.kind || 'media');
    idRemap.set(oldId, saved.id);
    restoredMediaCount += 1;
  }

  const remapId = (id) => (id && idRemap.has(id) ? idRemap.get(id) : id || '');

  const nextConfig = {
    ...structuredClone(DEFAULT_CONFIG),
    ...rawConfig,
    version: DEFAULT_CONFIG.version,
    logoMediaId: remapId(rawConfig.logoMediaId),
    logoLocalNativePath: undefined,
    customWallpaperMediaId: remapId(rawConfig.customWallpaperMediaId),
    customWallpaperLocalNativePath: undefined,
    channels: Array.isArray(rawConfig.channels)
      ? rawConfig.channels.map((ch) => ({
          ...ch,
          mediaId: ch.mediaId ? remapId(ch.mediaId) : undefined,
        }))
      : structuredClone(DEFAULT_CONFIG.channels),
    promos: Array.isArray(rawConfig.promos)
      ? rawConfig.promos.map((p) => ({
          ...p,
          mediaId: p.mediaId ? remapId(p.mediaId) : undefined,
          localNativePath: undefined,
        }))
      : structuredClone(DEFAULT_CONFIG.promos),
    galleryItems: Array.isArray(rawConfig.galleryItems)
      ? rawConfig.galleryItems.map((g) => ({
          ...g,
          mediaId: g.mediaId ? remapId(g.mediaId) : undefined,
          localNativePath: undefined,
        }))
      : structuredClone(DEFAULT_CONFIG.galleryItems),
    sideOverlayItems: Array.isArray(rawConfig.sideOverlayItems)
      ? rawConfig.sideOverlayItems.map((s) => ({
          ...s,
          mediaId: s.mediaId ? remapId(s.mediaId) : undefined,
          localNativePath: undefined,
        }))
      : structuredClone(DEFAULT_CONFIG.sideOverlayItems),
  };

  // Pre-download ALL remote theme media permanently into system storage BEFORE playback starts
  // (promos, gallery widget images, business logo, and custom wallpaper) -> ZERO Wi-Fi interruptions!
  const isRemoteHttp = (u) => typeof u === 'string' && /^https?:\/\//i.test(u.trim());

  const remotePromos = nextConfig.promos.filter(
    (p) => (p.kind === 'video' || p.kind === 'image') && isRemoteHttp(p.url) && !p.mediaId
  );
  const downloadedPromoByUrl = new Map();
  for (let i = 0; i < remotePromos.length; i += 1) {
    const promo = remotePromos[i];
    const normUrl = promo.url.trim();
    if (downloadedPromoByUrl.has(normUrl)) {
      const cached = downloadedPromoByUrl.get(normUrl);
      promo.mediaId = cached.mediaId || promo.mediaId || '';
      promo.localNativePath = cached.localNativePath || '';
      promo.localSizeBytes = cached.size || 0;
      continue;
    }
    onProgress?.(
      `Guardando promo ${i + 1} de ${remotePromos.length} en el sistema (${promo.title || 'video'})...`
    );
    const dl = await downloadMediaToSystem(promo.url, {
      title: promo.title || `promo_${i + 1}`,
      kind: promo.kind === 'image' ? 'promo-img' : 'promo',
      onProgress: ({ pct }) => {
        if (pct > 0) {
          onProgress?.(
            `Guardando promo ${i + 1} de ${remotePromos.length} en el sistema (${pct}%)...`
          );
        }
      },
    }).catch(() => ({ ok: false }));
    if (dl?.ok) {
      downloadedPromoByUrl.set(normUrl, dl);
      promo.mediaId = dl.mediaId || promo.mediaId || '';
      promo.localNativePath = dl.localNativePath || '';
      promo.localSizeBytes = dl.size || 0;
      restoredMediaCount += 1;
    }
  }

  const remoteGallery = nextConfig.galleryItems.filter(
    (g) => g && isRemoteHttp(g.url) && !g.mediaId
  );
  for (let i = 0; i < remoteGallery.length; i += 1) {
    const gItem = remoteGallery[i];
    onProgress?.(
      `Guardando imagen de galería ${i + 1} de ${remoteGallery.length} en el sistema...`
    );
    const dl = await downloadMediaToSystem(gItem.url, {
      title: gItem.title || `galeria_${i + 1}`,
      kind: 'gallery',
    }).catch(() => ({ ok: false }));
    if (dl?.ok) {
      gItem.mediaId = dl.mediaId || gItem.mediaId || '';
      gItem.localNativePath = dl.localNativePath || '';
      gItem.localSizeBytes = dl.size || 0;
      restoredMediaCount += 1;
    }
  }

  const remoteSideOverlay = (nextConfig.sideOverlayItems || []).filter(
    (s) => s && isRemoteHttp(s.url) && !s.mediaId
  );
  for (let i = 0; i < remoteSideOverlay.length; i += 1) {
    const sItem = remoteSideOverlay[i];
    onProgress?.(
      `Guardando diseño frontal ${i + 1} de ${remoteSideOverlay.length} en el sistema...`
    );
    const dl = await downloadMediaToSystem(sItem.url, {
      title: sItem.title || `capa_frontal_${i + 1}`,
      kind: 'side-overlay',
    }).catch(() => ({ ok: false }));
    if (dl?.ok) {
      sItem.mediaId = dl.mediaId || sItem.mediaId || '';
      sItem.localNativePath = dl.localNativePath || '';
      sItem.localSizeBytes = dl.size || 0;
      restoredMediaCount += 1;
    }
  }

  if (isRemoteHttp(nextConfig.logoUrl) && !nextConfig.logoMediaId) {
    onProgress?.('Guardando logo del negocio en el sistema...');
    const dl = await downloadMediaToSystem(nextConfig.logoUrl, {
      title: 'logo_negocio',
      kind: 'logo',
    }).catch(() => ({ ok: false }));
    if (dl?.ok) {
      nextConfig.logoMediaId = dl.mediaId || '';
      nextConfig.logoLocalNativePath = dl.localNativePath || '';
      restoredMediaCount += 1;
    }
  }

  if (isRemoteHttp(nextConfig.customWallpaperUrl) && !nextConfig.customWallpaperMediaId) {
    onProgress?.('Guardando fondo de pantalla en el sistema...');
    const dl = await downloadMediaToSystem(nextConfig.customWallpaperUrl, {
      title: 'fondo_pantalla',
      kind: 'wallpaper',
    }).catch(() => ({ ok: false }));
    if (dl?.ok) {
      nextConfig.customWallpaperMediaId = dl.mediaId || '';
      nextConfig.customWallpaperLocalNativePath = dl.localNativePath || '';
      restoredMediaCount += 1;
    }
  }

  return {
    config: nextConfig,
    restoredMediaCount,
    themeName: parsed.themeName || nextConfig.businessName || 'Tema Nexora',
    isFullBundle,
  };
}

/**
 * Imports a .nexora.json theme package from a standard browser File object.
 */
export async function importThemePackage(file, onProgress) {
  onProgress?.('Leyendo archivo de tema...');
  const text = await file.text();
  return importThemeFromText(text, onProgress);
}

/**
 * Imports a .nexora.json theme package directly from ANY URL
 * (GitHub Raw/Release, Gist, Google Drive, Dropbox, short links, or local HTTP).
 * Uses native Android bridge when running inside the Android TV APK to bypass CORS.
 */
export async function importThemeFromUrl(rawUrl, onProgress) {
  const url = normalizeThemeDownloadUrl(rawUrl);
  if (!url) {
    throw new Error('Ingresa una URL válida de tu archivo .nexora.json.');
  }

  onProgress?.('Descargando tema desde URL...');
  let text = '';

  if (hasNativeTvBridge() && typeof window.NexoraNative.fetchText === 'function') {
    const rawRes = window.NexoraNative.fetchText(url);
    const parsedRes = JSON.parse(rawRes || '{}');
    if (!parsedRes.ok) {
      throw new Error(parsedRes.error || 'No se pudo descargar el archivo desde esa URL.');
    }
    text = parsedRes.body || '';
  } else {
    let res;
    try {
      res = await fetch(url, { cache: 'no-store' });
    } catch {
      throw new Error(
        'No se pudo descargar desde el navegador (bloqueo CORS o sin conexión). Usa un enlace GitHub Raw / Gist o impórtalo dentro del APK Android TV.'
      );
    }
    if (!res.ok) {
      throw new Error(`El servidor respondió HTTP ${res.status}. Verifica que el enlace sea público.`);
    }
    text = await res.text();
  }

  return importThemeFromText(text, onProgress);
}

/**
 * Imports a .nexora.json theme directly from a local Android TV file path (Download/ or USB).
 */
export async function importThemeFromNativePath(filePath, onProgress) {
  if (!hasNativeTvBridge() || typeof window.NexoraNative.readLocalFile !== 'function') {
    throw new Error('Lectura directa de carpetas solo disponible dentro del APK de Android TV.');
  }
  onProgress?.('Leyendo archivo desde Descargas / USB...');
  const rawRes = window.NexoraNative.readLocalFile(filePath);
  const parsedRes = JSON.parse(rawRes || '{}');
  if (!parsedRes.ok) {
    throw new Error(parsedRes.error || 'No se pudo leer el archivo local.');
  }
  return importThemeFromText(parsedRes.body || '', onProgress);
}
