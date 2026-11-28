/**
 * Persistent Binary Media Storage using IndexedDB
 * Stores local MP4/WebM videos, flyers, logos, and custom wallpapers directly
 * on the Android TV / browser without requiring any external server or PC.
 */

const DB_NAME = 'nexora_signage_media_db';
const DB_VERSION = 1;
const STORE_NAME = 'media_blobs';

let dbPromise = null;
const objectUrlCache = new Map();

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB no disponible en este navegador'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

export async function saveMediaFile(file, kind = 'promo') {
  const db = await openDb();
  const id = `media_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const record = {
    id,
    name: file.name || `${kind}_${Date.now()}`,
    mime: file.type || 'application/octet-stream',
    size: file.size || 0,
    kind,
    createdAt: Date.now(),
    blob: file,
  };

  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  const url = URL.createObjectURL(file);
  objectUrlCache.set(id, url);

  return {
    id,
    name: record.name,
    mime: record.mime,
    size: record.size,
    kind: record.kind,
    url,
  };
}

export async function saveMediaBlobWithId(id, blob, meta = {}) {
  const db = await openDb();
  const record = {
    id,
    name: meta.name || `${id}.webm`,
    mime: blob.type || meta.mime || 'video/webm',
    size: blob.size || 0,
    kind: meta.kind || 'promo-optimized',
    createdAt: Date.now(),
    blob,
  };

  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  if (objectUrlCache.has(id)) {
    URL.revokeObjectURL(objectUrlCache.get(id));
  }
  const url = URL.createObjectURL(blob);
  objectUrlCache.set(id, url);
  return { ...record, url };
}

export async function getMediaRecord(id) {
  if (!id) return null;
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

export async function getMediaObjectUrl(id) {
  if (!id) return null;
  if (objectUrlCache.has(id)) {
    return objectUrlCache.get(id);
  }
  const record = await getMediaRecord(id);
  if (!record || !record.blob) return null;
  const url = URL.createObjectURL(record.blob);
  objectUrlCache.set(id, url);
  return url;
}

export async function deleteMediaFile(id) {
  if (!id) return;
  if (objectUrlCache.has(id)) {
    URL.revokeObjectURL(objectUrlCache.get(id));
    objectUrlCache.delete(id);
  }
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function listMediaFiles() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => {
      const items = (req.result || []).map(({ blob, ...meta }) => meta);
      resolve(items);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function getStorageInfo() {
  try {
    const items = await listMediaFiles();
    const usedByMedia = items.reduce((sum, item) => sum + (item.size || 0), 0);
    let quota = null;
    let usage = null;
    if (navigator.storage && navigator.storage.estimate) {
      const est = await navigator.storage.estimate();
      quota = est.quota || null;
      usage = est.usage || null;
    }
    return {
      fileCount: items.length,
      usedByMedia,
      usage,
      quota,
    };
  } catch {
    return { fileCount: 0, usedByMedia: 0, usage: null, quota: null };
  }
}

export function formatBytes(bytes = 0) {
  if (!bytes || bytes <= 0) return '0 MB';
  const units = ['B', 'KB', 'MB', 'GB'];
  let idx = 0;
  let val = bytes;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx += 1;
  }
  return `${val.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}
