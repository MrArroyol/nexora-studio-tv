/**
 * Portable Nexora Theme Pack (.nexora.json) Exporter & Importer
 *
 * Bundles ALL settings (layout, logo size/opacity, 6-style clock widget,
 * ticker fonts/bold/clock, transparent gallery settings, channels, promos)
 * PLUS every referenced binary file stored in IndexedDB (transparent logo PNG,
 * custom wallpaper, gallery PNGs, local promo flyers & MP4 videos) into ONE
 * single portable file that can be imported on any new screen / Xiaomi Mi Box 3.
 */

import { DEFAULT_CONFIG } from '../data/defaults';
import { getMediaRecord, saveMediaFile } from './mediaDb';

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
    // Fallback for older WebViews without File constructor
    blob.name = name || `media_${Date.now()}`;
    return blob;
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

  return Array.from(ids);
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

  const safeSlug = (config.businessName || 'nexora-tema')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'nexora-tema';

  const bundle = {
    format: THEME_FORMAT,
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    themeName: config.businessName || 'Mi Tema Nexora',
    mediaCount: bundledCount,
    totalMediaBytes: totalBytes,
    config: structuredClone(config),
    media: mediaMap,
  };

  const jsonText = JSON.stringify(bundle);
  const fileBlob = new Blob([jsonText], { type: 'application/json' });
  const filename = `tema-${safeSlug}-${new Date().toISOString().slice(0, 10)}.nexora.json`;

  const url = URL.createObjectURL(fileBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);

  return {
    filename,
    bundledCount,
    totalBytes,
    packageBytes: fileBlob.size,
  };
}

/**
 * Imports a .nexora.json theme package (or legacy plain JSON config),
 * restoring every embedded binary file into IndexedDB and remapping all mediaIds.
 */
export async function importThemePackage(file, onProgress) {
  onProgress?.('Leyendo archivo de tema...');
  const text = await file.text();
  const parsed = JSON.parse(text);

  // Support both full .nexora.json bundles AND legacy plain config JSON files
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
    onProgress?.(`Restaurando multimedia ${i + 1} de ${mediaEntries.length} (${entry.name || 'archivo'})...`);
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
    customWallpaperMediaId: remapId(rawConfig.customWallpaperMediaId),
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
        }))
      : structuredClone(DEFAULT_CONFIG.promos),
    galleryItems: Array.isArray(rawConfig.galleryItems)
      ? rawConfig.galleryItems.map((g) => ({
          ...g,
          mediaId: g.mediaId ? remapId(g.mediaId) : undefined,
        }))
      : structuredClone(DEFAULT_CONFIG.galleryItems),
  };

  return {
    config: nextConfig,
    restoredMediaCount,
    themeName: parsed.themeName || nextConfig.businessName || 'Tema Nexora',
    isFullBundle,
  };
}
