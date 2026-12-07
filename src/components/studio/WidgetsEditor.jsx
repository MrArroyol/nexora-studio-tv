import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  CloudDownload,
  Download,
  Eye,
  EyeOff,
  Images,
  Link2,
  Maximize2,
  Plus,
  RefreshCw,
  Store,
  Tag,
  Trash2,
  Upload,
  Usb,
  X,
} from 'lucide-react';
import {
  CLOCK_WIDGET_STYLES,
  GALLERY_COLLAGE_LAYOUTS,
  GALLERY_SAMSUNG_ANIMATIONS,
  GALLERY_TRANSITIONS,
  TRANSPARENT_IMAGE_ACCEPT,
  USB_FOLDER_PRESETS,
} from '../../data/defaults';
import { deleteMediaFile, formatBytes, saveMediaFile } from '../../lib/mediaDb';
import {
  deleteNativeMediaIfAny,
  downloadMediaToSystem,
  hasNativeUsbMediaBridge,
  isPromoSavedLocally,
  resolveLocalPromoSource,
} from '../../lib/promoOptimizer';
import {
  buildUsbFingerprint,
  mergeSyncedGalleryItems,
  syncGalleryFromUsb,
} from '../../lib/usbGallerySync';
import { ClockDesignPreview } from '../ClockWidget';
import { GalleryLayoutMiniPreview } from '../GalleryWidget';
import { formatDateSpanish, useSelfTickingTime } from '../LiveClockText';
import UsbFolderImporter from './UsbFolderImporter';
import {
  CalendarWidgetPanel,
  FortnightWidgetPanel,
  ScheduleWidgetPanel,
} from './SmartWidgetsPanels';

const POSITIONS = [
  { id: 'top-left', label: 'Arriba Izq' },
  { id: 'top-right', label: 'Arriba Der' },
  { id: 'bottom-left', label: 'Abajo Izq' },
  { id: 'bottom-right', label: 'Abajo Der' },
];

export default function WidgetsEditor({ config, onChange, weather }) {
  const now = useSelfTickingTime(1000);
  const dateShort = formatDateSpanish(now).short;
  const [activeWidgetTab, setActiveWidgetTab] = useState('clock'); // 'clock' | 'gallery' | 'calendar' | 'fortnight' | 'schedule'
  const [urlInput, setUrlInput] = useState('');
  const [titleInput, setTitleInput] = useState('');
  const [urlSaveLocal, setUrlSaveLocal] = useState(true);
  const [busy, setBusy] = useState(false);
  const [usbSyncBusy, setUsbSyncBusy] = useState(false);
  const [downloadingId, setDownloadingId] = useState('');
  const [feedback, setFeedback] = useState('');
  const [galleryThumbMap, setGalleryThumbMap] = useState({});
  const [galleryDimMap, setGalleryDimMap] = useState({});
  const [previewItem, setPreviewItem] = useState(null);

  // Allow Escape / Back to close only the enlarged image preview lightbox (not the whole StudioModal)
  useEffect(() => {
    if (!previewItem) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' || e.key === 'GoBack' || e.key === 'BrowserBack') {
        e.preventDefault();
        e.stopPropagation();
        setPreviewItem(null);
      }
    };
    window.addEventListener('keydown', onKey, { capture: true });
    return () => window.removeEventListener('keydown', onKey, { capture: true });
  }, [previewItem]);

  // Resolve local/remote image thumbnails so users can visually inspect every photo in the gallery list
  useEffect(() => {
    if (activeWidgetTab !== 'gallery') return undefined;
    let active = true;
    const list = config.galleryItems || [];
    async function loadThumbs() {
      const next = {};
      for (const it of list) {
        if (!it?.id) continue;
        const res = await resolveLocalPromoSource(it).catch(() => ({ url: '' }));
        if (!active) return;
        if (res?.url) next[it.id] = res.url;
      }
      if (active) setGalleryThumbMap(next);
    }
    loadThumbs();
    return () => {
      active = false;
    };
  }, [activeWidgetTab, config.galleryItems]);

  const showMsg = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 5500);
  };

  const handleManualUsbGallerySync = async () => {
    if (usbSyncBusy) return;
    setUsbSyncBusy(true);
    try {
      const folder = config.galleryUsbFolder || USB_FOLDER_PRESETS.gallery;
      const res = await syncGalleryFromUsb({
        currentItems: config.galleryItems || [],
        folder,
        exactOnly: true,
        yieldMs: 12,
      });
      if (!res.ok) {
        showMsg(res.error || 'No se pudo leer la memoria USB.');
        return;
      }
      if (res.addedItems.length > 0) {
        const merged = mergeSyncedGalleryItems(config.galleryItems || [], res.addedItems);
        onChange({
          ...config,
          galleryWidgetEnabled: true,
          galleryItems: merged.nextItems,
        });
        const skipTxt =
          res.skippedExisting > 0
            ? ` (${res.skippedExisting} ya existían — 0 duplicados)`
            : ' (0 duplicados)';
        showMsg(
          `¡USB sincronizada! Se agregaron ${merged.addedItems.length} imagen(es) nueva(s) desde USB:/${folder}${skipTxt}.`
        );
      } else if (res.skippedExisting > 0) {
        showMsg(
          `Galería al día: las ${res.skippedExisting} imagen(es) de USB:/${folder} ya estaban cargadas (0 duplicados).`
        );
      } else {
        showMsg(
          `No se encontraron imágenes en USB:/${folder} ni en USB:/galeria. Coloca tus PNG/JPG en esa carpeta y vuelve a sincronizar.`
        );
      }
    } finally {
      setUsbSyncBusy(false);
    }
  };

  const externalGalleryItems = (config.galleryItems || []).filter(
    (it) => it && it.url && /^https?:\/\//i.test(it.url) && !isPromoSavedLocally(it)
  );

  const handleSaveSingleGalleryLocal = async (item) => {
    if (!item?.url || busy) return;
    setBusy(true);
    setDownloadingId(item.id);
    try {
      const res = await downloadMediaToSystem(item.url, {
        title: item.title || 'galeria',
        kind: 'gallery',
      });
      if (res.ok) {
        onChange({
          ...config,
          galleryItems: (config.galleryItems || []).map((g) =>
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
        showMsg(
          `"${item.title || 'Imagen'}" guardada permanentemente en el sistema (${formatBytes(res.size)}). Ya no consultará internet.`
        );
      } else {
        showMsg(res.error || 'No se pudo descargar la imagen al sistema.');
      }
    } finally {
      setDownloadingId('');
      setBusy(false);
    }
  };

  const handleSaveAllGalleryLocal = async () => {
    if (externalGalleryItems.length === 0 || busy) return;
    setBusy(true);
    let okCount = 0;
    let nextItems = [...(config.galleryItems || [])];
    try {
      for (let i = 0; i < externalGalleryItems.length; i += 1) {
        const item = externalGalleryItems[i];
        setDownloadingId(item.id);
        const res = await downloadMediaToSystem(item.url, {
          title: item.title || `galeria_${i + 1}`,
          kind: 'gallery',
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
          onChange({ ...config, galleryItems: nextItems });
        }
      }
      showMsg(
        okCount > 0
          ? `¡Listo! Se guardaron ${okCount} imagen(es) de la galería en el sistema. Ya corren 100% locales sin trabar el stream.`
          : 'El servidor bloqueó la descarga desde navegador (CORS). En tu APK Android TV se descargarán automáticamente sin bloqueo.'
      );
    } finally {
      setDownloadingId('');
      setBusy(false);
    }
  };

  const handleUploadGalleryFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setBusy(true);
    try {
      const candidates = [];
      for (const file of files) {
        const saved = await saveMediaFile(file, 'gallery');
        candidates.push({
          id: `gal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          title: file.name.replace(/\.[^.]+$/, ''),
          mediaId: saved.id,
          localSizeBytes: saved.size || file.size || 0,
          usbFileName: file.name,
          usbFingerprint: buildUsbFingerprint(file.name, saved.size || file.size || 0),
          url: '',
          enabled: true,
        });
      }
      const merged = mergeSyncedGalleryItems(config.galleryItems || [], candidates);
      if (merged.addedItems.length > 0) {
        onChange({
          ...config,
          galleryWidgetEnabled: true,
          galleryItems: merged.nextItems,
        });
        const dupNote =
          merged.skippedCount > 0 ? ` (${merged.skippedCount} duplicado(s) omitidos)` : '';
        showMsg(
          `Se agregaron ${merged.addedItems.length} imagen(es) a la galería y se activó el widget${dupNote}.`
        );
      } else {
        showMsg('Todas las imágenes seleccionadas ya existían en la galería (0 duplicados).');
      }
    } catch {
      showMsg('Error al guardar imágenes en la memoria local.');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleAddGalleryUrl = async (e) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    const title = titleInput.trim() || 'Imagen galería';

    let localMeta = { mediaId: '', localNativePath: '', localSizeBytes: 0 };
    let msg = 'Imagen agregada a la galería flotante.';

    if (urlSaveLocal && /^https?:\/\//i.test(trimmed)) {
      setBusy(true);
      try {
        const res = await downloadMediaToSystem(trimmed, {
          title,
          kind: 'gallery',
        });
        if (res.ok) {
          localMeta = {
            mediaId: res.mediaId || '',
            localNativePath: res.localNativePath || '',
            localSizeBytes: res.size || 0,
          };
          msg = `Imagen descargada y guardada en el sistema (${formatBytes(res.size)}). Ya no gastará Wi-Fi ni trabará el stream.`;
        } else if (res.corsBlocked) {
          msg =
            'Imagen agregada por URL. En navegador PC el servidor bloqueó CORS, pero en tu APK Android TV se guardará localmente en automático.';
        } else {
          showMsg(res.error || 'No se pudo descargar la imagen.');
          return;
        }
      } finally {
        setBusy(false);
      }
    }

    const item = {
      id: `gal_url_${Date.now()}`,
      title,
      url: trimmed,
      mediaId: localMeta.mediaId,
      localNativePath: localMeta.localNativePath,
      localSizeBytes: localMeta.localSizeBytes,
      enabled: true,
    };
    onChange({
      ...config,
      galleryWidgetEnabled: true,
      galleryItems: [item, ...(config.galleryItems || [])],
    });
    setUrlInput('');
    setTitleInput('');
    showMsg(msg);
  };

  const toggleGalleryItem = (id) => {
    onChange({
      ...config,
      galleryItems: (config.galleryItems || []).map((it) =>
        it.id === id ? { ...it, enabled: it.enabled === false } : it
      ),
    });
  };

  const moveGalleryItem = (idx, delta) => {
    const list = [...(config.galleryItems || [])];
    const target = idx + delta;
    if (target < 0 || target >= list.length) return;
    const [item] = list.splice(idx, 1);
    list.splice(target, 0, item);
    onChange({ ...config, galleryItems: list });
  };

  const removeGalleryItem = async (item) => {
    if (item.mediaId) {
      await deleteMediaFile(item.mediaId).catch(() => {});
    }
    if (item.localNativePath) {
      deleteNativeMediaIfAny(item.localNativePath);
    }
    onChange({
      ...config,
      galleryItems: (config.galleryItems || []).filter((it) => it.id !== item.id),
    });
  };

  const widgetTabs = [
    { id: 'clock', label: 'Reloj (6)', icon: Clock, on: Boolean(config.clockWidgetEnabled) },
    { id: 'gallery', label: 'Galería PNG', icon: Images, on: Boolean(config.galleryWidgetEnabled) },
    { id: 'calendar', label: 'Calendario 15d', icon: CalendarDays, on: Boolean(config.calendarWidgetEnabled) },
    { id: 'fortnight', label: 'Quincena 15d', icon: Tag, on: Boolean(config.fortnightWidgetEnabled) },
    { id: 'schedule', label: 'Horario Vivo', icon: Store, on: Boolean(config.scheduleWidgetEnabled) },
  ];

  return (
    <div className="space-y-5">
      {/* 5-Widget Subtab Hub */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-black/35 p-2">
        {widgetTabs.map((wt) => {
          const Icon = wt.icon;
          const active = activeWidgetTab === wt.id;
          return (
            <button
              key={wt.id}
              type="button"
              onClick={() => setActiveWidgetTab(wt.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition ${
                active
                  ? 'bg-cyan-400 text-slate-950 shadow'
                  : 'bg-white/[0.05] text-slate-200 hover:bg-white/12'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{wt.label}</span>
              {wt.on && (
                <span
                  className={`h-2 w-2 rounded-full ${
                    active ? 'bg-slate-950' : 'bg-emerald-400'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {feedback && (
        <div className="rounded-xl bg-cyan-500/15 border border-cyan-400/40 px-4 py-2.5 text-xs font-medium text-cyan-100">
          {feedback}
        </div>
      )}

      {/* SECTION 1: CLOCK WIDGET (6 LIVE DESIGNS) */}
      {activeWidgetTab === 'clock' && (
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400/20 text-cyan-300">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Widget de Reloj (6 Diseños)</h3>
              <p className="text-xs text-slate-400">
                Elige un diseño flotante sobre la pantalla y/o activa el reloj dentro del cintillo inferior.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2 text-xs font-bold text-white cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(config.clockWidgetEnabled)}
                onChange={(e) => onChange({ ...config, clockWidgetEnabled: e.target.checked })}
                className="h-4 w-4 accent-cyan-400"
              />
              <span>Activar Reloj Flotante</span>
            </label>

            <label className="inline-flex items-center gap-2 rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2 text-xs font-semibold text-cyan-200 cursor-pointer">
              <input
                type="checkbox"
                checked={config.tickerShowClock !== false}
                onChange={(e) => onChange({ ...config, tickerShowClock: e.target.checked })}
                className="h-4 w-4 accent-cyan-400"
              />
              <span>Reloj en el Cintillo</span>
            </label>
          </div>
        </div>

        {/* 6 Live Clock Style Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {CLOCK_WIDGET_STYLES.map((st) => {
            const active = (config.clockWidgetStyle || 'nexora-glass') === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() =>
                  onChange({
                    ...config,
                    clockWidgetStyle: st.id,
                    clockWidgetEnabled: true,
                  })
                }
                className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 text-left transition ${
                  active
                    ? 'border-cyan-400 bg-cyan-400/12 shadow-lg shadow-cyan-500/10'
                    : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-white">{st.name}</p>
                    <p className="text-[11px] text-slate-400">{st.desc}</p>
                  </div>
                  {active && (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-400 text-slate-950">
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </span>
                  )}
                </div>

                {/* Live Mini Clock Preview */}
                <div className="flex min-h-[104px] w-full items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-white/8 p-3 overflow-hidden">
                  <div className="scale-90 origin-center">
                    <ClockDesignPreview
                      styleId={st.id}
                      now={now}
                      use24h={config.clock24h}
                      showSeconds={config.clockWidgetShowSeconds !== false}
                      dateShort={dateShort}
                      size="sm"
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Clock Widget Position, Size, Opacity & Seconds */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">Posición en pantalla</p>
            <div className="grid grid-cols-2 gap-1.5">
              {POSITIONS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onChange({ ...config, clockWidgetPosition: p.id })}
                  className={`rounded-lg py-1.5 text-[11px] font-semibold transition ${
                    (config.clockWidgetPosition || 'top-left') === p.id
                      ? 'bg-cyan-400 text-slate-950'
                      : 'bg-white/8 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">Tamaño y Segundos</p>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'sm', label: 'Chico' },
                { id: 'md', label: 'Mediano' },
                { id: 'lg', label: 'Grande' },
              ].map((sz) => (
                <button
                  key={sz.id}
                  type="button"
                  onClick={() => onChange({ ...config, clockWidgetSize: sz.id })}
                  className={`rounded-lg py-1.5 text-[11px] font-semibold transition ${
                    (config.clockWidgetSize || 'md') === sz.id
                      ? 'bg-cyan-400 text-slate-950'
                      : 'bg-white/8 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  {sz.label}
                </button>
              ))}
            </div>
            <label className="inline-flex items-center gap-2 pt-1 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={config.clockWidgetShowSeconds !== false}
                onChange={(e) => onChange({ ...config, clockWidgetShowSeconds: e.target.checked })}
                className="h-3.5 w-3.5 accent-cyan-400"
              />
              <span>Mostrar segundos en vivo</span>
            </label>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold uppercase tracking-wider text-slate-300">Transparencia</span>
              <span className="font-mono text-cyan-200">{config.clockWidgetOpacity || 88}%</span>
            </div>
            <input
              type="range"
              min={25}
              max={100}
              step={5}
              value={config.clockWidgetOpacity || 88}
              onChange={(e) => onChange({ ...config, clockWidgetOpacity: Number(e.target.value) })}
              className="w-full accent-cyan-400"
            />
          </div>
        </div>
      </section>
      )}

      {/* SECTION 2: TRANSPARENT FLOATING GALLERY WIDGET WITH TRANSITIONS */}
      {activeWidgetTab === 'gallery' && (
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-300">
              <Images className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Widget de Galería Ultra (Collages · Bordes · Estilo Samsung)</h3>
              <p className="text-xs text-slate-400">
                6 diseños de collage modernos, tamaño ampliado hasta 880 px, esquinas redondeadas y animación inspirada en el menú inferior Samsung.
              </p>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 rounded-xl bg-emerald-400/15 border border-emerald-400/40 px-3.5 py-2 text-xs font-bold text-emerald-100 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(config.galleryWidgetEnabled)}
              onChange={(e) => onChange({ ...config, galleryWidgetEnabled: e.target.checked })}
              className="h-4 w-4 accent-emerald-400"
            />
            <span>Activar Galería Flotante</span>
          </label>
        </div>

        {/* ULTRA COLLAGE LAYOUT PICKER (6 LIVE VISUAL CARDS) */}
        <div className="rounded-2xl border border-emerald-400/25 bg-white/[0.03] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                Diseño de Galería / Collage (6 Estilos Ultra)
              </p>
              <p className="text-[11px] text-slate-400">
                Elige cómo se agrupan y rotan tus imágenes en pantalla. El borde redondeado se ajusta automáticamente al tamaño y proporción de cada foto aunque vayan cambiando.
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-black/45 border border-white/10 p-1 text-[10px] font-bold">
              <button
                type="button"
                onClick={() => onChange({ ...config, galleryWidgetImageFit: 'contain' })}
                className={`rounded-lg px-2.5 py-1 transition ${
                  (config.galleryWidgetImageFit || 'contain') === 'contain'
                    ? 'bg-emerald-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Ajustar borde a imagen
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...config, galleryWidgetImageFit: 'cover' })}
                className={`rounded-lg px-2.5 py-1 transition ${
                  config.galleryWidgetImageFit === 'cover'
                    ? 'bg-emerald-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Cuadro fijo (Recortar)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {GALLERY_COLLAGE_LAYOUTS.map((ly) => {
              const selected = (config.galleryWidgetLayout || 'samsung-dock') === ly.id;
              return (
                <button
                  key={ly.id}
                  type="button"
                  data-gallery-layout-option={ly.id}
                  onClick={() => onChange({ ...config, galleryWidgetLayout: ly.id })}
                  className={`flex flex-col gap-1.5 rounded-2xl border p-2.5 text-left transition ${
                    selected
                      ? 'border-emerald-400 bg-emerald-400/15 shadow-lg shadow-emerald-500/10'
                      : 'border-white/10 bg-black/30 hover:border-white/25 hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="rounded-xl bg-slate-950/80 border border-white/8 p-1.5">
                    <GalleryLayoutMiniPreview
                      layoutId={ly.id}
                      radiusPx={config.galleryWidgetRadiusPx ?? 22}
                      active={selected}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-xs font-bold text-white">{ly.name}</span>
                    <span
                      className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-extrabold ${
                        selected
                          ? 'bg-emerald-400 text-slate-950'
                          : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {ly.badge}
                    </span>
                  </div>
                  <p className="text-[10px] leading-snug text-slate-400 line-clamp-2">{ly.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* SAMSUNG SMART HUB BOTTOM-MENU ICON ANIMATION PICKER */}
        <div className="rounded-2xl border border-cyan-400/25 bg-cyan-500/[0.05] p-4 space-y-2.5">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
              Animación de Iconos · Inspiración Menú Inferior Samsung Smart TV
            </p>
            <p className="text-[11px] text-slate-300/85">
              Efecto elástico de foco, elevación y brillo diagonal inspirado en la barra Smart Hub de pantallas Samsung (GPU liviano para Mi Box 3).
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {GALLERY_SAMSUNG_ANIMATIONS.map((an) => {
              const selected = (config.galleryWidgetSamsungAnim || 'samsung-hub') === an.id;
              return (
                <button
                  key={an.id}
                  type="button"
                  data-gallery-anim-option={an.id}
                  onClick={() => onChange({ ...config, galleryWidgetSamsungAnim: an.id })}
                  className={`rounded-xl border p-2.5 text-left transition ${
                    selected
                      ? 'border-cyan-400 bg-cyan-400/20 text-white'
                      : 'border-white/10 bg-black/30 text-slate-300 hover:border-white/25 hover:bg-white/[0.06]'
                  }`}
                >
                  <p className="text-[11px] font-bold">{an.name}</p>
                  <p className="mt-0.5 text-[10px] leading-snug text-slate-400">{an.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Gallery Appearance Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="space-y-3">
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">Transición</p>
              <div className="grid grid-cols-2 gap-1.5">
                {GALLERY_TRANSITIONS.map((tr) => (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => onChange({ ...config, galleryWidgetTransition: tr.id })}
                    className={`rounded-lg py-1.5 px-2 text-[11px] font-semibold transition ${
                      (config.galleryWidgetTransition || 'fade') === tr.id
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-white/8 text-slate-300 hover:bg-white/15'
                    }`}
                  >
                    {tr.name}
                  </button>
                ))}
              </div>
              <label className="inline-flex items-center gap-2 pt-1 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.galleryWidgetTransparentBg !== false}
                  onChange={(e) => onChange({ ...config, galleryWidgetTransparentBg: e.target.checked })}
                  className="h-3.5 w-3.5 accent-emerald-400"
                />
                <span>Sin fondo (100% transparente)</span>
              </label>
            </div>

            {/* Rounded Corners Control (0px - 56px) */}
            <div className="rounded-xl bg-black/35 border border-cyan-400/25 p-2.5 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-cyan-200">Redondeo de esquinas</span>
                <span className="font-mono font-bold text-cyan-300">
                  {config.galleryWidgetRadiusPx ?? 22} px
                </span>
              </div>
              <input
                type="range"
                data-gallery-radius-slider
                min={0}
                max={56}
                step={2}
                value={config.galleryWidgetRadiusPx ?? 22}
                onChange={(e) =>
                  onChange({ ...config, galleryWidgetRadiusPx: Number(e.target.value) })
                }
                className="w-full accent-cyan-400"
              />
              <div className="flex gap-1">
                {[
                  { v: 0, label: 'Recto' },
                  { v: 14, label: '14px' },
                  { v: 24, label: '24px' },
                  { v: 36, label: '36px' },
                  { v: 52, label: '52px' },
                ].map((opt) => (
                  <button
                    key={opt.v}
                    type="button"
                    onClick={() => onChange({ ...config, galleryWidgetRadiusPx: opt.v })}
                    className={`flex-1 rounded-md py-0.5 text-[9px] font-bold transition ${
                      (config.galleryWidgetRadiusPx ?? 22) === opt.v
                        ? 'bg-cyan-400 text-slate-950'
                        : 'bg-white/8 text-slate-300 hover:bg-white/15'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Posición en pantalla
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {POSITIONS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...config,
                      galleryWidgetPosition: p.id,
                      galleryWidgetCenterOffset:
                        (config.galleryWidgetCenterOffset || 0) >= 100
                          ? 0
                          : config.galleryWidgetCenterOffset || 0,
                    })
                  }
                  className={`rounded-lg py-1.5 text-[11px] font-semibold transition ${
                    (config.galleryWidgetPosition || 'bottom-left') === p.id
                      ? 'bg-emerald-400 text-slate-950'
                      : 'bg-white/8 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  {p.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...config,
                    galleryWidgetPosition: 'center',
                    galleryWidgetCenterOffset: 100,
                  })
                }
                className={`col-span-2 rounded-lg py-1.5 text-[11px] font-bold transition ${
                  (config.galleryWidgetPosition || 'bottom-left') === 'center'
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-white/8 text-emerald-200 hover:bg-white/15'
                }`}
              >
                Centro de la pantalla
              </button>
            </div>

            {/* Pull gallery progressively closer to the center from the selected corner */}
            {(config.galleryWidgetPosition || 'bottom-left') !== 'center' && (
              <div className="rounded-xl bg-black/35 border border-emerald-400/25 p-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-emerald-200">Acercar al centro</span>
                  <span className="font-mono font-bold text-emerald-300">
                    {config.galleryWidgetCenterOffset || 0}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={config.galleryWidgetCenterOffset || 0}
                  onChange={(e) =>
                    onChange({ ...config, galleryWidgetCenterOffset: Number(e.target.value) })
                  }
                  className="w-full accent-emerald-400"
                />
                <div className="flex gap-1">
                  {[
                    { v: 0, label: 'Esquina' },
                    { v: 30, label: '30%' },
                    { v: 55, label: '55%' },
                    { v: 80, label: '80%' },
                  ].map((opt) => (
                    <button
                      key={opt.v}
                      type="button"
                      onClick={() =>
                        onChange({ ...config, galleryWidgetCenterOffset: opt.v })
                      }
                      className={`flex-1 rounded-md py-0.5 text-[9px] font-bold transition ${
                        (config.galleryWidgetCenterOffset || 0) === opt.v
                          ? 'bg-emerald-400 text-slate-950'
                          : 'bg-white/8 text-slate-300 hover:bg-white/15'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2.5">
            <div>
              <div className="flex items-center justify-between text-[11px] text-slate-300">
                <span>Transparencia</span>
                <span className="font-mono text-emerald-200">{config.galleryWidgetOpacity || 88}%</span>
              </div>
              <input
                type="range"
                min={15}
                max={100}
                step={5}
                value={config.galleryWidgetOpacity || 88}
                onChange={(e) => onChange({ ...config, galleryWidgetOpacity: Number(e.target.value) })}
                className="w-full accent-emerald-400"
              />
            </div>

            {/* Ultra Size Slider up to 880px (+520px more!) */}
            <div className="rounded-xl bg-black/35 border border-emerald-400/25 p-2.5 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-emerald-200">Tamaño Ultra</span>
                <span className="font-mono font-bold text-emerald-300">
                  {config.galleryWidgetSizePx || 320} px
                </span>
              </div>
              <input
                type="range"
                data-gallery-size-slider
                min={110}
                max={880}
                step={10}
                value={config.galleryWidgetSizePx || 320}
                onChange={(e) => onChange({ ...config, galleryWidgetSizePx: Number(e.target.value) })}
                className="w-full accent-emerald-400"
              />
              <div className="flex gap-1">
                {[
                  { v: 220, label: '220' },
                  { v: 380, label: '380' },
                  { v: 560, label: 'XL 560' },
                  { v: 720, label: '720' },
                  { v: 860, label: 'Mega' },
                ].map((opt) => (
                  <button
                    key={opt.v}
                    type="button"
                    onClick={() => onChange({ ...config, galleryWidgetSizePx: opt.v })}
                    className={`flex-1 rounded-md py-0.5 text-[9px] font-bold transition ${
                      (config.galleryWidgetSizePx || 320) === opt.v
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-white/8 text-slate-300 hover:bg-white/15'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] text-slate-300">
                <span>Cambio cada</span>
                <span className="font-mono text-emerald-200">{config.galleryWidgetDurationSec || 6} seg</span>
              </div>
              <input
                type="range"
                min={2}
                max={30}
                step={1}
                value={config.galleryWidgetDurationSec || 6}
                onChange={(e) =>
                  onChange({ ...config, galleryWidgetDurationSec: Number(e.target.value) })
                }
                className="w-full accent-emerald-400"
              />
            </div>
          </div>
        </div>

        {/* Warning Banner when any gallery image is still loading from an external URL */}
        {externalGalleryItems.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-3.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <CloudDownload className="h-5 w-5 shrink-0 text-emerald-300" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-white">
                  {externalGalleryItems.length} imagen(es) de galería cargando desde URL externa
                </p>
                <p className="text-[11px] text-slate-300/85">
                  Guárdalas permanentemente en el sistema para que al rotar cada {config.galleryWidgetDurationSec || 6}s no vuelvan a descargar por Wi-Fi ni traben el stream.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={handleSaveAllGalleryLocal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-300 disabled:opacity-50 transition"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{busy ? 'Guardando...' : 'Guardar todas en el sistema'}</span>
            </button>
          </div>
        )}

        {/* Upload PNGs or Add Image URL */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label
            tabIndex={0}
            role="button"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.currentTarget.querySelector('input[type="file"]')?.click();
              }
            }}
            className="cursor-pointer flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-emerald-400/40 bg-emerald-400/[0.06] p-4 text-xs font-bold text-emerald-100 hover:bg-emerald-400/[0.12] transition"
          >
            <Upload className="h-4 w-4 text-emerald-300" />
            <span>{busy ? 'Guardando...' : 'Subir imágenes SIN FONDO (PNG · WebP · SVG · GIF)'}</span>
            <input
              type="file"
              accept={TRANSPARENT_IMAGE_ACCEPT}
              multiple
              onChange={handleUploadGalleryFiles}
              className="hidden"
            />
          </label>

          <form onSubmit={handleAddGalleryUrl} className="space-y-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
            <div className="flex gap-2 items-center">
              <Link2 className="h-4 w-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                placeholder="Nombre"
                className="w-24 rounded-lg bg-black/40 border border-white/12 px-2.5 py-2 text-xs text-white placeholder-slate-500"
              />
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="URL imagen PNG o Google Drive"
                className="flex-1 min-w-0 rounded-lg bg-black/40 border border-white/12 px-2.5 py-2 text-xs text-white placeholder-slate-500"
              />
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-300 disabled:opacity-50 shrink-0"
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
              <span>Descargar y guardar permanentemente en el sistema (0 cortes de stream)</span>
            </label>
          </form>
        </div>

        {/* Automatic USB Startup Sync Card (Zero Duplicates) */}
        <div className="rounded-2xl border border-cyan-400/35 bg-cyan-500/[0.07] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cyan-400/20 text-cyan-300">
                <Usb className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-white">
                  Auto-carga desde USB al iniciar la app (0 duplicados)
                </p>
                <p className="text-[11px] text-slate-300/85">
                  Al abrir Nexora TV, lee automáticamente <code className="text-cyan-200">USB:/{config.galleryUsbFolder || USB_FOLDER_PRESETS.gallery}</code> (o <code className="text-cyan-200">USB:/galeria</code>), copia solo las fotos nuevas al almacenamiento interno y omite cualquier duplicado.
                </p>
              </div>
            </div>
            <label className="inline-flex items-center gap-2 rounded-xl bg-black/40 border border-cyan-400/35 px-3 py-1.5 text-xs font-bold text-cyan-100 cursor-pointer shrink-0">
              <input
                type="checkbox"
                data-gallery-usb-autosync
                checked={config.galleryUsbAutoSyncOnStart !== false}
                onChange={(e) =>
                  onChange({ ...config, galleryUsbAutoSyncOnStart: e.target.checked })
                }
                className="h-4 w-4 accent-cyan-400"
              />
              <span>Activar al iniciar</span>
            </label>
          </div>

          {hasNativeUsbMediaBridge() && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-cyan-200/85">
                Verificación automática por huella SHA-1 de archivo, nombre y tamaño.
              </span>
              <button
                type="button"
                data-gallery-usb-sync-now
                disabled={usbSyncBusy}
                onClick={handleManualUsbGallerySync}
                className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-cyan-300 disabled:opacity-50 transition"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${usbSyncBusy ? 'animate-spin' : ''}`} />
                <span>{usbSyncBusy ? 'Sincronizando USB...' : 'Sincronizar USB ahora (sin duplicados)'}</span>
              </button>
            </div>
          )}
        </div>

        {/* USB Specific-Folder Importer for Gallery Transparent PNGs */}
        <UsbFolderImporter
          defaultFolder={USB_FOLDER_PRESETS.gallery}
          folderValue={config.galleryUsbFolder ?? USB_FOLDER_PRESETS.gallery}
          onFolderChange={(val) => onChange({ ...config, galleryUsbFolder: val })}
          filter="image"
          storageKind="gallery"
          accentColor="emerald"
          onImportedItems={(imported) => {
            const merged = mergeSyncedGalleryItems(config.galleryItems || [], imported);
            if (merged.addedItems.length > 0) {
              onChange({
                ...config,
                galleryWidgetEnabled: true,
                galleryItems: merged.nextItems,
              });
              const dupNote =
                merged.skippedCount > 0
                  ? ` (${merged.skippedCount} ya existían — 0 duplicados)`
                  : ' (0 duplicados)';
              showMsg(
                `Se importaron ${merged.addedItems.length} imagen(es) nuevas de galería desde USB${dupNote}.`
              );
            } else {
              showMsg(
                `Esas ${merged.skippedCount || imported.length} imagen(es) ya estaban en tu galería (0 duplicados).`
              );
            }
          }}
        />

        {/* Gallery Items List with live visual thumbnails & expandable preview */}
        <div className="space-y-2" data-gallery-items-list>
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <span>Imágenes en la Galería ({(config.galleryItems || []).length})</span>
            <span className="text-[10px] font-normal normal-case text-slate-400">
              Toca una miniatura para verla en grande
            </span>
          </div>

          {(config.galleryItems || []).map((item, idx) => {
            const isLocal = isPromoSavedLocally(item);
            const isExternalHttp = Boolean(item.url && /^https?:\/\//i.test(item.url) && !isLocal);
            const thumbUrl = galleryThumbMap[item.id] || '';
            const dims = galleryDimMap[item.id];
            return (
              <div
                key={item.id}
                data-gallery-item-row={idx}
                className={`flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2 ${
                  item.enabled === false
                    ? 'border-white/5 bg-white/[0.02] opacity-55'
                    : 'border-white/10 bg-white/[0.04]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* Live Visual Thumbnail Preview (checkerboard preserves PNG transparency!) */}
                  <button
                    type="button"
                    data-gallery-thumb-btn={item.id}
                    onClick={() =>
                      thumbUrl && setPreviewItem({ item, url: thumbUrl, dims: dims || null })
                    }
                    title={thumbUrl ? `Ver vista previa de ${item.title || 'imagen'}` : 'Cargando vista previa'}
                    className="group relative alpha-checkerboard flex h-14 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/15 p-1 transition hover:border-emerald-400/70"
                  >
                    {thumbUrl ? (
                      <>
                        <img
                          src={thumbUrl}
                          alt={item.title || 'Vista previa'}
                          loading="lazy"
                          decoding="async"
                          onLoad={(e) => {
                            const nw = e.currentTarget.naturalWidth;
                            const nh = e.currentTarget.naturalHeight;
                            if (nw > 0 && nh > 0) {
                              setGalleryDimMap((prev) =>
                                prev[item.id]?.w === nw && prev[item.id]?.h === nh
                                  ? prev
                                  : { ...prev, [item.id]: { w: nw, h: nh } }
                              );
                            }
                          }}
                          className="max-h-full max-w-full object-contain bg-transparent"
                        />
                        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 group-hover:opacity-100 transition">
                          <Maximize2 className="h-3.5 w-3.5 text-white" />
                        </span>
                      </>
                    ) : (
                      <Images className="h-5 w-5 text-emerald-300/60" />
                    )}
                  </button>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      <p className="truncate text-xs font-semibold text-white">{item.title || 'Imagen'}</p>
                      {dims && (
                        <span className="shrink-0 rounded-md bg-white/8 border border-white/10 px-1.5 py-0.5 text-[9px] font-mono text-slate-300">
                          {dims.w}×{dims.h}
                        </span>
                      )}
                      {isLocal ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 px-2 py-0.5 text-[9px] font-bold text-emerald-200">
                          <CheckCircle2 className="h-2.5 w-2.5" />
                          <span>
                            En sistema{item.localSizeBytes ? ` · ${formatBytes(item.localSizeBytes)}` : ''}
                          </span>
                        </span>
                      ) : (
                        <span className="inline-flex shrink-0 items-center rounded-full bg-amber-500/15 border border-amber-400/35 px-2 py-0.5 text-[9px] font-bold text-amber-200">
                          URL externa
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[10px] text-slate-400 mt-0.5">
                      {isLocal
                        ? item.url?.startsWith('data:')
                          ? 'Imagen integrada (local)'
                          : item.usbSourcePath
                            ? `USB sincronizada (${item.usbFileName || item.title}) · sin duplicados`
                            : 'Imagen guardada permanentemente en el sistema (0 Wi-Fi)'
                        : 'Imagen externa — guárdala en el sistema para evitar cortes'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {isExternalHttp && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleSaveSingleGalleryLocal(item)}
                      title="Descargar y guardar en el sistema"
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-400/20 border border-emerald-400/40 px-2 py-1 text-[10px] font-bold text-emerald-200 hover:bg-emerald-400/30 disabled:opacity-50"
                    >
                      <Download className="h-3 w-3" />
                      <span>{downloadingId === item.id ? 'Bajando...' : 'Guardar'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleGalleryItem(item.id)}
                    aria-label={item.enabled === false ? 'Mostrar imagen' : 'Ocultar imagen'}
                    title={item.enabled === false ? 'Mostrar imagen' : 'Ocultar imagen'}
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/8 text-slate-200 hover:bg-white/15"
                  >
                    {item.enabled === false ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5 text-emerald-300" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => moveGalleryItem(idx, -1)}
                    disabled={idx === 0}
                    aria-label={`Subir ${item.title || 'imagen'}`}
                    title="Subir"
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/8 text-slate-300 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveGalleryItem(idx, 1)}
                    disabled={idx === (config.galleryItems || []).length - 1}
                    aria-label={`Bajar ${item.title || 'imagen'}`}
                    title="Bajar"
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/8 text-slate-300 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeGalleryItem(item)}
                    aria-label={`Eliminar ${item.title || 'imagen'}`}
                    title="Eliminar"
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-500/30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Full-Size Gallery Image Preview Lightbox */}
        {previewItem && (
          <div
            data-tv-nav-scope="gallery-preview"
            data-gallery-lightbox
            onClick={() => setPreviewItem(null)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl nexora-glass border border-white/15 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-white">
                    {previewItem.item.title || 'Vista previa de imagen'}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {previewItem.dims ? `${previewItem.dims.w} × ${previewItem.dims.h} px` : 'Vista previa'}
                    {previewItem.item.localSizeBytes
                      ? ` · ${formatBytes(previewItem.item.localSizeBytes)}`
                      : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const target = previewItem.item;
                      setPreviewItem(null);
                      removeGalleryItem(target);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/20 border border-rose-400/35 px-3 py-1.5 text-xs font-bold text-rose-200 hover:bg-rose-500/35 transition"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Eliminar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewItem(null)}
                    className="inline-flex items-center gap-1 rounded-xl bg-white/12 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/20 transition"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Cerrar</span>
                  </button>
                </div>
              </div>
              <div className="alpha-checkerboard flex flex-1 min-h-[260px] items-center justify-center p-5 overflow-hidden">
                <img
                  src={previewItem.url}
                  alt={previewItem.item.title || 'Vista previa'}
                  className="max-h-[64vh] max-w-full rounded-xl object-contain shadow-2xl"
                />
              </div>
            </div>
          </div>
        )}
      </section>
      )}

      {/* SECTION 3: 15-DAY ROLLING CALENDAR & KEY DATES */}
      {activeWidgetTab === 'calendar' && (
        <CalendarWidgetPanel config={config} onChange={onChange} now={now} />
      )}

      {/* SECTION 4: 15-DAY AUTO-ROTATING FORTNIGHT CAMPAIGN */}
      {activeWidgetTab === 'fortnight' && (
        <FortnightWidgetPanel config={config} onChange={onChange} now={now} />
      )}

      {/* SECTION 5: LIVE OPEN/CLOSED + SHIFT MESSAGES + WEATHER + EXPIRING NOTICE */}
      {activeWidgetTab === 'schedule' && (
        <ScheduleWidgetPanel config={config} onChange={onChange} now={now} weather={weather} />
      )}
    </div>
  );
}
