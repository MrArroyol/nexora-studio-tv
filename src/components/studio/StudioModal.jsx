import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpToLine,
  Check,
  Clock,
  CloudDownload,
  Database,
  Download,
  FolderSearch,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Link2,
  Megaphone,
  Package,
  Play,
  RotateCcw,
  Snowflake,
  Sparkles,
  Tv,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import {
  ACCENT_THEMES,
  DEFAULT_CONFIG,
  LAYOUT_OPTIONS,
  PROMO_QUALITY_OPTIONS,
  STREAM_FPS_OPTIONS,
  STREAM_QUALITY_OPTIONS,
  TICKER_FONT_OPTIONS,
  TICKER_INTERLUDE_DESIGNS,
  TICKER_INTERLUDE_DESIGN_MODE_OPTIONS,
  TICKER_INTERLUDE_DURATION_MODE_OPTIONS,
  TICKER_INTERLUDE_POSITION_OPTIONS,
  TICKER_INTERLUDE_SIZE_OPTIONS,
  TOP_BAR_STYLE_OPTIONS,
  TRANSPARENT_IMAGE_ACCEPT,
  USB_FOLDER_PRESETS,
  WALLPAPER_PRESETS,
} from '../../data/defaults';
import { TickerDesignActionPreview } from '../TickerInterludeStage';
import UsbFolderImporter from './UsbFolderImporter';
import SideOverlayEditor from './SideOverlayEditor';
import { deleteMediaFile, formatBytes, saveMediaFile } from '../../lib/mediaDb';
import {
  countPortableThemeMedia,
  exportLightConfigJson,
  exportThemePackage,
  hasNativeTvBridge,
  importThemeFromNativePath,
  importThemeFromUrl,
  importThemePackage,
  listNativeDeviceThemes,
} from '../../lib/themeBundle';
import SourcesEditor from './SourcesEditor';
import PromosEditor from './PromosEditor';
import WidgetsEditor from './WidgetsEditor';
import ChristmasEditor from './ChristmasEditor';
import { focusFirstInScope, scrollAndFocusEdge } from '../../lib/tvRemoteNav';

const TABS = [
  { id: 'layouts', label: 'Diseños', icon: LayoutGrid },
  { id: 'christmas', label: 'Navidad (Especial)', icon: Snowflake, festive: true },
  { id: 'sources', label: 'Fuentes TV', icon: Tv },
  { id: 'promos', label: 'Promocionales', icon: Megaphone },
  { id: 'widgets', label: 'Widgets (5 disponibles)', icon: Clock },
  { id: 'overlay', label: 'Capa Frontal (Sin Fondo)', icon: Layers },
  { id: 'brand', label: 'Negocio y Cintillo', icon: Sparkles },
  { id: 'audio', label: 'Audio y Mi Box', icon: Volume2 },
  { id: 'wallpapers', label: 'Fondos', icon: ImageIcon },
  { id: 'sync', label: 'Tema y Respaldo', icon: Package },
  { id: 'guide', label: 'Guía Mi Box 3', icon: HelpCircle },
];

export default function StudioModal({
  openTab,
  config,
  onChange,
  onSelectTab,
  onClose,
  onPlayChannel,
  onTriggerTakeover,
  onTriggerInterlude,
  onSyncRemoteNow,
  syncStatus,
  onLoadFromDb,
  onSaveToDb,
  dbStatus,
  weather,
  now,
  dateShort,
}) {
  const [tickerDraft, setTickerDraft] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [themeBusy, setThemeBusy] = useState(false);
  const [themeProgress, setThemeProgress] = useState('');
  const [themeImportUrl, setThemeImportUrl] = useState('');
  const [nativeThemeFiles, setNativeThemeFiles] = useState([]);
  const [edgeApiResult, setEdgeApiResult] = useState(null);
  const [edgeApiBusy, setEdgeApiBusy] = useState(false);
  const modalRef = useRef(null);
  const contentRef = useRef(null);

  // Reset content scroll when switching tabs and focus first logical item when modal opens
  useEffect(() => {
    if (!openTab) return undefined;
    if (contentRef.current) {
      contentRef.current.scrollTop = 0;
    }
    const raf = requestAnimationFrame(() => {
      const active = document.activeElement;
      const inModal = active && modalRef.current && modalRef.current.contains(active);
      if (!inModal && modalRef.current) {
        focusFirstInScope(modalRef.current);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [openTab]);

  if (!openTab) return null;

  const handleTestEdgeApi = async () => {
    setEdgeApiBusy(true);
    try {
      const res = await fetch('/api/screen?mode=check', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setEdgeApiResult({ ok: true, data });
      if (data?.geo?.city) {
        onChange({ ...config, city: data.geo.city });
        flashNote(`Edge API activa · Ciudad detectada: ${data.geo.city}`);
      } else {
        flashNote('Edge API /api/screen respondió correctamente.');
      }
    } catch {
      setEdgeApiResult({
        ok: false,
        error: 'Endpoint disponible al desplegar en Netlify o al correr `netlify dev`.',
      });
    } finally {
      setEdgeApiBusy(false);
    }
  };

  const flashNote = (msg) => {
    setStatusNote(msg);
    setTimeout(() => setStatusNote(''), 4000);
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (config.logoMediaId) {
      await deleteMediaFile(config.logoMediaId).catch(() => {});
    }
    const saved = await saveMediaFile(file, 'logo');
    onChange({ ...config, logoMediaId: saved.id, logoUrl: '' });
    flashNote('Logo del negocio actualizado.');
    e.target.value = '';
  };

  const handleWallpaperUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (config.customWallpaperMediaId) {
      await deleteMediaFile(config.customWallpaperMediaId).catch(() => {});
    }
    const saved = await saveMediaFile(file, 'wallpaper');
    onChange({ ...config, customWallpaperMediaId: saved.id, customWallpaperUrl: '' });
    flashNote('Fondo personalizado guardado en memoria local.');
    e.target.value = '';
  };

  const handleExportThemePack = async () => {
    setThemeBusy(true);
    setThemeProgress('Preparando tema completo...');
    try {
      const result = await exportThemePackage(config, setThemeProgress);
      const whereTxt = result.savedToNativeDownloads
        ? `Guardado en Descargas: ${result.savedPath}`
        : `Descargado: ${result.filename}`;
      const permHint = result.fallback
        ? ' (Nota: concede permiso de almacenamiento en Android para guardarlo en la carpeta pública Download/)'
        : '';
      const summary = `${whereTxt} · ${result.bundledCount} archivo(s) multimedia (${formatBytes(result.packageBytes)})${permHint}`;
      setThemeProgress(summary);
      if (hasNativeTvBridge()) {
        setNativeThemeFiles(listNativeDeviceThemes());
      }
      flashNote(
        result.savedToNativeDownloads
          ? `Tema guardado en Descargas (${result.filename})`
          : 'Tema completo exportado con todos tus archivos.'
      );
    } catch (err) {
      setThemeProgress(err?.message || 'No se pudo exportar el tema completo.');
      flashNote('Error al exportar el tema.');
    } finally {
      setThemeBusy(false);
    }
  };

  const handleImportThemePack = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setThemeBusy(true);
    setThemeProgress('Importando tema...');
    try {
      const result = await importThemePackage(file, setThemeProgress);
      onChange(result.config);
      const summary = result.isFullBundle
        ? `Tema "${result.themeName}" importado con éxito (${result.restoredMediaCount} archivo(s) multimedia restaurados).`
        : `Configuración "${result.themeName}" importada correctamente.`;
      setThemeProgress(summary);
      flashNote(summary);
    } catch (err) {
      setThemeProgress(err?.message || 'El archivo de tema no es válido.');
      flashNote('El archivo seleccionado no es válido.');
    } finally {
      setThemeBusy(false);
      e.target.value = '';
    }
  };

  const handleImportThemeByUrl = async (e) => {
    e?.preventDefault?.();
    if (!themeImportUrl.trim()) {
      setThemeProgress('Pega un enlace directo a tu archivo .nexora.json (GitHub, Google Drive, Dropbox o bit.ly).');
      return;
    }
    setThemeBusy(true);
    setThemeProgress('Descargando tema desde URL...');
    try {
      const result = await importThemeFromUrl(themeImportUrl.trim(), setThemeProgress);
      onChange(result.config);
      const summary = `Tema "${result.themeName}" descargado e importado (${result.restoredMediaCount} archivo(s) multimedia restaurados).`;
      setThemeProgress(summary);
      setThemeImportUrl('');
      flashNote(summary);
    } catch (err) {
      setThemeProgress(err?.message || 'No se pudo descargar el tema desde esa URL.');
      flashNote('Error descargando tema desde URL.');
    } finally {
      setThemeBusy(false);
    }
  };

  const handleScanNativeThemes = () => {
    const found = listNativeDeviceThemes();
    setNativeThemeFiles(found);
    if (found.length === 0) {
      setThemeProgress(
        'No se encontraron archivos .nexora.json en Descargas ni en memorias USB conectadas.'
      );
    } else {
      setThemeProgress(`Se encontraron ${found.length} archivo(s) en tu TV Box. Elige uno para importarlo:`);
    }
  };

  const handleImportNativeThemeFile = async (filePath) => {
    setThemeBusy(true);
    try {
      const result = await importThemeFromNativePath(filePath, setThemeProgress);
      onChange(result.config);
      const summary = `Tema "${result.themeName}" restaurado desde almacenamiento (${result.restoredMediaCount} archivo(s)).`;
      setThemeProgress(summary);
      flashNote(summary);
    } catch (err) {
      setThemeProgress(err?.message || 'No se pudo leer el archivo local.');
    } finally {
      setThemeBusy(false);
    }
  };

  const handleExportJson = async () => {
    setThemeBusy(true);
    setThemeProgress('Guardando respaldo JSON ligero...');
    try {
      const res = await exportLightConfigJson(config, setThemeProgress);
      const summary = res.savedToNativeDownloads
        ? `Respaldo ligero guardado en Descargas: ${res.savedPath} (${formatBytes(res.packageBytes)})`
        : `Archivo JSON ligero descargado (${res.filename} · ${formatBytes(res.packageBytes)}).`;
      setThemeProgress(summary);
      if (hasNativeTvBridge()) {
        setNativeThemeFiles(listNativeDeviceThemes());
      }
      flashNote(
        res.savedToNativeDownloads
          ? `JSON guardado en Descargas (${res.filename})`
          : 'Archivo JSON ligero descargado (solo ajustes y enlaces).'
      );
    } catch (err) {
      setThemeProgress(err?.message || 'No se pudo guardar el archivo JSON ligero.');
      flashNote('Error al exportar JSON ligero.');
    } finally {
      setThemeBusy(false);
    }
  };

  const addTickerLine = () => {
    if (!tickerDraft.trim()) return;
    onChange({
      ...config,
      tickerMessages: [...config.tickerMessages, tickerDraft.trim()],
    });
    setTickerDraft('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 md:p-6"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        data-tv-nav-scope="studio"
        onClick={(e) => e.stopPropagation()}
        className="flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl nexora-glass shadow-2xl shadow-black/80"
      >
        {/* Top Modal Header */}
        <div
          data-tv-nav-zone="header"
          className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-6 py-4"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-cyan-300">
              NEXORA STUDIO · PANEL DE CONFIGURACIÓN
            </p>
            <h2 className="text-base font-bold text-white">{config.businessName}</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {statusNote && (
              <span className="rounded-full bg-cyan-400/20 border border-cyan-400/35 px-3 py-1 text-xs font-medium text-cyan-100">
                {statusNote}
              </span>
            )}
            <button
              type="button"
              data-tv-jump-top
              onClick={() => scrollAndFocusEdge(contentRef.current, 'top')}
              title="Ir al principio de esta sección"
              className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/15 px-3 py-1.5 text-[11px] font-bold text-slate-200 hover:bg-white/20 transition"
            >
              <ArrowUpToLine className="h-3.5 w-3.5 text-cyan-300" />
              <span>Inicio</span>
            </button>
            <button
              type="button"
              data-tv-jump-bottom
              onClick={() => scrollAndFocusEdge(contentRef.current, 'bottom')}
              title="Ir directamente al último botón de esta sección"
              className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/15 px-3 py-1.5 text-[11px] font-bold text-slate-200 hover:bg-white/20 transition"
            >
              <ArrowDownToLine className="h-3.5 w-3.5 text-emerald-300" />
              <span>Final</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-full bg-white text-slate-950 px-4 py-1.5 text-xs font-bold hover:bg-cyan-200 transition"
            >
              <X className="h-3.5 w-3.5" />
              <span>Volver a TV</span>
            </button>
          </div>
        </div>

        {/* Body: Sidebar + Content */}
        <div className="flex flex-1 min-h-0 flex-col md:flex-row">
          {/* Navigation Rail */}
          <nav
            data-tv-nav-zone="sidebar"
            className="flex md:w-56 shrink-0 flex-row md:flex-col gap-1 overflow-x-auto md:overflow-y-auto border-b md:border-b-0 md:border-r border-white/10 p-3"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = openTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-tv-active-tab={active ? 'true' : undefined}
                  onClick={() => onSelectTab(tab.id)}
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                    active
                      ? tab.festive
                        ? 'bg-amber-400/20 border border-amber-300/60 text-amber-100'
                        : 'bg-cyan-400/20 border border-cyan-400/50 text-white'
                      : tab.festive
                        ? 'text-amber-200 hover:bg-amber-400/12 border border-amber-400/25'
                        : 'text-slate-300 hover:bg-white/[0.06] hover:text-white border border-transparent'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      tab.festive
                        ? 'text-amber-300'
                        : active
                          ? 'text-cyan-300'
                          : 'text-slate-400'
                    }`}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Active Editor Pane */}
          <div
            ref={contentRef}
            data-tv-nav-zone="content"
            className="flex-1 overflow-y-auto p-5 md:p-6"
          >
            {/* TAB: LAYOUTS */}
            {openTab === 'layouts' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-white">Diseños de Pantalla en Vivo</h3>
                  <p className="text-xs text-slate-400">
                    Cambia al instante cómo se combinan tu espacio de entretenimiento y tus videos promocionales.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {LAYOUT_OPTIONS.map((opt) => {
                    const active = config.layout === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onChange({ ...config, layout: opt.id })}
                        className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                          active
                            ? 'border-cyan-400 bg-cyan-400/12 shadow-lg shadow-cyan-500/10'
                            : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between mb-2">
                          <span className="text-sm font-bold text-white">{opt.name}</span>
                          {active && (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-cyan-400 text-slate-950">
                              <Check className="h-3.5 w-3.5 stroke-[3]" />
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">{opt.desc}</p>
                      </button>
                    );
                  })}
                </div>

                {/* Split Ratio & PiP Corner & Bar Toggles */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      Proporción Pantalla Dividida (TV vs Promo)
                    </p>
                    <div className="flex gap-2">
                      {[60, 65, 68, 72, 75].map((ratio) => (
                        <button
                          key={ratio}
                          type="button"
                          onClick={() => onChange({ ...config, splitRatio: ratio })}
                          className={`flex-1 rounded-xl py-2 text-xs font-bold transition ${
                            config.splitRatio === ratio
                              ? 'bg-cyan-400 text-slate-950'
                              : 'bg-white/8 text-slate-200 hover:bg-white/15'
                          }`}
                        >
                          {ratio}/{100 - ratio}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      Esquina de Ventana Flotante (PiP)
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'top-right', label: 'Arriba Der.' },
                        { id: 'bottom-right', label: 'Abajo Der.' },
                        { id: 'bottom-left', label: 'Abajo Izq.' },
                      ].map((corner) => (
                        <button
                          key={corner.id}
                          type="button"
                          onClick={() => onChange({ ...config, pipCorner: corner.id })}
                          className={`rounded-xl py-2 text-xs font-semibold transition ${
                            config.pipCorner === corner.id
                              ? 'bg-cyan-400 text-slate-950'
                              : 'bg-white/8 text-slate-200 hover:bg-white/15'
                          }`}
                        >
                          {corner.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex flex-wrap gap-5">
                    <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-white cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.showTopBar}
                        onChange={(e) => onChange({ ...config, showTopBar: e.target.checked })}
                        className="h-4 w-4 accent-cyan-400"
                      />
                      <span>Mostrar barra superior (marca, hora y Ajustes)</span>
                    </label>
                    <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-white cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.showTicker}
                        onChange={(e) => onChange({ ...config, showTicker: e.target.checked })}
                        className="h-4 w-4 accent-cyan-400"
                      />
                      <span>Mostrar cintillo comercial inferior</span>
                    </label>
                    <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-emerald-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.showTickerInTvOnly !== false}
                        onChange={(e) =>
                          onChange({ ...config, showTickerInTvOnly: e.target.checked })
                        }
                        className="h-4 w-4 accent-emerald-400"
                      />
                      <span>Mostrar cintillo también en “Solo TV”</span>
                    </label>
                  </div>

                  {/* Top Bar Style Picker (Transparent Café Minimal vs Classic Full Studio) */}
                  <div className="w-full pt-2 border-t border-white/10 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-amber-200/90">
                      Diseño de Barra Superior (Marca y Ajustes)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {TOP_BAR_STYLE_OPTIONS.map((opt) => {
                        const selected = (config.topBarStyle || 'cafe-minimal') === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            data-topbar-style-option={opt.id}
                            onClick={() =>
                              onChange({ ...config, topBarStyle: opt.id, showTopBar: true })
                            }
                            className={`rounded-xl border p-3 text-left transition ${
                              selected
                                ? 'border-amber-300/80 bg-amber-300/12 text-white'
                                : 'border-white/10 bg-black/30 text-slate-300 hover:bg-white/[0.06]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-white">{opt.name}</span>
                              {selected && (
                                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-300 text-slate-950">
                                  <Check className="h-3 w-3 stroke-[3]" />
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-[11px] leading-snug text-slate-300/80">
                              {opt.desc}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectTab('brand')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400/18 border border-cyan-400/40 px-3 py-1.5 text-[11px] font-bold text-cyan-200 hover:bg-cyan-400/28 transition"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>6 Diseños Creativos de Cintillo →</span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB: SPECIAL CHRISTMAS EDITION (VISUALS + YOUTUBE & AI CHANNELS) */}
            {openTab === 'christmas' && (
              <ChristmasEditor
                config={config}
                onChange={onChange}
                onPlayChannel={(id) => {
                  onPlayChannel(id);
                  onClose();
                }}
              />
            )}

            {/* TAB: ENTERTAINMENT SOURCES */}
            {openTab === 'sources' && (
              <SourcesEditor
                config={config}
                onChange={onChange}
                onPlayChannel={(id) => {
                  onPlayChannel(id);
                  onClose();
                }}
              />
            )}

            {/* TAB: PROMO MANAGER */}
            {openTab === 'promos' && (
              <PromosEditor
                config={config}
                onChange={onChange}
                onTriggerTakeover={() => {
                  onTriggerTakeover();
                  onClose();
                }}
              />
            )}

            {/* TAB: WIDGETS (5 WIDGETS: CLOCK, GALLERY, 15D CALENDAR, FORTNIGHT CAMPAIGN, LIVE SCHEDULE) */}
            {openTab === 'widgets' && (
              <WidgetsEditor
                config={config}
                onChange={onChange}
                weather={weather}
                now={now || new Date()}
                dateShort={dateShort || ''}
              />
            )}

            {/* TAB: FRONTMOST LATERAL TRANSPARENT DESIGN LAYER */}
            {openTab === 'overlay' && (
              <SideOverlayEditor config={config} onChange={onChange} />
            )}

            {/* TAB: BRAND & COMMERCIAL TICKER */}
            {openTab === 'brand' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-white">Identidad del Negocio y Cintillo</h3>
                  <p className="text-xs text-slate-400">
                    Personaliza nombre, logo, clima, red Wi-Fi de clientes y avisos animados.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Nombre del negocio / pantalla
                    </label>
                    <input
                      type="text"
                      value={config.businessName}
                      onChange={(e) => onChange({ ...config, businessName: e.target.value })}
                      className="mt-1 w-full rounded-xl bg-black/40 border border-white/12 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Ciudad para el clima en vivo
                    </label>
                    <input
                      type="text"
                      value={config.city}
                      onChange={(e) => onChange({ ...config, city: e.target.value })}
                      placeholder="Ej. Monterrey, Lima, Guadalajara..."
                      className="mt-1 w-full rounded-xl bg-black/40 border border-white/12 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Nombre Wi-Fi para clientes
                    </label>
                    <input
                      type="text"
                      value={config.wifiName}
                      onChange={(e) => onChange({ ...config, wifiName: e.target.value })}
                      className="mt-1 w-full rounded-xl bg-black/40 border border-white/12 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Contraseña Wi-Fi (para tarjeta QR)
                    </label>
                    <input
                      type="text"
                      value={config.wifiPassword}
                      onChange={(e) => onChange({ ...config, wifiPassword: e.target.value })}
                      className="mt-1 w-full rounded-xl bg-black/40 border border-white/12 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                </div>

                {/* Logo (Large & Transparent Broadcast Watermark Controls) & Accent */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                        Logo Grande y Transparente
                      </p>
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-cyan-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={config.logoOverlayEnabled !== false}
                          onChange={(e) =>
                            onChange({ ...config, logoOverlayEnabled: e.target.checked })
                          }
                          className="h-3.5 w-3.5 accent-cyan-400"
                        />
                        <span>Sobre el video</span>
                      </label>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <label
                        tabIndex={0}
                        role="button"
                        className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>Subir Logo sin fondo (PNG/WebP/SVG)</span>
                        <input
                          type="file"
                          accept={TRANSPARENT_IMAGE_ACCEPT}
                          onChange={handleLogoUpload}
                          className="hidden"
                        />
                      </label>
                      {(config.logoMediaId || config.logoLocalNativePath || config.logoUrl) && (
                        <button
                          type="button"
                          onClick={() =>
                            onChange({
                              ...config,
                              logoMediaId: '',
                              logoLocalNativePath: '',
                              logoUrl: '',
                            })
                          }
                          className="rounded-xl bg-rose-500/20 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/30"
                        >
                          Quitar logo
                        </button>
                      )}
                    </div>

                    <UsbFolderImporter
                      defaultFolder={USB_FOLDER_PRESETS.logo}
                      filter="image"
                      single
                      storageKind="logo"
                      accentColor="cyan"
                      onImportedItems={(imported) => {
                        const first = imported[0];
                        if (!first) return;
                        onChange({
                          ...config,
                          logoMediaId: first.mediaId || '',
                          logoLocalNativePath: first.localNativePath || '',
                          logoUrl: '',
                        });
                        flashNote('Logo transparente importado desde USB al sistema.');
                      }}
                    />

                    <input
                      type="url"
                      value={config.logoUrl || ''}
                      onChange={(e) =>
                        onChange({ ...config, logoUrl: e.target.value, logoMediaId: '' })
                      }
                      placeholder="O pega URL de logo PNG transparente (útil en Android TV)"
                      className="w-full rounded-xl bg-black/40 border border-white/12 px-3 py-2 text-xs text-white placeholder-slate-500"
                    />

                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between text-[11px] text-slate-300">
                        <span>Tamaño del logo sobre el video</span>
                        <span className="font-mono text-cyan-200">{config.logoSizePx || 104} px</span>
                      </div>
                      <input
                        type="range"
                        min={48}
                        max={180}
                        step={4}
                        value={config.logoSizePx || 104}
                        onChange={(e) =>
                          onChange({ ...config, logoSizePx: Number(e.target.value) })
                        }
                        className="w-full accent-cyan-400"
                      />

                      <div className="flex items-center justify-between text-[11px] text-slate-300">
                        <span>Transparencia (para no estorbar el video)</span>
                        <span className="font-mono text-cyan-200">{config.logoOpacity || 62}%</span>
                      </div>
                      <input
                        type="range"
                        min={15}
                        max={100}
                        step={5}
                        value={config.logoOpacity || 62}
                        onChange={(e) =>
                          onChange({ ...config, logoOpacity: Number(e.target.value) })
                        }
                        className="w-full accent-cyan-400"
                      />

                      <div className="grid grid-cols-4 gap-1.5 pt-1">
                        {[
                          { id: 'top-left', label: 'Arriba Izq' },
                          { id: 'top-right', label: 'Arriba Der' },
                          { id: 'bottom-left', label: 'Abajo Izq' },
                          { id: 'bottom-right', label: 'Abajo Der' },
                        ].map((pos) => (
                          <button
                            key={pos.id}
                            type="button"
                            onClick={() => onChange({ ...config, logoOverlayPosition: pos.id })}
                            className={`rounded-lg py-1.5 text-[10px] font-semibold transition ${
                              (config.logoOverlayPosition || 'top-right') === pos.id
                                ? 'bg-cyan-400 text-slate-950'
                                : 'bg-white/8 text-slate-300 hover:bg-white/15'
                            }`}
                          >
                            {pos.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      Color de Acento Nexora
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      {Object.entries(ACCENT_THEMES).map(([key, theme]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => onChange({ ...config, accent: key })}
                          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                            config.accent === key
                              ? 'border-white bg-white/15 text-white'
                              : 'border-white/10 bg-black/30 text-slate-300'
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full"
                            style={{ backgroundColor: theme.hex }}
                          />
                          <span>{theme.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Ticker Typography, Bold, Clock Option & Messages */}
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      Cintillo Comercial (Tipografía, Negritas, Reloj y Mensajes)
                    </p>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span>Velocidad:</span>
                      <input
                        type="range"
                        min={15}
                        max={65}
                        value={config.tickerSpeed}
                        onChange={(e) =>
                          onChange({ ...config, tickerSpeed: Number(e.target.value) })
                        }
                        className="w-24 accent-cyan-400"
                      />
                      <span>{config.tickerSpeed}s</span>
                    </div>
                  </div>

                  {/* Font Family Selector (6 fonts with real preview) */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Tipografía del Cintillo
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {TICKER_FONT_OPTIONS.map((font) => {
                        const active = (config.tickerFont || 'sans') === font.id;
                        return (
                          <button
                            key={font.id}
                            type="button"
                            onClick={() => onChange({ ...config, tickerFont: font.id })}
                            className={`rounded-xl border px-3 py-2 text-left transition ${
                              active
                                ? 'border-cyan-400 bg-cyan-400/15 text-white'
                                : 'border-white/10 bg-black/30 text-slate-300 hover:bg-white/10'
                            }`}
                          >
                            <p
                              className={`text-sm truncate ${config.tickerBold !== false ? 'font-bold' : 'font-normal'}`}
                              style={{ fontFamily: font.family }}
                            >
                              {font.name}
                            </p>
                            <p className="text-[10px] text-slate-400">Aa Bb 123 · Promo</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bold, Text Size & Ticker Clock Toggles */}
                  <div className="flex flex-wrap items-center gap-4 rounded-xl bg-black/30 border border-white/8 px-3.5 py-2.5">
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-white cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.tickerBold !== false}
                        onChange={(e) => onChange({ ...config, tickerBold: e.target.checked })}
                        className="h-4 w-4 accent-cyan-400"
                      />
                      <span>Negritas (Bold)</span>
                    </label>

                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.tickerShowClock !== false}
                        onChange={(e) => onChange({ ...config, tickerShowClock: e.target.checked })}
                        className="h-4 w-4 accent-cyan-400"
                      />
                      <span>Incluir reloj en el cintillo</span>
                    </label>

                    <div className="flex items-center gap-1.5 ml-auto text-xs text-slate-300">
                      <span>Tamaño:</span>
                      {[
                        { id: 'sm', label: 'Chico' },
                        { id: 'md', label: 'Medio' },
                        { id: 'lg', label: 'Grande' },
                      ].map((sz) => (
                        <button
                          key={sz.id}
                          type="button"
                          onClick={() => onChange({ ...config, tickerSize: sz.id })}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                            (config.tickerSize || 'md') === sz.id
                              ? 'bg-cyan-400 text-slate-950'
                              : 'bg-white/10 text-slate-300'
                          }`}
                        >
                          {sz.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={tickerDraft}
                      onChange={(e) => setTickerDraft(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addTickerLine()}
                      placeholder="Escribe un aviso o promoción (ej. Jueves de 2x1 en bebidas)"
                      className="flex-1 rounded-xl bg-black/40 border border-white/12 px-3.5 py-2 text-xs text-white placeholder-slate-500"
                    />
                    <button
                      type="button"
                      onClick={addTickerLine}
                      className="rounded-xl bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300"
                    >
                      Agregar
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    {config.tickerMessages.map((msg, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-2 rounded-xl bg-black/35 border border-white/8 px-3 py-2 text-xs text-slate-200"
                      >
                        <span className="truncate">{msg}</span>
                        <button
                          type="button"
                          onClick={() =>
                            onChange({
                              ...config,
                              tickerMessages: config.tickerMessages.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-rose-300 hover:text-rose-200 text-xs font-bold px-2"
                        >
                          Quitar
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 6 Creative Ticker Designs + Randomized Miniature Interludes (Video/Gallery + Timer!) */}
                <div className="rounded-2xl border border-cyan-400/35 bg-cyan-400/[0.06] p-4 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                        6 Diseños Creativos de Cintillo · Interludios en Miniatura (Solo TV y más)
                      </p>
                      <p className="text-[11px] text-slate-300/85 mt-0.5">
                        Muestra aleatoriamente tus videos promocionales o imágenes de galería en miniatura desde el cintillo con temporizador e interludio programable.
                      </p>
                    </div>
                    {onTriggerInterlude && (
                      <button
                        type="button"
                        onClick={onTriggerInterlude}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-300 transition shrink-0"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>Probar Interludio Ahora</span>
                      </button>
                    )}
                  </div>

                  {/* Master toggles */}
                  <div className="flex flex-wrap items-center gap-4 rounded-xl bg-black/35 border border-white/10 px-3.5 py-2.5">
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-white cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.tickerInterludeEnabled !== false}
                        onChange={(e) =>
                          onChange({ ...config, tickerInterludeEnabled: e.target.checked })
                        }
                        className="h-4 w-4 accent-cyan-400"
                      />
                      <span>Activar interludios aleatorios</span>
                    </label>

                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.showTickerInTvOnly !== false}
                        onChange={(e) =>
                          onChange({ ...config, showTickerInTvOnly: e.target.checked })
                        }
                        className="h-4 w-4 accent-emerald-400"
                      />
                      <span>Mostrar cintillo en modo “Solo TV”</span>
                    </label>

                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.tickerInterludeShowTitle !== false}
                        onChange={(e) =>
                          onChange({ ...config, tickerInterludeShowTitle: e.target.checked })
                        }
                        className="h-4 w-4 accent-cyan-400"
                      />
                      <span>Mostrar título y etiqueta de la imagen / video</span>
                    </label>
                  </div>

                  {/* Presentation Position, Size & TV-to-Promo Audio Takeover */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="rounded-xl bg-black/30 border border-white/10 p-3 space-y-2.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                        Posición donde aparece la promo
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                        {TICKER_INTERLUDE_POSITION_OPTIONS.map((pos) => (
                          <button
                            key={pos.id}
                            type="button"
                            onClick={() =>
                              onChange({ ...config, tickerInterludePosition: pos.id })
                            }
                            className={`rounded-xl border px-2.5 py-2 text-left transition ${
                              (config.tickerInterludePosition || 'ticker') === pos.id
                                ? 'border-cyan-400 bg-cyan-400/20 text-white'
                                : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                            }`}
                          >
                            <p className="text-xs font-bold">{pos.label}</p>
                            <p className="text-[10px] text-slate-300/80 leading-snug mt-0.5">
                              {pos.desc}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl bg-black/30 border border-white/10 p-3 space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                        Tamaño de la presentación
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                        {TICKER_INTERLUDE_SIZE_OPTIONS.map((szOpt) => (
                          <button
                            key={szOpt.id}
                            type="button"
                            onClick={() =>
                              onChange({ ...config, tickerInterludeSize: szOpt.id })
                            }
                            className={`rounded-xl border px-2 py-2 text-center transition ${
                              (config.tickerInterludeSize || 'md') === szOpt.id
                                ? 'border-emerald-400 bg-emerald-400 text-slate-950 font-extrabold'
                                : 'border-white/10 bg-white/8 text-slate-200 hover:bg-white/15 font-bold'
                            }`}
                          >
                            <p className="text-[11px]">{szOpt.label}</p>
                          </button>
                        ))}
                      </div>
                      <label className="flex items-start gap-2.5 rounded-xl bg-amber-400/10 border border-amber-400/30 p-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(config.tickerInterludeSwapAudio)}
                          onChange={(e) =>
                            onChange({ ...config, tickerInterludeSwapAudio: e.target.checked })
                          }
                          className="mt-0.5 h-4 w-4 accent-amber-400"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-amber-200">
                            Silenciar audio de la TV y reproducir audio del anuncio
                          </p>
                          <p className="text-[10px] text-slate-300/85 leading-snug">
                            Cuando entra un video promocional en el interludio, apaga momentáneamente la TV y suena el anuncio; al salir devuelve el sonido a la TV automáticamente.
                          </p>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Phase-Alternation Repetition Controls (when Position === 'alternate') */}
                  {(config.tickerInterludePosition || 'ticker') === 'alternate' && (
                    <div
                      data-phase-alternation-panel
                      className="rounded-xl border border-violet-400/40 bg-violet-500/10 p-3.5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-extrabold text-violet-200">
                            Repeticiones por Fase (Antes de pasar a la otra posición)
                          </p>
                          <p className="text-[10px] text-slate-300/85">
                            Define cuántas veces se reproduce la promo sobre el cintillo y cuántas en el centro antes de cambiar de fase automáticamente.
                          </p>
                        </div>
                        <span className="rounded-full bg-violet-400/20 border border-violet-300/40 px-3 py-1 text-[10px] font-mono font-bold text-violet-100">
                          {(config.tickerInterludeAltStartPhase || 'ticker') === 'center'
                            ? `${config.tickerInterludeCenterReps || 1}× Centro → ${config.tickerInterludeTickerReps || 3}× Cintillo`
                            : `${config.tickerInterludeTickerReps || 3}× Cintillo → ${config.tickerInterludeCenterReps || 1}× Centro`}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                        {/* Repetitions in Ticker Phase */}
                        <div className="rounded-xl bg-black/35 border border-white/10 p-2.5 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-cyan-200">
                              Fase Sobre cintillo
                            </span>
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                min={1}
                                max={20}
                                value={config.tickerInterludeTickerReps || 3}
                                onChange={(e) =>
                                  onChange({
                                    ...config,
                                    tickerInterludeTickerReps: Math.max(
                                      1,
                                      Math.min(20, Number(e.target.value) || 1)
                                    ),
                                  })
                                }
                                className="w-12 rounded-md bg-black/60 border border-cyan-400/40 px-1.5 py-0.5 text-center font-mono text-xs font-bold text-cyan-200"
                              />
                              <span className="text-[10px] text-slate-400">veces</span>
                            </div>
                          </div>
                          <div className="flex gap-1">
                            {[1, 2, 3, 5, 8].map((n) => (
                              <button
                                key={n}
                                type="button"
                                onClick={() =>
                                  onChange({ ...config, tickerInterludeTickerReps: n })
                                }
                                className={`flex-1 rounded-lg py-1 text-[10px] font-bold transition ${
                                  (config.tickerInterludeTickerReps || 3) === n
                                    ? 'bg-cyan-400 text-slate-950'
                                    : 'bg-white/8 text-slate-300 hover:bg-white/15'
                                }`}
                              >
                                {n}×
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Repetitions in Center Phase */}
                        <div className="rounded-xl bg-black/35 border border-white/10 p-2.5 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-emerald-200">
                              Fase Centro de pantalla
                            </span>
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                min={1}
                                max={20}
                                value={config.tickerInterludeCenterReps || 1}
                                onChange={(e) =>
                                  onChange({
                                    ...config,
                                    tickerInterludeCenterReps: Math.max(
                                      1,
                                      Math.min(20, Number(e.target.value) || 1)
                                    ),
                                  })
                                }
                                className="w-12 rounded-md bg-black/60 border border-emerald-400/40 px-1.5 py-0.5 text-center font-mono text-xs font-bold text-emerald-200"
                              />
                              <span className="text-[10px] text-slate-400">veces</span>
                            </div>
                          </div>
                          <div className="flex gap-1">
                            {[1, 2, 3, 5].map((n) => (
                              <button
                                key={n}
                                type="button"
                                onClick={() =>
                                  onChange({ ...config, tickerInterludeCenterReps: n })
                                }
                                className={`flex-1 rounded-lg py-1 text-[10px] font-bold transition ${
                                  (config.tickerInterludeCenterReps || 1) === n
                                    ? 'bg-emerald-400 text-slate-950'
                                    : 'bg-white/8 text-slate-300 hover:bg-white/15'
                                }`}
                              >
                                {n}×
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Starting Phase */}
                        <div className="rounded-xl bg-black/35 border border-white/10 p-2.5 space-y-2">
                          <span className="text-[11px] font-bold text-slate-200 block">
                            Empezar primero en
                          </span>
                          <div className="grid grid-cols-2 gap-1.5">
                            {[
                              { id: 'ticker', label: 'Cintillo' },
                              { id: 'center', label: 'Centro' },
                            ].map((st) => (
                              <button
                                key={st.id}
                                type="button"
                                onClick={() =>
                                  onChange({ ...config, tickerInterludeAltStartPhase: st.id })
                                }
                                className={`rounded-lg py-1.5 text-[11px] font-bold transition ${
                                  (config.tickerInterludeAltStartPhase || 'ticker') === st.id
                                    ? 'bg-violet-400 text-slate-950'
                                    : 'bg-white/8 text-slate-300 hover:bg-white/15'
                                }`}
                              >
                                {st.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Timer, Interlude Duration, Source & Scope Controls */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* Timer (Interval between interludes) */}
                    <div className="rounded-xl bg-black/30 border border-white/10 p-3 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-white">Temporizador (aparece cada)</span>
                        <span className="font-mono font-bold text-cyan-300">
                          {config.tickerInterludeIntervalSec || 30} seg
                        </span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={240}
                        step={5}
                        value={config.tickerInterludeIntervalSec || 30}
                        onChange={(e) =>
                          onChange({
                            ...config,
                            tickerInterludeIntervalSec: Number(e.target.value),
                          })
                        }
                        className="w-full accent-cyan-400"
                      />
                      <div className="flex gap-1.5">
                        {[15, 30, 60, 120].map((sec) => (
                          <button
                            key={sec}
                            type="button"
                            onClick={() =>
                              onChange({ ...config, tickerInterludeIntervalSec: sec })
                            }
                            className={`flex-1 rounded-lg py-1 text-[10px] font-bold transition ${
                              (config.tickerInterludeIntervalSec || 30) === sec
                                ? 'bg-cyan-400 text-slate-950'
                                : 'bg-white/8 text-slate-300 hover:bg-white/15'
                            }`}
                          >
                            {sec >= 60 ? `${sec / 60} min` : `${sec}s`}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Interlude Duration: Adapt automatically to each video OR Custom fixed duration */}
                    <div className="rounded-xl bg-black/30 border border-white/10 p-3 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-white">Duración del interludio</span>
                        <span className="font-mono font-bold text-emerald-300">
                          {(config.tickerInterludeDurationMode || 'video-auto') === 'video-auto'
                            ? `Auto video · ${config.tickerInterludeDurationSec || 10}s img`
                            : `${config.tickerInterludeDurationSec || 10} seg`}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5">
                        {TICKER_INTERLUDE_DURATION_MODE_OPTIONS.map((dm) => {
                          const active =
                            (config.tickerInterludeDurationMode || 'video-auto') === dm.id;
                          return (
                            <button
                              key={dm.id}
                              type="button"
                              onClick={() =>
                                onChange({ ...config, tickerInterludeDurationMode: dm.id })
                              }
                              className={`rounded-lg border px-2 py-1.5 text-left transition ${
                                active
                                  ? 'border-emerald-400 bg-emerald-400/20 text-white'
                                  : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                              }`}
                            >
                              <p className="text-[11px] font-bold">{dm.label}</p>
                              <p className="text-[9px] text-slate-300/80 leading-tight mt-0.5">
                                {dm.desc}
                              </p>
                            </button>
                          );
                        })}
                      </div>

                      <div className="space-y-1.5 pt-0.5">
                        <div className="flex items-center justify-between text-[10px] text-slate-300">
                          <span>
                            {(config.tickerInterludeDurationMode || 'video-auto') === 'video-auto'
                              ? 'Tiempo base para imágenes y tarjetas:'
                              : 'Tiempo personalizado para todos los interludios:'}
                          </span>
                          <span className="font-mono font-bold text-emerald-300">
                            {config.tickerInterludeDurationSec || 10} seg
                          </span>
                        </div>
                        <input
                          type="range"
                          min={4}
                          max={90}
                          step={1}
                          value={config.tickerInterludeDurationSec || 10}
                          onChange={(e) =>
                            onChange({
                              ...config,
                              tickerInterludeDurationSec: Number(e.target.value),
                            })
                          }
                          className="w-full accent-emerald-400"
                        />
                        <div className="flex gap-1.5">
                          {[6, 10, 15, 25, 45].map((sec) => (
                            <button
                              key={sec}
                              type="button"
                              onClick={() =>
                                onChange({ ...config, tickerInterludeDurationSec: sec })
                              }
                              className={`flex-1 rounded-lg py-1 text-[10px] font-bold transition ${
                                (config.tickerInterludeDurationSec || 10) === sec
                                  ? 'bg-emerald-400 text-slate-950'
                                  : 'bg-white/8 text-slate-300 hover:bg-white/15'
                              }`}
                            >
                              {sec}s
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Random Source & Scope Pickers */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-xl bg-black/30 border border-white/10 p-3 space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                        Contenido aleatorio del interludio
                      </p>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { id: 'both', label: 'Todo' },
                          { id: 'promos', label: 'Videos/Promos' },
                          { id: 'gallery', label: 'Galería' },
                        ].map((src) => (
                          <button
                            key={src.id}
                            type="button"
                            onClick={() =>
                              onChange({ ...config, tickerInterludeSource: src.id })
                            }
                            className={`rounded-lg py-1.5 text-[11px] font-bold transition ${
                              (config.tickerInterludeSource || 'both') === src.id
                                ? 'bg-cyan-400 text-slate-950'
                                : 'bg-white/8 text-slate-300 hover:bg-white/15'
                            }`}
                          >
                            {src.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl bg-black/30 border border-white/10 p-3 space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                        Dónde activar los interludios
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {[
                          { id: 'all', label: 'Todas las vistas con cintillo' },
                          { id: 'tv-only', label: 'Solo en “Solo TV”' },
                        ].map((sc) => (
                          <button
                            key={sc.id}
                            type="button"
                            onClick={() =>
                              onChange({ ...config, tickerInterludeScope: sc.id })
                            }
                            className={`rounded-lg py-1.5 px-2 text-[11px] font-bold transition ${
                              (config.tickerInterludeScope || 'all') === sc.id
                                ? 'bg-emerald-400 text-slate-950'
                                : 'bg-white/8 text-slate-300 hover:bg-white/15'
                            }`}
                          >
                            {sc.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 6 Creative Design Cards + Design Alternation Mode */}
                  {(() => {
                    const designMode = config.tickerInterludeDesignMode || 'fixed';
                    const isAlternatingDesigns = designMode === 'cycle' || designMode === 'random';
                    const allIds = TICKER_INTERLUDE_DESIGNS.map((d) => d.id);
                    const activePool =
                      Array.isArray(config.tickerInterludeDesignPool) &&
                      config.tickerInterludeDesignPool.length > 0
                        ? config.tickerInterludeDesignPool
                        : allIds;

                    const toggleDesignInPool = (id) => {
                      const exists = activePool.includes(id);
                      if (exists && activePool.length <= 1) return; // keep at least 1 design active
                      const nextPool = exists
                        ? activePool.filter((d) => d !== id)
                        : [...activePool, id];
                      onChange({ ...config, tickerInterludeDesignPool: nextPool });
                    };

                    return (
                      <div className="space-y-3">
                        <div className="rounded-xl bg-black/35 border border-cyan-400/30 p-3.5 space-y-3">
                          {/* Direct 1-click toggle: Change Creative Design on EVERY Playback */}
                          <div className="flex flex-wrap items-center justify-between gap-2.5">
                            <label className="inline-flex items-start gap-2.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={isAlternatingDesigns}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    onChange({
                                      ...config,
                                      tickerInterludeDesignMode:
                                        designMode === 'random' ? 'random' : 'cycle',
                                      tickerInterludeDesignReps: 1,
                                    });
                                  } else {
                                    onChange({
                                      ...config,
                                      tickerInterludeDesignMode: 'fixed',
                                    });
                                  }
                                }}
                                className="mt-0.5 h-4 w-4 accent-emerald-400"
                              />
                              <div>
                                <p className="text-xs font-extrabold text-white">
                                  Cambiar de diseño creativo en cada reproducción del carrusel
                                </p>
                                <p className="text-[10px] text-slate-300/85">
                                  Cada vez que se reproduzca un video o imagen en el carrusel cambiará automáticamente al siguiente efecto creativo.
                                </p>
                              </div>
                            </label>

                            {isAlternatingDesigns && (
                              <div className="flex items-center gap-2">
                                <span className="rounded-full bg-emerald-400/20 border border-emerald-400/40 px-2.5 py-0.5 text-[10px] font-bold text-emerald-200">
                                  {activePool.length} de 6 en rotación
                                </span>
                                {activePool.length < allIds.length && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onChange({ ...config, tickerInterludeDesignPool: allIds })
                                    }
                                    className="rounded-lg bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-white/20"
                                  >
                                    Activar los 6
                                  </button>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                            {TICKER_INTERLUDE_DESIGN_MODE_OPTIONS.map((dm) => (
                              <button
                                key={dm.id}
                                type="button"
                                onClick={() =>
                                  onChange({
                                    ...config,
                                    tickerInterludeDesignMode: dm.id,
                                    ...(dm.id !== 'fixed' && !config.tickerInterludeDesignReps
                                      ? { tickerInterludeDesignReps: 1 }
                                      : {}),
                                  })
                                }
                                className={`rounded-xl border px-3 py-2 text-left transition ${
                                  designMode === dm.id
                                    ? 'border-cyan-400 bg-cyan-400/20 text-white'
                                    : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                                }`}
                              >
                                <p className="text-xs font-bold">{dm.label}</p>
                                <p className="text-[10px] text-slate-300/80 leading-snug mt-0.5">
                                  {dm.desc}
                                </p>
                              </button>
                            ))}
                          </div>

                          {isAlternatingDesigns && (
                            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                              <span className="text-[11px] text-slate-300">
                                Frecuencia de cambio de diseño:
                              </span>
                              <div className="flex items-center gap-1.5">
                                {[1, 2, 3, 5].map((n) => (
                                  <button
                                    key={n}
                                    type="button"
                                    onClick={() =>
                                      onChange({ ...config, tickerInterludeDesignReps: n })
                                    }
                                    className={`rounded-lg px-2.5 py-1 text-[10px] font-bold transition ${
                                      (config.tickerInterludeDesignReps || 1) === n
                                        ? 'bg-emerald-400 text-slate-950'
                                        : 'bg-white/8 text-slate-200 hover:bg-white/15'
                                    }`}
                                  >
                                    {n === 1 ? 'En cada reproducción (1×)' : `Cada ${n}×`}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-200">
                          {isAlternatingDesigns
                            ? 'Selecciona qué diseños participan en la rotación (clic para activar/desactivar)'
                            : 'Elige el Diseño Creativo (cada tarjeta muestra la acción real en vivo)'}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {TICKER_INTERLUDE_DESIGNS.map((design, idx) => {
                            const active = isAlternatingDesigns
                              ? activePool.includes(design.id)
                              : (config.tickerInterludeDesign || 'broadcast-riser') === design.id;
                            return (
                              <button
                                key={design.id}
                                type="button"
                                onClick={() => {
                                  if (isAlternatingDesigns) {
                                    toggleDesignInPool(design.id);
                                  } else {
                                    onChange({ ...config, tickerInterludeDesign: design.id });
                                  }
                                }}
                                className={`flex flex-col gap-2 rounded-2xl border p-3 text-left transition ${
                                  active
                                    ? isAlternatingDesigns
                                      ? 'border-emerald-400/75 bg-emerald-400/12 shadow-lg shadow-emerald-500/10'
                                      : 'border-cyan-400 bg-cyan-400/15 shadow-lg shadow-cyan-500/15'
                                    : 'border-white/10 bg-black/35 opacity-60 hover:opacity-100 hover:bg-white/[0.08]'
                                }`}
                              >
                                <TickerDesignActionPreview designId={design.id} active={active} />
                                <div className="flex items-center justify-between gap-1.5">
                                  <span className="text-xs font-extrabold text-white">
                                    {idx + 1}. {design.name}
                                  </span>
                                  {isAlternatingDesigns ? (
                                    <span
                                      className={`rounded-full px-2 py-0.5 text-[9px] font-bold shrink-0 ${
                                        active
                                          ? 'bg-emerald-400 text-slate-950'
                                          : 'bg-white/10 text-slate-400'
                                      }`}
                                    >
                                      {active ? '✓ En rotación' : 'Inactivo'}
                                    </span>
                                  ) : (
                                    <span className="rounded-full bg-cyan-400/20 border border-cyan-400/35 px-2 py-0.5 text-[9px] font-bold text-cyan-200 shrink-0">
                                      {design.actionTag}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-slate-300/85 leading-snug">
                                  {design.desc}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}

            {/* TAB: AUDIO & MI BOX PERFORMANCE */}
            {openTab === 'audio' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-white">Audio y Rendimiento Android TV</h3>
                  <p className="text-xs text-slate-400">
                    Controla qué zona reproduce sonido y optimiza la fluidez para tu Xiaomi Mi Box 3 (2 GB RAM).
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Salida de Audio Activa
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      {
                        id: 'tv',
                        title: 'Audio de Entretenimiento (TV)',
                        desc: 'El video promocional corre en silencio (recomendado).',
                      },
                      {
                        id: 'promo',
                        title: 'Audio del Promocional',
                        desc: 'Escucha tus anuncios mientras la TV corre en silencio.',
                      },
                      {
                        id: 'muted',
                        title: 'Todo en Silencio',
                        desc: 'Ideal si tienes música ambiental aparte en el local.',
                      },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onChange({ ...config, audioMode: opt.id })}
                        className={`rounded-2xl border p-4 text-left transition ${
                          config.audioMode === opt.id
                            ? 'border-cyan-400 bg-cyan-400/15'
                            : 'border-white/10 bg-black/25 hover:bg-white/[0.06]'
                        }`}
                      >
                        <p className="text-sm font-bold text-white">{opt.title}</p>
                        <p className="mt-1 text-xs text-slate-400">{opt.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Stream Fluency, Quality & FPS Control (YouTube + HLS) */}
                <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/[0.06] p-4 space-y-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                      Calidad y FPS de Transmisión (YouTube y TV en Vivo)
                    </p>
                    <p className="text-[11px] text-slate-300/80 mt-0.5">
                      Controla resolución real y fotogramas por segundo (FPS) para evitar saltos de video y cortes de audio en la Xiaomi Mi Box 3.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {STREAM_QUALITY_OPTIONS.map((opt) => {
                      const active = (config.streamQuality || '480p') === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onChange({ ...config, streamQuality: opt.id })}
                          className={`rounded-xl border p-2.5 text-left transition ${
                            active
                              ? 'border-emerald-400 bg-emerald-400/20 text-white'
                              : 'border-white/10 bg-black/30 text-slate-300 hover:bg-white/[0.08]'
                          }`}
                        >
                          <p className="text-xs font-bold text-white">{opt.label}</p>
                          <p className="mt-1 text-[10px] text-slate-300/80 leading-snug">{opt.desc}</p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-2 border-t border-white/10 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Límite de Fotogramas por Segundo (FPS) en TV / YouTube
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {STREAM_FPS_OPTIONS.map((fps) => {
                        const active = (config.streamMaxFps || '30') === fps.id;
                        return (
                          <button
                            key={fps.id}
                            type="button"
                            onClick={() => onChange({ ...config, streamMaxFps: fps.id })}
                            className={`rounded-xl border p-2.5 text-left transition ${
                              active
                                ? 'border-amber-400 bg-amber-400/20 text-white'
                                : 'border-white/10 bg-black/30 text-slate-300 hover:bg-white/[0.08]'
                            }`}
                          >
                            <p className="text-xs font-bold text-white">{fps.label}</p>
                            <p className="mt-0.5 text-[10px] text-slate-300/80 leading-snug">{fps.desc}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Promo Video Quality & FPS Selector */}
                <div className="rounded-2xl border border-cyan-400/30 bg-cyan-400/[0.06] p-4 space-y-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                      Calidad y Fotogramas (FPS) del Video Promocional
                    </p>
                    <p className="text-[11px] text-slate-300/80 mt-0.5">
                      Mantén tus videos promo en HD o redúcelos a 480p·24fps / 360p·15fps (o Cuadros HD sin 2º decodificador) si notas cortes de audio al correr junto a la TV.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {PROMO_QUALITY_OPTIONS.map((opt) => {
                      const active = (config.promoVideoMode || 'hd') === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onChange({ ...config, promoVideoMode: opt.id })}
                          className={`rounded-xl border p-3 text-left transition ${
                            active
                              ? 'border-cyan-400 bg-cyan-400/20 text-white'
                              : 'border-white/10 bg-black/30 text-slate-300 hover:bg-white/[0.08]'
                          }`}
                        >
                          <p className="text-xs font-bold text-white">{opt.label}</p>
                          <p className="mt-1 text-[10px] text-slate-300/80 leading-snug">{opt.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                    <div>
                      <p className="text-[11px] font-bold text-white">
                        Repeticiones por video promo antes de alternar (Anti-saturación RAM)
                      </p>
                      <p className="text-[10px] text-slate-300/80">
                        Mantiene 1 solo decodificador abierto, vacía la RAM limpiamente al cambiar y reduce cambios bruscos sobre el stream.
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => onChange({ ...config, promoLoopRepeats: n })}
                          className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                            (config.promoLoopRepeats ?? 2) === n
                              ? 'bg-cyan-400 text-slate-950'
                              : 'bg-white/10 text-slate-200 hover:bg-white/20'
                          }`}
                        >
                          {n === 2 ? '2× (Rec.)' : `${n}×`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.pauseBgVideoInSplit !== false}
                      onChange={(e) =>
                        onChange({ ...config, pauseBgVideoInSplit: e.target.checked })
                      }
                      className="mt-0.5 h-4 w-4 accent-emerald-400"
                    />
                    <div>
                      <p className="text-sm font-bold text-white">
                        Pausar video de fondo durante pantalla dividida (Recomendado)
                      </p>
                      <p className="text-xs text-slate-400">
                        Evita decodificar un 3er video 1080p oculto detrás de la TV y los anuncios, liberando el procesador de la Mi Box 3 para que YouTube y TV en vivo corran sin cortes.
                      </p>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 cursor-pointer pt-2 border-t border-white/10">
                    <input
                      type="checkbox"
                      checked={config.performanceMode}
                      onChange={(e) => onChange({ ...config, performanceMode: e.target.checked })}
                      className="mt-0.5 h-4 w-4 accent-cyan-400"
                    />
                    <div>
                      <p className="text-sm font-bold text-white">
                        Modo Ligero GPU (automático en APK Android TV)
                      </p>
                      <p className="text-xs text-slate-400">
                        Desactiva desenfoques pesados (backdrop-blur) sobre video en vivo para máxima fluidez en 2 GB de RAM.
                      </p>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 cursor-pointer pt-2 border-t border-white/10">
                    <input
                      type="checkbox"
                      checked={config.clock24h}
                      onChange={(e) => onChange({ ...config, clock24h: e.target.checked })}
                      className="mt-0.5 h-4 w-4 accent-cyan-400"
                    />
                    <div>
                      <p className="text-sm font-bold text-white">Formato de reloj 24 horas</p>
                      <p className="text-xs text-slate-400">
                        Desactivado muestra formato clásico Nexora (ej. 11:24 A. M.).
                      </p>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {/* TAB: WALLPAPERS */}
            {openTab === 'wallpapers' && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-lg font-bold text-white">Fondos de Pantalla Nexora</h3>
                  <p className="text-xs text-slate-400">
                    Aplica a la Vista Nexora Home y al marco de fondo de las pantallas divididas.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {WALLPAPER_PRESETS.map((wp) => {
                    const active =
                      !config.customWallpaperMediaId &&
                      !config.customWallpaperUrl &&
                      config.wallpaperId === wp.id;
                    return (
                      <button
                        key={wp.id}
                        type="button"
                        onClick={() =>
                          onChange({
                            ...config,
                            wallpaperId: wp.id,
                            customWallpaperMediaId: '',
                            customWallpaperUrl: '',
                          })
                        }
                        className={`relative h-28 overflow-hidden rounded-2xl border-2 p-3 text-left flex items-end transition ${
                          active ? 'border-cyan-400 scale-[1.01]' : 'border-white/12 hover:border-white/30'
                        }`}
                        style={{ background: wp.css }}
                      >
                        <span className="rounded-lg bg-black/55 px-2.5 py-1 text-xs font-bold text-white">
                          {wp.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Fondo Propio (Imagen o Video Cinematográfico)
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    <label
                      tabIndex={0}
                      role="button"
                      className="cursor-pointer inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Subir imagen o video de fondo</span>
                      <input
                        type="file"
                        accept="image/*,video/mp4,video/webm"
                        onChange={handleWallpaperUpload}
                        className="hidden"
                      />
                    </label>
                    {(config.customWallpaperMediaId || config.customWallpaperUrl) && (
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...config,
                            customWallpaperMediaId: '',
                            customWallpaperUrl: '',
                          })
                        }
                        className="rounded-xl bg-rose-500/20 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/30"
                      >
                        Quitar fondo propio
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: THEME PACK EXPORT/IMPORT & CLOUD SYNC */}
            {openTab === 'sync' && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-lg font-bold text-white">Exportar e Importar Tema Completo</h3>
                  <p className="text-xs text-slate-400">
                    Empaqueta todos tus elementos subidos (logo transparente, galería PNG, videos/flyers promocionales, reloj, tipografías del cintillo y canales) en un solo archivo portátil para cargarlo en cualquier pantalla nueva.
                  </p>
                </div>

                {/* FULL PORTABLE THEME PACKAGE (.nexora.json) */}
                <div className="rounded-2xl border-2 border-cyan-400/45 bg-gradient-to-br from-cyan-500/12 via-slate-900/80 to-emerald-500/10 p-5 space-y-3.5 shadow-xl shadow-cyan-950/30">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400/20 text-cyan-300">
                        <Package className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">
                          Paquete de Tema Completo (.nexora.json)
                        </p>
                        <p className="text-[11px] text-cyan-200/85">
                          Incluye tus {countPortableThemeMedia(config)} archivo(s) locales/USB (logo, capa frontal sin fondo, galería, fondo y videos) + toda tu configuración
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Import Theme Directly From ANY URL (Ideal for Xiaomi Mi Box 3 / Android TV 9!) */}
                  <form onSubmit={handleImportThemeByUrl} className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                      Importar Tema Completo desde URL (Recomendado para Xiaomi Mi Box 3)
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <div className="relative flex-1">
                        <Link2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cyan-300" />
                        <input
                          type="url"
                          value={themeImportUrl}
                          onChange={(e) => setThemeImportUrl(e.target.value)}
                          placeholder="https://raw.githubusercontent.com/.../tema.nexora.json (o Drive / Dropbox / bit.ly)"
                          className="w-full rounded-xl bg-black/50 border border-white/15 pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-400"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={themeBusy}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-300 disabled:opacity-50 shrink-0 transition"
                      >
                        <Link2 className="h-4 w-4" />
                        <span>{themeBusy ? 'Descargando...' : 'Descargar e Importar'}</span>
                      </button>
                    </div>
                  </form>

                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <button
                      type="button"
                      disabled={themeBusy}
                      onClick={handleExportThemePack}
                      className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-cyan-300 disabled:opacity-50 transition"
                    >
                      <Download className="h-4 w-4" />
                      <span>{themeBusy ? 'Procesando...' : 'Exportar Tema (.nexora.json)'}</span>
                    </button>

                    {hasNativeTvBridge() ? (
                      <button
                        type="button"
                        disabled={themeBusy}
                        onClick={handleScanNativeThemes}
                        className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300 disabled:opacity-50 transition"
                      >
                        <FolderSearch className="h-4 w-4" />
                        <span>Buscar en Descargas / USB (TV Box)</span>
                      </button>
                    ) : (
                      <label
                        tabIndex={0}
                        role="button"
                        className="cursor-pointer inline-flex items-center gap-2 rounded-xl bg-white/12 border border-white/15 px-4 py-2 text-xs font-bold text-white hover:bg-white/20 transition"
                      >
                        <Upload className="h-4 w-4" />
                        <span>Importar archivo local (PC/Celular)</span>
                        <input
                          type="file"
                          accept=".json,.nexora,.nexora.json"
                          onChange={handleImportThemePack}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>

                  {nativeThemeFiles.length > 0 && (
                    <div className="space-y-1.5 rounded-xl bg-black/40 border border-amber-400/30 p-3">
                      <p className="text-[11px] font-bold text-amber-200">
                        Archivos encontrados en Descargas / USB:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {nativeThemeFiles.map((f) => (
                          <button
                            key={f.path}
                            type="button"
                            disabled={themeBusy}
                            onClick={() => handleImportNativeThemeFile(f.path)}
                            className="rounded-lg bg-amber-400/20 border border-amber-400/45 px-3 py-1.5 text-xs font-semibold text-amber-100 hover:bg-amber-400/35"
                          >
                            {f.name} ({formatBytes(f.size)})
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {themeProgress && (
                    <p className="rounded-xl bg-black/45 border border-cyan-400/25 px-3.5 py-2 text-xs font-medium text-cyan-100">
                      {themeProgress}
                    </p>
                  )}

                  <p className="text-[11px] text-slate-300/80">
                    Al exportar en Android / Xiaomi Mi Box 3, tu archivo <code className="text-cyan-200">.nexora.json</code> se guarda directamente en la carpeta <strong>Descargas (<code className="text-cyan-200">Download/</code>)</strong> del dispositivo y aparece enseguida en <strong>Buscar en Descargas / USB</strong>.
                  </p>
                </div>

                {/* Quick Lightweight JSON & Factory Reset */}
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Exportar solo ajustes (JSON ligero)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onChange(structuredClone(DEFAULT_CONFIG));
                      flashNote('Configuración restaurada a valores iniciales.');
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-rose-500/15 border border-rose-400/30 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Restaurar inicio</span>
                  </button>
                </div>

                {/* Netlify Database (Postgres) Multi-Screen Sync Card */}
                <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/[0.06] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Database className="h-4 w-4 text-emerald-300" />
                      <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                        Netlify Database · Postgres (/api/db/screen)
                      </p>
                    </div>
                    <span className="rounded-full bg-black/35 border border-white/10 px-2.5 py-0.5 text-[10px] font-mono text-slate-300">
                      ?screen={config.screenSlug || 'principal'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300/85">
                    Edita tus promos y canales desde tu celular o PC, pulsa <strong>Guardar en Netlify DB</strong> y tu Xiaomi Mi Box 3 cargará los cambios sin tocar el control remoto.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Identificador de pantalla (slug)
                      </label>
                      <input
                        type="text"
                        value={config.screenSlug || 'principal'}
                        onChange={(e) =>
                          onChange({
                            ...config,
                            screenSlug: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''),
                          })
                        }
                        placeholder="principal, barra, terraza..."
                        className="mt-1 w-full rounded-xl bg-black/40 border border-white/12 px-3.5 py-2 text-xs font-mono text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Auto-actualizar Mi Box desde Postgres
                      </label>
                      <select
                        value={config.dbAutoSyncMin || 0}
                        onChange={(e) =>
                          onChange({ ...config, dbAutoSyncMin: Number(e.target.value) })
                        }
                        className="mt-1 w-full rounded-xl bg-slate-900 border border-white/12 px-3 py-2 text-xs text-white"
                      >
                        <option value={0}>Solo manual</option>
                        <option value={2}>Cada 2 minutos</option>
                        <option value={5}>Cada 5 minutos</option>
                        <option value={15}>Cada 15 minutos</option>
                        <option value={30}>Cada 30 minutos</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      disabled={dbStatus?.busy}
                      onClick={onSaveToDb}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-300 disabled:opacity-50"
                    >
                      <Database className="h-3.5 w-3.5" />
                      <span>{dbStatus?.busy ? 'Procesando...' : 'Guardar en Netlify DB'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={dbStatus?.busy}
                      onClick={() => onLoadFromDb?.()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 border border-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 disabled:opacity-50"
                    >
                      <CloudDownload className="h-3.5 w-3.5" />
                      <span>Cargar desde Netlify DB</span>
                    </button>
                  </div>

                  {dbStatus?.screens?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[10px] uppercase tracking-wider text-slate-400">
                        Pantallas en DB:
                      </span>
                      {dbStatus.screens.map((s) => (
                        <button
                          key={s.slug}
                          type="button"
                          onClick={() => onLoadFromDb?.(s.slug)}
                          className="rounded-full bg-black/40 border border-white/12 px-2.5 py-0.5 text-[11px] font-mono text-emerald-200 hover:bg-emerald-400/20"
                        >
                          {s.slug}
                        </button>
                      ))}
                    </div>
                  )}

                  {dbStatus?.message && (
                    <p className="text-xs font-medium text-emerald-200">{dbStatus.message}</p>
                  )}
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                    Actualización Automática por Enlace JSON (Nube)
                  </p>
                  <p className="text-xs text-slate-400">
                    Sube tu archivo JSON exportado a un GitHub Gist o servidor estático, pega la URL directa aquí y la Mi Box 3 actualizará tus canales, cintillo y enlaces promocionales automáticamente.
                  </p>
                  <input
                    type="url"
                    value={config.remoteSyncUrl}
                    onChange={(e) => onChange({ ...config, remoteSyncUrl: e.target.value })}
                    placeholder="https://gist.githubusercontent.com/.../raw/nexora-config.json"
                    className="w-full rounded-xl bg-black/40 border border-white/12 px-3.5 py-2.5 text-xs text-white placeholder-slate-500"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-slate-300">
                      <span>Auto-revisar cada:</span>
                      <select
                        value={config.remoteSyncIntervalMin}
                        onChange={(e) =>
                          onChange({ ...config, remoteSyncIntervalMin: Number(e.target.value) })
                        }
                        className="rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1.5 text-xs text-white"
                      >
                        <option value={0}>Solo manual</option>
                        <option value={5}>5 minutos</option>
                        <option value={15}>15 minutos</option>
                        <option value={30}>30 minutos</option>
                        <option value={60}>1 hora</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={onSyncRemoteNow}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-300"
                    >
                      <CloudDownload className="h-4 w-4" />
                      <span>Sincronizar ahora</span>
                    </button>
                  </div>
                  {syncStatus && <p className="text-xs text-cyan-200">{syncStatus}</p>}
                </div>

                {/* Built-in Netlify Edge Function JSON API (/api/screen) */}
                <div className="rounded-2xl border border-cyan-400/25 bg-cyan-400/[0.05] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                        Netlify Edge Function JSON API · /api/screen
                      </p>
                      <p className="text-xs text-slate-400">
                        Endpoint ultrarrápido en el borde de Netlify que devuelve JSON con geolocalización automática, estado y configuración remota.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={edgeApiBusy}
                      onClick={handleTestEdgeApi}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300 disabled:opacity-50"
                    >
                      <CloudDownload className="h-3.5 w-3.5" />
                      <span>{edgeApiBusy ? 'Consultando...' : 'Probar /api/screen'}</span>
                    </button>
                  </div>

                  {edgeApiResult && (
                    <pre className="max-h-40 overflow-auto rounded-xl bg-black/55 border border-white/10 p-3 text-[11px] font-mono text-cyan-100">
                      {edgeApiResult.ok
                        ? JSON.stringify(edgeApiResult.data, null, 2)
                        : edgeApiResult.error}
                    </pre>
                  )}
                </div>
              </div>
            )}

            {/* TAB: MI BOX 3 GUIDE & SHORTCUTS */}
            {openTab === 'guide' && (
              <div className="space-y-4 text-xs leading-relaxed text-slate-300">
                <h3 className="text-lg font-bold text-white">Guía Rápida para Xiaomi Mi Box 3 (Android 9)</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2">
                    <p className="font-bold text-cyan-300 uppercase tracking-wider text-[11px]">
                      Atajos de Control / Teclado
                    </p>
                    <ul className="space-y-1.5">
                      <li><strong>C</strong> o botón <strong>Ajustes</strong> → Abrir Centro de Control</li>
                      <li><strong>L</strong> → Cambiar diseño (L-Bar, 70/30, PiP, Solo TV, Nexora Home)</li>
                      <li><strong>RePág / AvPág</strong> (o Canal +/-) → Cambiar canal de entretenimiento</li>
                      <li><strong>M</strong> → Alternar audio (TV / Promo / Silencio)</li>
                      <li><strong>P</strong> → Lanzar video promocional a pantalla completa</li>
                      <li><strong>ESC</strong> → Cerrar menús y volver a pantalla limpia</li>
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2">
                    <p className="font-bold text-emerald-300 uppercase tracking-wider text-[11px]">
                      Consejos de Rendimiento (Mi Box 3)
                    </p>
                    <ul className="space-y-1.5">
                      <li>1. Usa videos promocionales en <strong>MP4 (H.264, 720p)</strong> para que corran fluidos junto a TV HD.</li>
                      <li>2. Si notas tirones con dos videos simultáneos, activa el <strong>Modo Ligero Mi Box 3</strong> en Audio y Mi Box.</li>
                      <li>3. Puedes usar la app <strong>100 % sin PC</strong> publicando la carpeta <code className="text-cyan-200">dist/</code> en Netlify Drop o generando el <strong>APK nativo</strong> con GitHub Actions incluido en el proyecto.</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* TV Remote D-Pad Quick Legend Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-black/35 px-5 py-2 text-[10px] text-slate-400">
          <span>
            <strong className="text-cyan-300">Control TV:</strong> ▲▼◄► Navegar libremente sin bloqueos · <strong className="text-white">OK</strong> Seleccionar · <strong className="text-white">◄</strong> Menú lateral · <strong className="text-white">Atrás/ESC</strong> Volver a TV
          </span>
          <span className="text-slate-500">En barras deslizadoras: ◄ ► ajusta valor · ▲ ▼ sale de la barra</span>
        </div>
      </div>
    </div>
  );
}
