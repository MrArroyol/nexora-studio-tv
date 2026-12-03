import React, { useState } from 'react';
import { CheckCircle2, FolderOpen, HardDrive, Sparkles, Usb } from 'lucide-react';
import { formatBytes, saveMediaFile } from '../../lib/mediaDb';
import {
  hasNativeUsbMediaBridge,
  importUsbMediaToSystem,
  scanUsbMediaFolder,
} from '../../lib/promoOptimizer';
import { buildUsbFingerprint, extractHashFromNativePath } from '../../lib/usbGallerySync';

const IMAGE_EXT_RE = /\.(png|webp|svg|gif|jpg|jpeg)$/i;
const ALPHA_EXT_RE = /\.(png|webp|svg|gif)$/i;
const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v)$/i;

/**
 * Unified USB / Specific-Folder Media Importer
 *
 * - On Xiaomi Mi Box 3 Android TV APK (`window.NexoraNative`):
 *   Scans mounted USB drives + internal storage at the user's specific folder
 *   (e.g. `NexoraTV/capa-frontal`, `NexoraTV/galeria`, `NexoraTV/promos`, `NexoraTV/logo`)
 *   and copies selected files permanently into internal app flash so the USB can be unplugged!
 * - On PC / Desktop browser:
 *   Provides a 1-click folder picker (`webkitdirectory`) to batch-import from any USB folder
 *   directly into IndexedDB while preserving 100% PNG/WebP/SVG alpha transparency.
 */
export default function UsbFolderImporter({
  defaultFolder = 'NexoraTV/capa-frontal',
  folderValue,
  onFolderChange,
  filter = 'image', // 'image' | 'all' | 'video'
  single = false,
  storageKind = 'side-overlay',
  accentColor = 'violet', // 'violet' | 'emerald' | 'cyan'
  onImportedItems, // (items: Array<{ title, mediaId, localNativePath, localSizeBytes, isVideo, isAlpha, mime, url: '' }>) => void
}) {
  const [localFolder, setLocalFolder] = useState(folderValue || defaultFolder);
  const [scanned, setScanned] = useState(null); // { files, scannedRoots, subfolder } | null
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const activeFolder = folderValue !== undefined ? folderValue : localFolder;
  const setFolder = (val) => {
    setLocalFolder(val);
    onFolderChange?.(val);
  };

  const isNative = hasNativeUsbMediaBridge();

  const accentBtn =
    accentColor === 'emerald'
      ? 'bg-emerald-400 text-slate-950 hover:bg-emerald-300'
      : accentColor === 'cyan'
        ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
        : 'bg-violet-400 text-slate-950 hover:bg-violet-300';

  const accentBorder =
    accentColor === 'emerald'
      ? 'border-emerald-400/30 bg-emerald-400/[0.05]'
      : accentColor === 'cyan'
        ? 'border-cyan-400/30 bg-cyan-400/[0.05]'
        : 'border-violet-400/30 bg-violet-400/[0.06]';

  const handleNativeScan = () => {
    const res = scanUsbMediaFolder(activeFolder, filter);
    setScanned(res);
    if (!res.ok) {
      setStatusMsg(res.error || 'No se pudo leer la memoria USB.');
    } else if (res.files.length === 0) {
      setStatusMsg(
        `No se encontraron archivos en USB:/${activeFolder || 'NexoraTV'}. Crea esa carpeta en tu memoria USB, coloca ahí tus archivos (PNG sin fondo / MP4) y vuelve a escanear.`
      );
    } else {
      setStatusMsg(
        `Se encontraron ${res.files.length} archivo(s) listos para copiar permanentemente al sistema.`
      );
    }
  };

  const handleImportNativeList = (fileEntries) => {
    if (!fileEntries || fileEntries.length === 0 || busy) return;
    setBusy(true);
    try {
      const targets = single ? [fileEntries[0]] : fileEntries;
      const imported = [];
      for (const entry of targets) {
        const res = importUsbMediaToSystem(entry.path);
        if (res.ok && res.localNativePath) {
          const finalName = res.name || entry.name || 'archivo';
          const finalSize = res.size || entry.size || 0;
          imported.push({
            title: finalName.replace(/\.[^.]+$/, ''),
            mediaId: '',
            localNativePath: res.localNativePath,
            localSizeBytes: finalSize,
            usbSourcePath: entry.path || '',
            usbFileName: finalName,
            usbFingerprint: buildUsbFingerprint(finalName, finalSize),
            contentHash: res.contentHash || extractHashFromNativePath(res.localNativePath),
            isVideo: Boolean(res.isVideo),
            isAlpha: Boolean(res.isAlpha),
            mime: res.mime || (res.isVideo ? 'video/mp4' : 'image/png'),
            url: '',
          });
        }
      }
      if (imported.length > 0) {
        onImportedItems?.(imported);
        setStatusMsg(
          `¡Listo! ${imported.length} archivo(s) copiados al almacenamiento interno. Ya puedes desconectar la USB.`
        );
      } else {
        setStatusMsg('No se pudo importar ningún archivo desde la USB.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handlePcFolderPick = async (e) => {
    const rawFiles = Array.from(e.target.files || []);
    if (rawFiles.length === 0) return;
    setBusy(true);
    try {
      const eligible = rawFiles.filter((f) => {
        if (f.name.startsWith('.')) return false;
        const isImg = f.type.startsWith('image/') || IMAGE_EXT_RE.test(f.name);
        const isVid = f.type.startsWith('video/') || VIDEO_EXT_RE.test(f.name);
        if (filter === 'image') return isImg;
        if (filter === 'video') return isVid;
        return isImg || isVid;
      });
      if (eligible.length === 0) {
        setStatusMsg('La carpeta seleccionada no contiene archivos compatibles (PNG/WebP/SVG/MP4).');
        return;
      }
      const targets = single ? [eligible[0]] : eligible;
      const imported = [];
      for (const file of targets) {
        const saved = await saveMediaFile(file, storageKind);
        const isVid = file.type.startsWith('video/') || VIDEO_EXT_RE.test(file.name);
        const isAlpha =
          file.type === 'image/png' ||
          file.type === 'image/webp' ||
          file.type === 'image/svg+xml' ||
          file.type === 'image/gif' ||
          ALPHA_EXT_RE.test(file.name);
        imported.push({
          title: file.name.replace(/\.[^.]+$/, ''),
          mediaId: saved.id,
          localNativePath: '',
          localSizeBytes: saved.size || file.size || 0,
          usbSourcePath: file.webkitRelativePath || file.name,
          usbFileName: file.name,
          usbFingerprint: buildUsbFingerprint(file.name, saved.size || file.size || 0),
          contentHash: '',
          isVideo: isVid,
          isAlpha,
          mime: saved.mime || file.type || 'image/png',
          url: '',
        });
      }
      if (imported.length > 0) {
        onImportedItems?.(imported);
        setStatusMsg(
          `Se importaron ${imported.length} archivo(s) desde la carpeta seleccionada al almacenamiento local.`
        );
      }
    } catch {
      setStatusMsg('Error importando archivos de la carpeta.');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  return (
    <div className={`rounded-2xl border p-3.5 space-y-2.5 ${accentBorder}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Usb className="h-4 w-4 text-cyan-300 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-bold text-white">
              Importar desde memoria USB (ubicación específica)
            </p>
            <p className="text-[10px] text-slate-300/85">
              Coloca tus archivos {filter === 'image' ? 'PNG / WebP / SVG sin fondo' : 'PNG sin fondo o videos MP4'} en la carpeta de tu USB y cópialos directo al sistema.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-1 min-w-[200px] items-center rounded-xl bg-black/45 border border-white/12 px-2.5 py-1.5 text-xs">
          <span className="text-[10px] font-bold text-slate-400 mr-1.5 shrink-0">USB:/</span>
          <input
            type="text"
            value={activeFolder}
            onChange={(e) => setFolder(e.target.value)}
            placeholder={defaultFolder}
            className="w-full bg-transparent text-xs font-mono text-cyan-200 focus:outline-none"
          />
        </div>

        {isNative ? (
          <button
            type="button"
            disabled={busy}
            onClick={handleNativeScan}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition disabled:opacity-50 ${accentBtn}`}
          >
            <Usb className="h-3.5 w-3.5" />
            <span>{busy ? 'Copiando...' : 'Escanear USB'}</span>
          </button>
        ) : (
          <label
            tabIndex={0}
            role="button"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.currentTarget.querySelector('input[type="file"]')?.click();
              }
            }}
            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${accentBtn}`}
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span>{busy ? 'Importando...' : 'Elegir carpeta / USB (PC)'}</span>
            <input
              type="file"
              webkitdirectory=""
              directory=""
              multiple={!single}
              onChange={handlePcFolderPick}
              className="hidden"
            />
          </label>
        )}
      </div>

      {statusMsg && (
        <p className="text-[11px] font-medium text-cyan-100/95 bg-black/30 rounded-lg px-2.5 py-1.5 border border-white/10">
          {statusMsg}
        </p>
      )}

      {/* Native Android TV USB Scan Results */}
      {isNative && scanned && scanned.files.length > 0 && (
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
              Archivos encontrados ({scanned.files.length})
            </span>
            {!single && scanned.files.length > 1 && (
              <button
                type="button"
                disabled={busy}
                onClick={() => handleImportNativeList(scanned.files)}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-400 px-2.5 py-1 text-[10px] font-extrabold text-slate-950 hover:bg-emerald-300 disabled:opacity-50"
              >
                <HardDrive className="h-3 w-3" />
                <span>Importar todos al sistema ({scanned.files.length})</span>
              </button>
            )}
          </div>
          <div className="space-y-1 pr-1">
            {scanned.files.map((f) => (
              <div
                key={f.path}
                className="flex items-center justify-between gap-2 rounded-lg bg-black/45 border border-white/10 px-2.5 py-1.5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="truncate text-xs font-semibold text-white">{f.name}</span>
                    {f.isAlpha && (
                      <span className="inline-flex shrink-0 items-center gap-0.5 rounded bg-emerald-500/20 border border-emerald-400/35 px-1.5 py-0.5 text-[9px] font-bold text-emerald-200">
                        <Sparkles className="h-2.5 w-2.5" />
                        <span>Sin fondo</span>
                      </span>
                    )}
                    {f.matchedExact && (
                      <span className="inline-flex shrink-0 items-center gap-0.5 rounded bg-cyan-500/20 border border-cyan-400/35 px-1.5 py-0.5 text-[9px] font-bold text-cyan-200">
                        <CheckCircle2 className="h-2.5 w-2.5" />
                        <span>Carpeta exacta</span>
                      </span>
                    )}
                  </div>
                  <p className="truncate text-[10px] text-slate-400">
                    {f.source} · /{f.folder} · {formatBytes(f.size)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleImportNativeList([f])}
                  className="shrink-0 rounded-lg bg-white/12 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-white/22 disabled:opacity-50"
                >
                  Importar
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
