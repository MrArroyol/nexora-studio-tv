import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  CloudDownload,
  Download,
  Eye,
  EyeOff,
  Layers,
  Link2,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  GALLERY_TRANSITIONS,
  MOSAIC_MOTION_OPTIONS,
  TRANSPARENT_IMAGE_ACCEPT,
  USB_FOLDER_PRESETS,
} from '../../data/defaults';
import { deleteMediaFile, formatBytes, saveMediaFile } from '../../lib/mediaDb';
import {
  deleteNativeMediaIfAny,
  downloadMediaToSystem,
  isPromoSavedLocally,
  resolveLocalPromoSource,
} from '../../lib/promoOptimizer';
import UsbFolderImporter from './UsbFolderImporter';

function isAlphaName(name = '', url = '') {
  return /\.(png|webp|svg|gif)(\?|$)/i.test(name) || /\.(png|webp|svg|gif)(\?|$)/i.test(url) || url.startsWith('data:image/svg') || url.startsWith('data:image/png');
}

export default function SideOverlayEditor({ config, onChange }) {
  const [urlInput, setUrlInput] = useState('');
  const [titleInput, setTitleInput] = useState('');
  const [urlSaveLocal, setUrlSaveLocal] = useState(true);
  const [busy, setBusy] = useState(false);
  const [downloadingId, setDownloadingId] = useState('');
  const [feedback, setFeedback] = useState('');
  const [thumbMap, setThumbMap] = useState({});

  const items = config.sideOverlayItems || [];

  const showMsg = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 5500);
  };

  // Resolve local thumbnails for checkerboard transparency preview
  useEffect(() => {
    let active = true;
    async function loadThumbs() {
      const next = {};
      for (const it of items) {
        const res = await resolveLocalPromoSource(it).catch(() => ({ url: '' }));
        if (!active) return;
        if (res.url) next[it.id] = res.url;
      }
      if (active) setThumbMap(next);
    }
    loadThumbs();
    return () => {
      active = false;
    };
  }, [items]);

  const externalItems = items.filter(
    (it) => it && it.url && /^https?:\/\//i.test(it.url) && !isPromoSavedLocally(it)
  );

  const handleUploadFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setBusy(true);
    try {
      const created = [];
      for (const file of files) {
        const saved = await saveMediaFile(file, 'side-overlay');
        created.push({
          id: `so_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          title: file.name.replace(/\.[^.]+$/, ''),
          mediaId: saved.id,
          localNativePath: '',
          localSizeBytes: saved.size || file.size || 0,
          mime: saved.mime || file.type || 'image/png',
          isAlpha:
            file.type === 'image/png' ||
            file.type === 'image/webp' ||
            file.type === 'image/svg+xml' ||
            file.type === 'image/gif' ||
            isAlphaName(file.name),
          url: '',
          enabled: true,
        });
      }
      onChange({
        ...config,
        sideOverlayEnabled: true,
        sideOverlayItems: [...created, ...items],
      });
      showMsg(
        `Se agregaron ${created.length} diseño(s) sin fondo a la Capa Frontal y se activó la capa automáticamente.`
      );
    } catch {
      showMsg('Error al guardar las imágenes en la memoria local.');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleUsbImported = (importedList) => {
    const created = importedList.map((it) => ({
      id: `so_usb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: it.title || 'Diseño sin fondo',
      mediaId: it.mediaId || '',
      localNativePath: it.localNativePath || '',
      localSizeBytes: it.localSizeBytes || 0,
      mime: it.mime || 'image/png',
      isAlpha: it.isAlpha !== false,
      url: '',
      enabled: true,
    }));
    onChange({
      ...config,
      sideOverlayEnabled: true,
      sideOverlayItems: [...created, ...items],
    });
    showMsg(
      `Se importaron ${created.length} imagen(es) sin fondo desde USB al almacenamiento permanente del sistema.`
    );
  };

  const handleAddUrl = async (e) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    const title = titleInput.trim() || 'Diseño frontal PNG';

    let localMeta = { mediaId: '', localNativePath: '', localSizeBytes: 0 };
    let msg = 'Imagen agregada a la Capa Frontal.';

    if (urlSaveLocal && /^https?:\/\//i.test(trimmed)) {
      setBusy(true);
      try {
        const res = await downloadMediaToSystem(trimmed, {
          title,
          kind: 'side-overlay',
        });
        if (res.ok) {
          localMeta = {
            mediaId: res.mediaId || '',
            localNativePath: res.localNativePath || '',
            localSizeBytes: res.size || 0,
          };
          msg = `Diseño descargado y guardado permanentemente en el sistema (${formatBytes(res.size)}).`;
        } else if (res.corsBlocked) {
          msg =
            'Agregado por URL. En PC el servidor bloqueó CORS, pero en tu APK Android TV se descargará al sistema automáticamente.';
        } else {
          showMsg(res.error || 'No se pudo descargar la imagen.');
          return;
        }
      } finally {
        setBusy(false);
      }
    }

    const newItem = {
      id: `so_url_${Date.now()}`,
      title,
      url: trimmed,
      mediaId: localMeta.mediaId,
      localNativePath: localMeta.localNativePath,
      localSizeBytes: localMeta.localSizeBytes,
      isAlpha: isAlphaName(title, trimmed),
      enabled: true,
    };
    onChange({
      ...config,
      sideOverlayEnabled: true,
      sideOverlayItems: [newItem, ...items],
    });
    setUrlInput('');
    setTitleInput('');
    showMsg(msg);
  };

  const handleSaveSingleLocal = async (item) => {
    if (!item?.url || busy) return;
    setBusy(true);
    setDownloadingId(item.id);
    try {
      const res = await downloadMediaToSystem(item.url, {
        title: item.title || 'capa_frontal',
        kind: 'side-overlay',
      });
      if (res.ok) {
        onChange({
          ...config,
          sideOverlayItems: items.map((g) =>
            g.id === item.id
              ? {
                  ...g,
                  mediaId: res.mediaId || g.mediaId || '',
                  localNativePath: res.localNativePath || g.localNativePath || '',
                  localSizeBytes: res.size || g.localSizeBytes || 0,
                }
              : g
          ),
        });
        showMsg(`"${item.title}" guardado en el sistema (${formatBytes(res.size)}).`);
      } else {
        showMsg(res.error || 'No se pudo descargar.');
      }
    } finally {
      setDownloadingId('');
      setBusy(false);
    }
  };

  const handleSaveAllExternal = async () => {
    if (externalItems.length === 0 || busy) return;
    setBusy(true);
    let okCount = 0;
    let nextItems = [...items];
    try {
      for (const item of externalItems) {
        setDownloadingId(item.id);
        const res = await downloadMediaToSystem(item.url, {
          title: item.title || 'capa_frontal',
          kind: 'side-overlay',
        });
        if (res.ok) {
          okCount += 1;
          nextItems = nextItems.map((g) =>
            g.id === item.id
              ? {
                  ...g,
                  mediaId: res.mediaId || g.mediaId || '',
                  localNativePath: res.localNativePath || g.localNativePath || '',
                  localSizeBytes: res.size || g.localSizeBytes || 0,
                }
              : g
          );
          onChange({ ...config, sideOverlayItems: nextItems });
        }
      }
      showMsg(
        okCount > 0
          ? `¡Listo! ${okCount} diseño(s) guardados permanentemente en el sistema.`
          : 'El servidor bloqueó la descarga desde navegador (CORS). En tu APK Android TV se guardarán sin bloqueo.'
      );
    } finally {
      setDownloadingId('');
      setBusy(false);
    }
  };

  const toggleItem = (id) => {
    onChange({
      ...config,
      sideOverlayItems: items.map((it) =>
        it.id === id ? { ...it, enabled: it.enabled === false } : it
      ),
    });
  };

  const moveItem = (idx, delta) => {
    const list = [...items];
    const target = idx + delta;
    if (target < 0 || target >= list.length) return;
    const [it] = list.splice(idx, 1);
    list.splice(target, 0, it);
    onChange({ ...config, sideOverlayItems: list });
  };

  const removeItem = async (item) => {
    if (item.mediaId) await deleteMediaFile(item.mediaId).catch(() => {});
    if (item.localNativePath) deleteNativeMediaIfAny(item.localNativePath);
    onChange({
      ...config,
      sideOverlayItems: items.filter((it) => it.id !== item.id),
    });
  };

  const side = config.sideOverlaySide || 'left';
  const widthPct = Math.min(60, Math.max(18, Number(config.sideOverlayWidthPct) || 34));
  const mode = config.sideOverlayMode || 'carousel';

  return (
    <div className="space-y-5">
      {/* Header + Master Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-400/20 text-violet-300">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">
              Capa Frontal de Diseño (Imágenes Sin Fondo · Izquierda / Derecha)
            </h3>
            <p className="text-xs text-slate-400">
              Capa superior transparente hasta adelante sobre el video para colocar grandes diseños PNG / WebP / SVG sin fondo cubriendo el lado izquierdo o derecho. Se guarda dentro de tu tema.
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 rounded-xl bg-violet-400/18 border border-violet-400/45 px-3.5 py-2 text-xs font-bold text-violet-100 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(config.sideOverlayEnabled)}
            onChange={(e) => onChange({ ...config, sideOverlayEnabled: e.target.checked })}
            className="h-4 w-4 accent-violet-400"
          />
          <span>Activar Capa Frontal</span>
        </label>
      </div>

      {feedback && (
        <div className="rounded-xl bg-violet-500/18 border border-violet-400/45 px-4 py-2.5 text-xs font-medium text-violet-100">
          {feedback}
        </div>
      )}

      {/* Visual Placement Schematic + Main Layout Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
        {/* Live Mini TV Schematic */}
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
            Vista previa de la capa frontal
          </p>
          <div className="relative h-32 w-full overflow-hidden rounded-xl border border-white/15 bg-slate-950">
            {/* Underlying TV & Ticker */}
            <div className="absolute inset-2 rounded-lg bg-gradient-to-br from-slate-800/70 to-slate-900 border border-white/10 flex items-center justify-center">
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/25">
                VIDEO EN VIVO / TV
              </span>
            </div>
            <div className="absolute inset-x-2 bottom-2 h-2.5 rounded bg-cyan-400/35" />

            {/* Frontmost Lateral Transparent Design Layer */}
            <div
              className={`alpha-checkerboard absolute flex flex-col gap-1 p-1.5 border-2 border-violet-400/90 transition-all duration-300 ${
                side === 'right' ? 'right-1' : 'left-1'
              } ${config.sideOverlayFullHeight !== false ? 'inset-y-1' : 'top-4 bottom-5'}`}
              style={{
                width: `${widthPct}%`,
                opacity: Math.max(0.35, (Number(config.sideOverlayOpacity) || 95) / 100),
              }}
            >
              {mode === 'collage' ? (
                <>
                  <div className="flex-1 rounded bg-violet-400/35 border border-violet-300/50 flex items-center justify-center text-[8px] font-bold text-white">
                    PNG 1
                  </div>
                  <div className="flex-1 rounded bg-emerald-400/35 border border-emerald-300/50 flex items-center justify-center text-[8px] font-bold text-white">
                    PNG 2
                  </div>
                  <div className="flex-1 rounded bg-cyan-400/35 border border-cyan-300/50 flex items-center justify-center text-[8px] font-bold text-white">
                    PNG 3
                  </div>
                </>
              ) : (
                <div className="flex-1 rounded bg-violet-400/30 border border-violet-300/50 flex flex-col items-center justify-center text-center px-1">
                  <Sparkles className="h-3.5 w-3.5 text-violet-200 mb-0.5" />
                  <span className="text-[8px] font-extrabold uppercase text-white leading-tight">
                    CAPA SIN FONDO
                  </span>
                  <span className="text-[8px] text-violet-200">{widthPct}%</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Side, Mode, Fit & Alignment */}
        <div className="space-y-3">
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Espacio que cubre
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'left', label: 'Lado Izquierdo' },
                { id: 'right', label: 'Lado Derecho' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ ...config, sideOverlaySide: opt.id })}
                  className={`rounded-xl py-2 text-xs font-bold transition ${
                    side === opt.id
                      ? 'bg-violet-400 text-slate-950'
                      : 'bg-white/8 text-slate-200 hover:bg-white/15'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Modo de diseño (varias imágenes sin fondo)
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'carousel', label: 'Carrusel (1 grande)' },
                { id: 'collage', label: 'Mosaico Intercalado' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onChange({ ...config, sideOverlayMode: m.id })}
                  className={`rounded-xl py-2 px-2 text-[11px] font-bold transition ${
                    mode === m.id
                      ? 'bg-emerald-400 text-slate-950'
                      : 'bg-white/8 text-slate-200 hover:bg-white/15'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {mode === 'collage' && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase text-emerald-300">
                <span>Posiciones visibles en mosaico</span>
                <div className="flex gap-1">
                  {[2, 3, 4].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => onChange({ ...config, sideOverlayMosaicSlots: n })}
                      className={`rounded px-2 py-0.5 text-[10px] font-extrabold ${
                        (config.sideOverlayMosaicSlots || 3) === n
                          ? 'bg-emerald-400 text-slate-950'
                          : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1">
                {MOSAIC_MOTION_OPTIONS.map((mo) => (
                  <button
                    key={mo.id}
                    type="button"
                    title={mo.desc}
                    onClick={() => onChange({ ...config, sideOverlayMosaicMotion: mo.id })}
                    className={`rounded-lg px-2 py-1 text-[10px] font-bold text-left transition ${
                      (config.sideOverlayMosaicMotion || 'cascade') === mo.id
                        ? 'bg-violet-400 text-slate-950'
                        : 'bg-white/8 text-slate-300 hover:bg-white/15'
                    }`}
                  >
                    {mo.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase text-slate-400">Ajuste</p>
              <div className="grid grid-cols-2 gap-1">
                {[
                  { id: 'contain', label: 'Completo' },
                  { id: 'cover', label: 'Llenar' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onChange({ ...config, sideOverlayFit: f.id })}
                    className={`rounded-lg py-1 text-[10px] font-bold ${
                      (config.sideOverlayFit || 'contain') === f.id
                        ? 'bg-cyan-400 text-slate-950'
                        : 'bg-white/8 text-slate-300'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase text-slate-400">Alineación</p>
              <div className="grid grid-cols-3 gap-1">
                {[
                  { id: 'top', label: 'Arr' },
                  { id: 'center', label: 'Cen' },
                  { id: 'bottom', label: 'Aba' },
                ].map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => onChange({ ...config, sideOverlayAlign: a.id })}
                    className={`rounded-lg py-1 text-[10px] font-bold ${
                      (config.sideOverlayAlign || 'center') === a.id
                        ? 'bg-cyan-400 text-slate-950'
                        : 'bg-white/8 text-slate-300'
                    }`}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Sliders: Width, Opacity, Duration, Full-Height & Transition */}
        <div className="space-y-2.5">
          <div>
            <div className="flex items-center justify-between text-[11px] text-slate-300">
              <span>Ancho del área lateral</span>
              <span className="font-mono font-bold text-violet-200">{widthPct}%</span>
            </div>
            <input
              type="range"
              min={18}
              max={60}
              step={2}
              value={widthPct}
              onChange={(e) =>
                onChange({ ...config, sideOverlayWidthPct: Number(e.target.value) })
              }
              className="w-full accent-violet-400"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-[11px] text-slate-300">
              <span>Opacidad del diseño</span>
              <span className="font-mono font-bold text-violet-200">
                {config.sideOverlayOpacity ?? 95}%
              </span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              step={5}
              value={config.sideOverlayOpacity ?? 95}
              onChange={(e) =>
                onChange({ ...config, sideOverlayOpacity: Number(e.target.value) })
              }
              className="w-full accent-violet-400"
            />
          </div>

          {(mode === 'carousel' ||
            (mode === 'collage' && (config.sideOverlayMosaicMotion || 'cascade') !== 'static')) && (
            <div>
              <div className="flex items-center justify-between text-[11px] text-slate-300">
                <span>
                  {mode === 'collage' ? 'Intercambio de posiciones cada' : 'Rotación cada'}
                </span>
                <span className="font-mono font-bold text-violet-200">
                  {config.sideOverlayDurationSec || 8} seg
                </span>
              </div>
              <input
                type="range"
                min={3}
                max={45}
                step={1}
                value={config.sideOverlayDurationSec || 8}
                onChange={(e) =>
                  onChange({ ...config, sideOverlayDurationSec: Number(e.target.value) })
                }
                className="w-full accent-violet-400"
              />
            </div>
          )}

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-white cursor-pointer">
            <input
              type="checkbox"
              checked={config.sideOverlayFullHeight !== false}
              onChange={(e) =>
                onChange({ ...config, sideOverlayFullHeight: e.target.checked })
              }
              className="h-3.5 w-3.5 accent-violet-400"
            />
            <span>Cubrir toda la altura (de arriba a abajo)</span>
          </label>

          {mode === 'carousel' && (
            <div className="grid grid-cols-4 gap-1 pt-0.5">
              {GALLERY_TRANSITIONS.map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => onChange({ ...config, sideOverlayTransition: tr.id })}
                  className={`rounded-lg py-1 text-[10px] font-semibold ${
                    (config.sideOverlayTransition || 'fade') === tr.id
                      ? 'bg-violet-400 text-slate-950'
                      : 'bg-white/8 text-slate-300'
                  }`}
                >
                  {tr.id === 'fade'
                    ? 'Fade'
                    : tr.id === 'slide'
                      ? 'Slide'
                      : tr.id === 'zoom'
                        ? 'Zoom'
                        : 'Flip'}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Warning banner if any external URL items need saving locally */}
      {externalItems.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-400/35 bg-violet-500/10 p-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <CloudDownload className="h-5 w-5 shrink-0 text-violet-300" />
            <div className="min-w-0">
              <p className="text-xs font-bold text-white">
                {externalItems.length} diseño(s) cargando desde URL externa
              </p>
              <p className="text-[11px] text-slate-300/85">
                Guárdalos permanentemente en el sistema para 0 Wi-Fi y para incluirlos en tu tema.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={handleSaveAllExternal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-violet-300 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Guardar todos en el sistema</span>
          </button>
        </div>
      )}

      {/* Upload Options: 1) Local Alpha Files, 2) USB Specific Folder, 3) URL -> Save to System */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <label
          tabIndex={0}
          role="button"
          className="cursor-pointer flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-violet-400/45 bg-violet-400/[0.06] p-4 text-center hover:bg-violet-400/[0.12] transition"
        >
          <Upload className="h-6 w-6 text-violet-300 mb-1.5" />
          <span className="text-xs font-bold text-white">
            {busy ? 'Guardando archivos...' : 'Subir imágenes SIN FONDO (PNG · WebP · SVG · GIF)'}
          </span>
          <span className="mt-1 text-[10px] text-slate-300/80">
            Puedes elegir varias a la vez · Conserva transparencia 100% intacta y se incluye al exportar el tema
          </span>
          <input
            type="file"
            accept={TRANSPARENT_IMAGE_ACCEPT}
            multiple
            onChange={handleUploadFiles}
            className="hidden"
          />
        </label>

        <form
          onSubmit={handleAddUrl}
          className="flex flex-col justify-between gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5"
        >
          <p className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
            <Link2 className="h-3.5 w-3.5 text-cyan-300" />
            <span>Agregar imagen sin fondo por URL (GitHub / Drive)</span>
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              placeholder="Nombre"
              className="w-28 rounded-lg bg-black/40 border border-white/12 px-2.5 py-2 text-xs text-white placeholder-slate-500"
            />
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://.../diseno.png"
              className="flex-1 min-w-0 rounded-lg bg-black/40 border border-white/12 px-2.5 py-2 text-xs text-white placeholder-slate-500"
            />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1 rounded-lg bg-violet-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-violet-300 disabled:opacity-50 shrink-0"
            >
              {urlSaveLocal ? <Download className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              <span>{urlSaveLocal ? 'Guardar' : 'Añadir'}</span>
            </button>
          </div>
          <label className="inline-flex items-center gap-2 text-[11px] text-emerald-200 cursor-pointer">
            <input
              type="checkbox"
              checked={urlSaveLocal}
              onChange={(e) => setUrlSaveLocal(e.target.checked)}
              className="h-3.5 w-3.5 accent-emerald-400"
            />
            <span>Descargar y guardar permanentemente en el sistema (0 Wi-Fi)</span>
          </label>
        </form>
      </div>

      {/* Dedicated USB Specific-Folder Importer */}
      <UsbFolderImporter
        defaultFolder={USB_FOLDER_PRESETS.sideOverlay}
        folderValue={config.sideOverlayUsbFolder || USB_FOLDER_PRESETS.sideOverlay}
        onFolderChange={(val) => onChange({ ...config, sideOverlayUsbFolder: val })}
        filter="image"
        storageKind="side-overlay"
        accentColor="violet"
        onImportedItems={handleUsbImported}
      />

      {/* Uploaded Designs List with Checkerboard Transparency Preview */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Imágenes en la Capa Frontal ({items.length})
        </p>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-black/25 p-5 text-center text-xs text-slate-400">
            Aún no hay diseños en la capa frontal. Sube tus imágenes PNG/WebP/SVG sin fondo o impórtalas desde tu USB en <span className="font-mono text-violet-200">USB:/NexoraTV/capa-frontal</span>.
          </div>
        ) : (
          <div className="space-y-2">
            {items.map((item, idx) => {
              const isLocal = isPromoSavedLocally(item);
              const isExternalHttp = Boolean(item.url && /^https?:\/\//i.test(item.url) && !isLocal);
              const alphaOk = item.isAlpha || isAlphaName(item.title, item.url || item.localNativePath || '');
              return (
                <div
                  key={item.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2 ${
                    item.enabled === false
                      ? 'border-white/5 bg-white/[0.02] opacity-55'
                      : 'border-white/10 bg-white/[0.04]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Alpha Checkerboard Thumbnail */}
                    <div className="alpha-checkerboard flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/15 p-1">
                      {thumbMap[item.id] ? (
                        <img
                          src={thumbMap[item.id]}
                          alt={item.title || 'Diseño'}
                          className="max-h-full max-w-full object-contain bg-transparent"
                        />
                      ) : (
                        <Layers className="h-4 w-4 text-violet-300/70" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="truncate text-xs font-bold text-white">
                          {item.title || 'Diseño frontal'}
                        </p>
                        {alphaOk && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-violet-500/20 border border-violet-400/40 px-2 py-0.5 text-[9px] font-bold text-violet-200">
                            <Sparkles className="h-2.5 w-2.5" />
                            <span>Sin fondo</span>
                          </span>
                        )}
                        {isLocal ? (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/35 px-2 py-0.5 text-[9px] font-bold text-emerald-200">
                            <CheckCircle2 className="h-2.5 w-2.5" />
                            <span>
                              En sistema{item.localSizeBytes ? ` · ${formatBytes(item.localSizeBytes)}` : ''}
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-amber-500/15 border border-amber-400/35 px-2 py-0.5 text-[9px] font-bold text-amber-200">
                            URL externa
                          </span>
                        )}
                      </div>
                      <p className="truncate text-[10px] text-slate-400">
                        {isLocal
                          ? 'Guardado permanentemente en el sistema (0 Wi-Fi · incluido en tema)'
                          : 'Imagen externa — guárdala en el sistema para 0 cortes'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {isExternalHttp && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleSaveSingleLocal(item)}
                        className="inline-flex items-center gap-1 rounded-lg bg-violet-400/20 border border-violet-400/40 px-2 py-1 text-[10px] font-bold text-violet-200 hover:bg-violet-400/30 disabled:opacity-50"
                      >
                        <Download className="h-3 w-3" />
                        <span>{downloadingId === item.id ? 'Bajando...' : 'Guardar'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/8 text-slate-200 hover:bg-white/15"
                    >
                      {item.enabled === false ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5 text-violet-300" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/8 text-slate-300 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === items.length - 1}
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/8 text-slate-300 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-500/30"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
