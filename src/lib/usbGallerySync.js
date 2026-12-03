/**
 * Zero-Duplicate Automatic USB Gallery Sync Engine
 *
 * Designed for Xiaomi Mi Box 3 / Android TV (and manual USB / PC folder imports):
 * - Automatically scans the configured USB gallery folder (e.g. USB:/NexoraTV/galeria or USB:/galeria)
 * - Copies only genuinely NEW images permanently into internal app storage (`nexora_media/`)
 * - Multi-key deduplication ensures NO duplicates ever appear across app restarts,
 *   USB re-plugs, renamed copies, or themes already containing the same images.
 */

import {
  hasNativeUsbMediaBridge,
  importUsbMediaToSystem,
  scanUsbMediaFolder,
} from './promoOptimizer';

const DEMO_GALLERY_IDS = new Set(['gal_demo_1', 'gal_demo_2']);

export function stripFileExtension(name = '') {
  return String(name || '')
    .trim()
    .replace(/\.[^.]+$/, '')
    .trim();
}

export function normalizeGalleryTitle(name = '') {
  return stripFileExtension(name)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function extractBaseName(filePath = '') {
  const clean = String(filePath || '').replace(/\\/g, '/').trim();
  if (!clean) return '';
  const idx = clean.lastIndexOf('/');
  return idx >= 0 ? clean.slice(idx + 1) : clean;
}

export function extractHashFromNativePath(nativePath = '') {
  const match = String(nativePath || '').match(/(?:^|[\\/])usb_([a-f0-9]{16,64})\./i);
  return match ? match[1].toLowerCase() : '';
}

export function buildUsbFingerprint(fileName = '', sizeBytes = 0) {
  const cleanName = extractBaseName(fileName).toLowerCase();
  const sz = Number(sizeBytes) || 0;
  if (!cleanName || sz <= 0) return '';
  return `${cleanName}::${sz}`;
}

export function buildTitleSizeKey(title = '', sizeBytes = 0) {
  const norm = normalizeGalleryTitle(title);
  const sz = Number(sizeBytes) || 0;
  if (!norm || sz <= 0) return '';
  return `${norm}::${sz}`;
}

/**
 * Builds a multi-key deduplication index from ALL existing gallery items
 * (including items temporarily disabled with the Eye toggle so restarts don't re-add them!).
 */
export function buildGalleryDedupeIndex(existingItems = []) {
  const index = {
    sourcePaths: new Set(),
    fingerprints: new Set(),
    contentHashes: new Set(),
    nativePaths: new Set(),
    titleSizeKeys: new Set(),
    fileNamesWithoutSize: new Set(),
  };

  for (const item of existingItems || []) {
    if (!item || typeof item !== 'object') continue;
    registerItemInDedupeIndex(item, index);
  }
  return index;
}

export function registerItemInDedupeIndex(item, index) {
  if (!item || !index) return;

  if (item.usbSourcePath) {
    index.sourcePaths.add(String(item.usbSourcePath).trim().toLowerCase());
  }

  if (item.localNativePath) {
    const cleanNative = String(item.localNativePath).trim();
    if (cleanNative) {
      index.nativePaths.add(cleanNative);
      const parsedHash = extractHashFromNativePath(cleanNative);
      if (parsedHash) index.contentHashes.add(parsedHash);
    }
  }

  if (item.contentHash) {
    index.contentHashes.add(String(item.contentHash).trim().toLowerCase());
  }

  const size = Number(item.localSizeBytes ?? item.usbFileSize ?? item.size) || 0;
  const fileName =
    item.usbFileName ||
    item.fileName ||
    extractBaseName(item.usbSourcePath || '');

  if (item.usbFingerprint) {
    index.fingerprints.add(String(item.usbFingerprint).trim().toLowerCase());
  }

  const fp = buildUsbFingerprint(fileName, size);
  if (fp) index.fingerprints.add(fp);

  const titleFromItem = item.title || stripFileExtension(fileName);
  const tsKey = buildTitleSizeKey(titleFromItem, size);
  if (tsKey) index.titleSizeKeys.add(tsKey);

  if (fileName && size <= 0) {
    index.fileNamesWithoutSize.add(extractBaseName(fileName).toLowerCase());
  }
}

/**
 * Checks whether a USB/imported gallery candidate already exists in the dedupe index.
 * Matches across 5 independent signals:
 *  1. Exact USB source path
 *  2. Fast SHA-1 content hash (catches renamed duplicates & cross-USB copies!)
 *  3. Exact internal `localNativePath`
 *  4. Filename + exact byte size fingerprint
 *  5. Normalized title + exact byte size (catches items already imported via .nexora.json themes!)
 */
export function isDuplicateGalleryCandidate(candidate, index) {
  if (!candidate || !index) return false;

  const srcPath = String(candidate.usbSourcePath || candidate.path || '').trim().toLowerCase();
  if (srcPath && index.sourcePaths.has(srcPath)) return true;

  const nativePath = String(candidate.localNativePath || '').trim();
  if (nativePath && index.nativePaths.has(nativePath)) return true;

  const contentHash = String(
    candidate.contentHash || extractHashFromNativePath(nativePath) || ''
  )
    .trim()
    .toLowerCase();
  if (contentHash && index.contentHashes.has(contentHash)) return true;

  const size = Number(candidate.localSizeBytes ?? candidate.usbFileSize ?? candidate.size) || 0;
  const fileName =
    candidate.usbFileName ||
    candidate.name ||
    extractBaseName(candidate.usbSourcePath || candidate.path || '');

  const explicitFp = String(candidate.usbFingerprint || '').trim().toLowerCase();
  if (explicitFp && index.fingerprints.has(explicitFp)) return true;

  const derivedFp = buildUsbFingerprint(fileName, size);
  if (derivedFp && index.fingerprints.has(derivedFp)) return true;

  const title = candidate.title || stripFileExtension(fileName);
  const tsKey = buildTitleSizeKey(title, size);
  if (tsKey && index.titleSizeKeys.has(tsKey)) return true;

  if (fileName && index.fileNamesWithoutSize.has(extractBaseName(fileName).toLowerCase())) {
    return true;
  }

  return false;
}

/**
 * Synchronous deduplication helper used both for manual USB/folder imports
 * and inside `setConfig((prev) => ...)` functional updates to guarantee zero race duplicates.
 */
export function dedupeIncomingGalleryItems(existingItems = [], incomingItems = []) {
  const index = buildGalleryDedupeIndex(existingItems);
  const addedItems = [];
  let skippedCount = 0;

  for (const raw of incomingItems || []) {
    if (!raw) continue;
    if (isDuplicateGalleryCandidate(raw, index)) {
      skippedCount += 1;
      continue;
    }
    const size = Number(raw.localSizeBytes ?? raw.usbFileSize ?? raw.size) || 0;
    const usbFileName =
      raw.usbFileName || raw.name || extractBaseName(raw.usbSourcePath || '');
    const contentHash =
      raw.contentHash || extractHashFromNativePath(raw.localNativePath || '');
    const normalized = {
      id: raw.id || `gal_usb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: raw.title || stripFileExtension(usbFileName) || 'Imagen galería',
      mediaId: raw.mediaId || '',
      localNativePath: raw.localNativePath || '',
      localSizeBytes: size,
      usbSourcePath: raw.usbSourcePath || '',
      usbFileName,
      usbFingerprint: raw.usbFingerprint || buildUsbFingerprint(usbFileName, size),
      contentHash,
      url: raw.url || '',
      enabled: raw.enabled !== false,
    };
    registerItemInDedupeIndex(normalized, index);
    addedItems.push(normalized);
  }

  return { addedItems, skippedCount };
}

/**
 * Safely merges newly synced USB gallery items into `prevItems` inside React `setConfig`,
 * guaranteeing zero duplicates even across concurrent startup scans, and automatically
 * disabling starter demo SVG placeholders once real USB gallery images are loaded.
 */
export function mergeSyncedGalleryItems(prevItems = [], incomingItems = []) {
  const { addedItems, skippedCount } = dedupeIncomingGalleryItems(prevItems, incomingItems);
  if (addedItems.length === 0) {
    return {
      nextItems: prevItems,
      addedItems: [],
      skippedCount,
    };
  }

  const cleanedPrev = (prevItems || []).map((item) =>
    item && DEMO_GALLERY_IDS.has(item.id) ? { ...item, enabled: false } : item
  );

  return {
    nextItems: [...addedItems, ...cleanedPrev],
    addedItems,
    skippedCount,
  };
}

/**
 * Asynchronous USB gallery scanner & permanent zero-duplicate importer for Android TV.
 * - Scans `folder` (default `NexoraTV/galeria`, case-insensitive, also matches `USB:/galeria`).
 * - By default only auto-imports files from the exact gallery folder (`matchedExact === true`)
 *   so random unrelated images in USB root or Downloads are never pulled into the gallery.
 * - Checks dedupe BEFORE copying (zero wasted I/O) and AFTER copying (contentHash catches renames!).
 * - Yields briefly between files so live TV / audio playback stays 100% smooth on Mi Box 3.
 */
export async function syncGalleryFromUsb({
  currentItems = [],
  folder = 'NexoraTV/galeria',
  exactOnly = true,
  yieldMs = 18,
} = {}) {
  const targetFolder = (folder || 'NexoraTV/galeria').trim() || 'NexoraTV/galeria';

  if (!hasNativeUsbMediaBridge()) {
    return {
      ok: false,
      nativeAvailable: false,
      hasUsb: false,
      folder: targetFolder,
      scannedCount: 0,
      matchedCount: 0,
      addedItems: [],
      skippedExisting: 0,
      error: 'El lector USB automático solo está disponible en el APK de Android TV.',
    };
  }

  const scan = scanUsbMediaFolder(targetFolder, 'image');
  if (!scan.ok) {
    return {
      ok: false,
      nativeAvailable: true,
      hasUsb: false,
      folder: targetFolder,
      scannedCount: 0,
      matchedCount: 0,
      addedItems: [],
      skippedExisting: 0,
      error: scan.error || 'No se pudo leer la memoria USB.',
    };
  }

  const scannedRoots = Array.isArray(scan.scannedRoots) ? scan.scannedRoots : [];
  const hasUsb = scannedRoots.some((r) => String(r).startsWith('USB:'));
  const allFiles = Array.isArray(scan.files) ? scan.files : [];
  const eligible = exactOnly ? allFiles.filter((f) => Boolean(f.matchedExact)) : allFiles;

  const index = buildGalleryDedupeIndex(currentItems);
  const addedItems = [];
  let skippedExisting = 0;

  for (let i = 0; i < eligible.length; i += 1) {
    const entry = eligible[i];
    if (!entry?.path) continue;

    // Pre-copy dedupe check (fast: avoids copying bytes if path/name+size/title+size already exist)
    const preCandidate = {
      title: stripFileExtension(entry.name || ''),
      usbSourcePath: entry.path,
      usbFileName: entry.name || extractBaseName(entry.path),
      localSizeBytes: Number(entry.size) || 0,
      usbFingerprint: buildUsbFingerprint(entry.name || entry.path, entry.size),
    };
    if (isDuplicateGalleryCandidate(preCandidate, index)) {
      skippedExisting += 1;
      continue;
    }

    // Copy permanently into app internal storage (deduplicated by content SHA-1 on disk too)
    const res = importUsbMediaToSystem(entry.path);
    if (!res?.ok || !res.localNativePath) continue;

    const finalSize = Number(res.size || entry.size) || 0;
    const finalName = res.name || entry.name || extractBaseName(entry.path);
    const contentHash =
      String(res.contentHash || extractHashFromNativePath(res.localNativePath) || '').toLowerCase();

    const item = {
      id: `gal_usb_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
      title: stripFileExtension(finalName) || 'Imagen USB',
      mediaId: '',
      localNativePath: res.localNativePath,
      localSizeBytes: finalSize,
      usbSourcePath: entry.path,
      usbFileName: finalName,
      usbFingerprint: buildUsbFingerprint(finalName, finalSize),
      contentHash,
      url: '',
      enabled: true,
    };

    // Post-copy dedupe check (catches renamed identical files via SHA-1 contentHash & nativePath!)
    if (isDuplicateGalleryCandidate(item, index)) {
      skippedExisting += 1;
      continue;
    }

    registerItemInDedupeIndex(item, index);
    addedItems.push(item);

    if (yieldMs > 0 && i < eligible.length - 1) {
      await new Promise((r) => setTimeout(r, yieldMs));
    }
  }

  return {
    ok: true,
    nativeAvailable: true,
    hasUsb,
    folder: targetFolder,
    scannedRoots,
    scannedCount: allFiles.length,
    matchedCount: eligible.length,
    addedItems,
    skippedExisting,
  };
}
