import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FolderSearch, Link2, Package, SlidersHorizontal, Upload, X } from 'lucide-react';
import {
  ACCENT_THEMES,
  DEFAULT_CONFIG,
  LAYOUT_OPTIONS,
  PROMO_QUALITY_OPTIONS,
  STORAGE_KEY,
  STREAM_FPS_OPTIONS,
  STREAM_QUALITY_OPTIONS,
  WALLPAPER_PRESETS,
  loadConfig,
  saveConfig,
} from './data/defaults';
import { fetchCityWeather } from './lib/weather';
import { getMediaObjectUrl, getMediaRecord } from './lib/mediaDb';
import {
  downloadMediaToSystem,
  hasNativeUsbMediaBridge,
  resolveLocalPromoSource,
} from './lib/promoOptimizer';
import { mergeSyncedGalleryItems, syncGalleryFromUsb } from './lib/usbGallerySync';
import { installTvRemoteNavigation } from './lib/tvRemoteNav';
import { loadScreenFromDb, saveScreenToDb } from './lib/netlifyDbClient';
import {
  hasNativeTvBridge,
  importThemeFromNativePath,
  importThemeFromUrl,
  importThemePackage,
  listNativeDeviceThemes,
} from './lib/themeBundle';
import TopNexoraBar from './components/TopNexoraBar';
import EntertainmentPlayer from './components/EntertainmentPlayer';
import PromoPlayer from './components/PromoPlayer';
import CommercialTicker from './components/CommercialTicker';
import NexoraHome from './components/NexoraHome';
import ClockWidget from './components/ClockWidget';
import GalleryWidget from './components/GalleryWidget';
import SideOverlayLayer from './components/SideOverlayLayer';
import ChristmasOverlay from './components/ChristmasOverlay';
import {
  CalendarFortnightWidget,
  FortnightCampaignWidget,
  SmartScheduleWidget,
} from './components/SmartTimeWidgets';
import ControlCenterOverlay from './components/ControlCenterOverlay';
import StudioModal from './components/studio/StudioModal';

export default function App() {
  const [showFirstRunImport, setShowFirstRunImport] = useState(() => {
    try {
      return !localStorage.getItem(STORAGE_KEY);
    } catch {
      return false;
    }
  });
  const [firstRunProgress, setFirstRunProgress] = useState('');
  const [firstRunUrl, setFirstRunUrl] = useState('');
  const [firstRunBusy, setFirstRunBusy] = useState(false);
  const [firstRunLocalFiles, setFirstRunLocalFiles] = useState([]);
  const [globalToast, setGlobalToast] = useState('');
  const [config, setConfig] = useState(() => loadConfig());
  const [weather, setWeather] = useState(null);
  const [logoSrc, setLogoSrc] = useState('');
  const [wallpaperMedia, setWallpaperMedia] = useState({ url: '', isVideo: false });
  const [controlOpen, setControlOpen] = useState(false);
  const [studioTab, setStudioTab] = useState('');
  const [takeoverActive, setTakeoverActive] = useState(false);
  const [takeoverRemaining, setTakeoverRemaining] = useState(0);
  const [interludeTriggerNonce, setInterludeTriggerNonce] = useState(0);
  const [interludeAudioTakeover, setInterludeAudioTakeover] = useState(false);
  const [syncStatus, setSyncStatus] = useState('');
  const [dbStatus, setDbStatus] = useState({ busy: false, message: '', screens: [] });
  const latestConfigRef = useRef(config);
  const usbGallerySyncInFlightRef = useRef(false);

  // Keep latest config ref updated for async background tasks (USB auto-sync)
  useEffect(() => {
    latestConfigRef.current = config;
  }, [config]);

  // Persist config automatically in localStorage
  useEffect(() => {
    saveConfig(config);
  }, [config]);

  // Automatic Startup USB Gallery Loader (Zero Duplicates, Android TV / Mi Box 3)
  useEffect(() => {
    if (config.galleryUsbAutoSyncOnStart === false) return undefined;
    if (!hasNativeUsbMediaBridge()) return undefined;

    let cancelled = false;
    let sawUsbOnFirstPass = false;

    const runAutoSyncPass = async () => {
      if (cancelled || usbGallerySyncInFlightRef.current) return;
      const snapshot = latestConfigRef.current;
      if (snapshot?.galleryUsbAutoSyncOnStart === false) return;

      usbGallerySyncInFlightRef.current = true;
      try {
        const res = await syncGalleryFromUsb({
          currentItems: snapshot?.galleryItems || [],
          folder: snapshot?.galleryUsbFolder || 'NexoraTV/galeria',
          exactOnly: true,
          yieldMs: 22,
        });
        if (cancelled || !res?.ok) return;
        if (res.hasUsb) sawUsbOnFirstPass = true;

        if (res.addedItems.length > 0) {
          let actuallyAdded = 0;
          setConfig((prev) => {
            const merged = mergeSyncedGalleryItems(prev.galleryItems || [], res.addedItems);
            actuallyAdded = merged.addedItems.length;
            if (merged.addedItems.length === 0) return prev;
            return {
              ...prev,
              galleryWidgetEnabled: true,
              galleryItems: merged.nextItems,
            };
          });
          if (actuallyAdded > 0) {
            const dupInfo =
              res.skippedExisting > 0
                ? ` · ${res.skippedExisting} ya existían (0 duplicados)`
                : ' · 0 duplicados';
            setGlobalToast(
              `Galería USB: +${actuallyAdded} imagen(es) cargada(s) automáticamente${dupInfo}`
            );
            setTimeout(() => setGlobalToast(''), 5500);
          }
        }
      } finally {
        usbGallerySyncInFlightRef.current = false;
      }
    };

    // Pass 1: shortly after launch (lets live TV render first without stutter)
    const t1 = setTimeout(() => {
      runAutoSyncPass();
    }, 1400);

    // Pass 2: delayed follow-up for USB drives that mount slowly after Mi Box 3 cold boot
    const t2 = setTimeout(() => {
      if (!sawUsbOnFirstPass) {
        runAutoSyncPass();
      }
    }, 6800);

    return () => {
      cancelled = true;
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [config.galleryUsbAutoSyncOnStart, config.galleryUsbFolder]);

  // Auto-enable GPU lightweight mode on Android TV APK (Mali-450 optimization) unless overridden
  const isAndroidTvEnv = useMemo(() => {
    if (hasNativeTvBridge()) return true;
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
    return /android/i.test(ua);
  }, []);
  const effectivePerfMode = Boolean(config.performanceMode) || isAndroidTvEnv;

  // Apply Nexora accent CSS variables & performance class
  useEffect(() => {
    const theme = ACCENT_THEMES[config.accent] || ACCENT_THEMES.cyan;
    document.documentElement.style.setProperty('--nexora-accent', theme.hex);
    document.documentElement.style.setProperty('--nexora-accent-rgb', theme.rgb);
    document.body.classList.toggle('perf-mode', effectivePerfMode);
  }, [config.accent, effectivePerfMode]);

  // Live weather fetch
  useEffect(() => {
    let active = true;
    fetchCityWeather(config.city).then((data) => {
      if (active) setWeather(data);
    });
    const refresh = setInterval(() => {
      fetchCityWeather(config.city).then((data) => {
        if (active) setWeather(data);
      });
    }, 25 * 60 * 1000);
    return () => {
      active = false;
      clearInterval(refresh);
    };
  }, [config.city]);

  // Resolve business logo (local system storage first; auto-saves external logo ONCE)
  useEffect(() => {
    let active = true;
    async function resolveLogo() {
      const res = await resolveLocalPromoSource({
        mediaId: config.logoMediaId,
        localNativePath: config.logoLocalNativePath,
        url: config.logoUrl,
      });
      if (!active) return;
      setLogoSrc(res.url || '');

      if (!res.isLocal && res.url && /^https?:\/\//i.test(res.url)) {
        const dl = await downloadMediaToSystem(res.url, {
          title: 'logo_negocio',
          kind: 'logo',
        }).catch(() => ({ ok: false }));
        if (!active || !dl?.ok) return;
        setLogoSrc(dl.localUrl || res.url);
        setConfig((prev) =>
          prev.logoUrl === config.logoUrl && !prev.logoMediaId && !prev.logoLocalNativePath
            ? {
                ...prev,
                logoMediaId: dl.mediaId || '',
                logoLocalNativePath: dl.localNativePath || '',
              }
            : prev
        );
      }
    }
    resolveLogo();
    return () => {
      active = false;
    };
  }, [config.logoMediaId, config.logoLocalNativePath, config.logoUrl]);

  // Resolve custom wallpaper (local system storage first)
  useEffect(() => {
    let active = true;
    async function resolveWallpaper() {
      if (config.customWallpaperLocalNativePath) {
        const res = await resolveLocalPromoSource({
          localNativePath: config.customWallpaperLocalNativePath,
          url: config.customWallpaperUrl,
        });
        if (active && res.url) {
          setWallpaperMedia({
            url: res.url,
            isVideo: /\.(mp4|webm)(\?|$)/i.test(res.url) || /\.(mp4|webm)(\?|$)/i.test(config.customWallpaperUrl || ''),
          });
          return;
        }
      }
      if (config.customWallpaperMediaId) {
        const rec = await getMediaRecord(config.customWallpaperMediaId);
        const objUrl = await getMediaObjectUrl(config.customWallpaperMediaId);
        if (active) {
          setWallpaperMedia({
            url: objUrl || '',
            isVideo: Boolean(rec?.mime?.startsWith('video/')),
          });
        }
      } else if (config.customWallpaperUrl) {
        setWallpaperMedia({
          url: config.customWallpaperUrl,
          isVideo: /\.(mp4|webm)(\?|$)/i.test(config.customWallpaperUrl),
        });
      } else {
        setWallpaperMedia({ url: '', isVideo: false });
      }
    }
    resolveWallpaper();
    return () => {
      active = false;
    };
  }, [
    config.customWallpaperMediaId,
    config.customWallpaperLocalNativePath,
    config.customWallpaperUrl,
  ]);

  // Scheduled Fullscreen Promo Takeover
  const triggerTickerInterlude = useCallback(() => {
    setStudioTab('');
    setControlOpen(false);
    setConfig((prev) => {
      if (prev.layout === 'nexora-home') {
        return { ...prev, layout: 'tv-only', showTicker: true, showTickerInTvOnly: true };
      }
      return prev;
    });
    setInterludeTriggerNonce((n) => n + 1);
  }, []);

  // Scheduled Fullscreen Promo Takeover
  const triggerTakeover = useCallback(() => {
    const secs = Math.max(5, Number(config.takeoverDurationSec) || 25);
    setTakeoverActive(true);
    setTakeoverRemaining(secs);
  }, [config.takeoverDurationSec]);

  useEffect(() => {
    if (!takeoverActive) return;
    const tick = setInterval(() => {
      setTakeoverRemaining((prev) => {
        if (prev <= 1) {
          setTakeoverActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(tick);
  }, [takeoverActive]);

  useEffect(() => {
    if (!config.takeoverEnabled) return;
    if (config.layout === 'promo-only' || config.layout === 'nexora-home') return;
    const intervalMs = Math.max(1, Number(config.takeoverIntervalMin) || 10) * 60 * 1000;
    const timer = setInterval(() => {
      triggerTakeover();
    }, intervalMs);
    return () => clearInterval(timer);
  }, [config.takeoverEnabled, config.takeoverIntervalMin, config.layout, triggerTakeover]);

  // Remote Cloud JSON Config Sync (for updating screen without PC)
  const syncRemoteNow = useCallback(async () => {
    const targetUrl = (config.remoteSyncUrl || '').trim();
    if (!targetUrl) {
      setSyncStatus('Ingresa una URL de archivo JSON primero.');
      return;
    }
    setSyncStatus('Sincronizando configuración remota...');
    try {
      const res = await fetch(targetUrl, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const remoteData = await res.json();
      setConfig((prev) => ({
        ...DEFAULT_CONFIG,
        ...prev,
        ...remoteData,
        remoteSyncUrl: targetUrl,
      }));
      setSyncStatus(`Sincronizado a las ${new Date().toLocaleTimeString()}`);
    } catch {
      setSyncStatus('No se pudo leer la URL JSON (verifica que sea pública y permita CORS).');
    }
  }, [config.remoteSyncUrl]);

  useEffect(() => {
    if (!config.remoteSyncUrl || !config.remoteSyncIntervalMin) return;
    const ms = Math.max(1, config.remoteSyncIntervalMin) * 60 * 1000;
    const id = setInterval(syncRemoteNow, ms);
    return () => clearInterval(id);
  }, [config.remoteSyncUrl, config.remoteSyncIntervalMin, syncRemoteNow]);

  // Netlify Database (Postgres) Load & Save handlers
  const handleLoadFromDb = useCallback(
    async (overrideSlug) => {
      const targetSlug = (overrideSlug ?? config.screenSlug ?? 'principal').trim() || 'principal';
      setDbStatus((prev) => ({ ...prev, busy: true, message: `Cargando "${targetSlug}" desde Netlify Database...` }));
      try {
        const res = await loadScreenFromDb(targetSlug);
        setConfig((prev) => {
          const localOnlyChannels = prev.channels.filter((c) => Boolean(c.mediaId));
          const localOnlyPromos = prev.promos.filter((p) => Boolean(p.mediaId));
          return {
            ...DEFAULT_CONFIG,
            ...prev,
            ...res.config,
            screenSlug: res.slug,
            logoMediaId: prev.logoMediaId,
            customWallpaperMediaId: prev.customWallpaperMediaId,
            channels:
              res.config.channels.length > 0 || localOnlyChannels.length > 0
                ? [...localOnlyChannels, ...res.config.channels]
                : prev.channels,
            promos: [...localOnlyPromos, ...res.config.promos],
          };
        });
        setDbStatus({
          busy: false,
          message: `Pantalla "${res.slug}" cargada desde Postgres (${new Date().toLocaleTimeString()}).`,
          screens: res.availableScreens || [],
        });
      } catch (err) {
        setDbStatus((prev) => ({
          ...prev,
          busy: false,
          message: err?.message || 'No se pudo conectar a /api/db/screen (disponible en Netlify o netlify dev).',
        }));
      }
    },
    [config.screenSlug]
  );

  const handleSaveToDb = useCallback(async () => {
    const targetSlug = (config.screenSlug || 'principal').trim() || 'principal';
    setDbStatus((prev) => ({ ...prev, busy: true, message: `Guardando "${targetSlug}" en Netlify Database...` }));
    try {
      const res = await saveScreenToDb(targetSlug, config);
      const localNote =
        res.skippedLocalMedia > 0
          ? ` (${res.skippedLocalMedia} archivo(s) local(es) permanecen en IndexedDB del dispositivo)`
          : '';
      setDbStatus((prev) => ({
        ...prev,
        busy: false,
        message: `Guardado en Postgres: ${res.savedChannels} fuentes y ${res.savedPromos} promos${localNote}.`,
      }));
    } catch (err) {
      setDbStatus((prev) => ({
        ...prev,
        busy: false,
        message: err?.message || 'No se pudo guardar en /api/db/screen (disponible en Netlify o netlify dev).',
      }));
    }
  }, [config]);

  // Support opening a named screen via URL query (?screen=barra) & optional DB auto-sync
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const screenParam = params.get('screen');
    if (screenParam && screenParam.trim()) {
      handleLoadFromDb(screenParam.trim());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!config.dbAutoSyncMin) return;
    const ms = Math.max(1, Number(config.dbAutoSyncMin)) * 60 * 1000;
    const id = setInterval(() => handleLoadFromDb(), ms);
    return () => clearInterval(id);
  }, [config.dbAutoSyncMin, handleLoadFromDb]);

  // Active channel selection & prev/next switching
  const activeChannel = useMemo(() => {
    return (
      config.channels.find((c) => c.id === config.activeChannelId) ||
      config.channels[0] ||
      null
    );
  }, [config.channels, config.activeChannelId]);

  const stepChannel = useCallback(
    (delta) => {
      if (config.channels.length <= 1) return;
      const idx = config.channels.findIndex((c) => c.id === activeChannel?.id);
      const safeIdx = idx < 0 ? 0 : idx;
      const nextIdx = (safeIdx + delta + config.channels.length) % config.channels.length;
      setConfig((prev) => ({ ...prev, activeChannelId: prev.channels[nextIdx].id }));
    },
    [config.channels, activeChannel?.id]
  );

  const cycleLayout = useCallback(() => {
    setConfig((prev) => {
      const idx = LAYOUT_OPTIONS.findIndex((l) => l.id === prev.layout);
      const next = LAYOUT_OPTIONS[(idx + 1) % LAYOUT_OPTIONS.length];
      return { ...prev, layout: next.id };
    });
  }, []);

  const cycleAudio = useCallback(() => {
    setConfig((prev) => {
      const order = ['tv', 'promo', 'muted'];
      const next = order[(order.indexOf(prev.audioMode) + 1) % order.length];
      return { ...prev, audioMode: next };
    });
  }, []);

  const cycleStreamQuality = useCallback(() => {
    setConfig((prev) => {
      const idx = STREAM_QUALITY_OPTIONS.findIndex((q) => q.id === (prev.streamQuality || '480p'));
      const next = STREAM_QUALITY_OPTIONS[(idx + 1) % STREAM_QUALITY_OPTIONS.length];
      return { ...prev, streamQuality: next.id };
    });
  }, []);

  const cycleStreamFps = useCallback(() => {
    setConfig((prev) => {
      const idx = STREAM_FPS_OPTIONS.findIndex((f) => f.id === (prev.streamMaxFps || '30'));
      const next = STREAM_FPS_OPTIONS[(idx + 1) % STREAM_FPS_OPTIONS.length];
      return { ...prev, streamMaxFps: next.id };
    });
  }, []);

  const cyclePromoVideoMode = useCallback(() => {
    setConfig((prev) => {
      const idx = PROMO_QUALITY_OPTIONS.findIndex((m) => m.id === (prev.promoVideoMode || 'hd'));
      const next = PROMO_QUALITY_OPTIONS[(idx + 1) % PROMO_QUALITY_OPTIONS.length];
      return { ...prev, promoVideoMode: next.id };
    });
  }, []);

  const handlePrevChannel = useCallback(() => stepChannel(-1), [stepChannel]);
  const handleNextChannel = useCallback(() => stepChannel(1), [stepChannel]);
  const handleOpenSources = useCallback(() => setStudioTab('sources'), []);
  const handleOpenPromos = useCallback(() => setStudioTab('promos'), []);
  const handleOpenControlCenter = useCallback(() => setControlOpen(true), []);
  const handleTogglePromoAudio = useCallback(
    () =>
      setConfig((p) => ({
        ...p,
        audioMode: p.audioMode === 'promo' ? 'tv' : 'promo',
      })),
    []
  );

  // Persist locally-downloaded promo path/mediaId back into config for ALL strips sharing that URL!
  const handlePromoSavedLocal = useCallback((promoId, localMeta) => {
    if (!promoId || (!localMeta?.mediaId && !localMeta?.localNativePath)) return;
    setConfig((prev) => {
      const originItem = prev.promos.find((p) => p.id === promoId);
      const sharedUrl = originItem?.url?.trim() || '';
      let changed = false;
      const nextPromos = prev.promos.map((item) => {
        const matches =
          item.id === promoId ||
          (sharedUrl && item.url && item.url.trim() === sharedUrl && !item.mediaId && !item.localNativePath);
        if (!matches) return item;
        if (
          (localMeta.mediaId && item.mediaId === localMeta.mediaId) ||
          (localMeta.localNativePath && item.localNativePath === localMeta.localNativePath)
        ) {
          return item;
        }
        changed = true;
        return {
          ...item,
          mediaId: localMeta.mediaId || item.mediaId || '',
          localNativePath: localMeta.localNativePath || item.localNativePath || '',
          localSizeBytes: localMeta.localSizeBytes || item.localSizeBytes || 0,
        };
      });
      return changed ? { ...prev, promos: nextPromos } : prev;
    });
  }, []);

  // Persist locally-downloaded gallery image path/mediaId so GalleryWidget NEVER hits Wi-Fi!
  const handleGalleryItemSavedLocal = useCallback((itemId, localMeta) => {
    if (!itemId || (!localMeta?.mediaId && !localMeta?.localNativePath)) return;
    setConfig((prev) => {
      let changed = false;
      const nextItems = (prev.galleryItems || []).map((item) => {
        if (item.id !== itemId) return item;
        if (
          (localMeta.mediaId && item.mediaId === localMeta.mediaId) ||
          (localMeta.localNativePath && item.localNativePath === localMeta.localNativePath)
        ) {
          return item;
        }
        changed = true;
        return {
          ...item,
          mediaId: localMeta.mediaId || item.mediaId || '',
          localNativePath: localMeta.localNativePath || item.localNativePath || '',
          localSizeBytes: localMeta.localSizeBytes || item.localSizeBytes || 0,
        };
      });
      return changed ? { ...prev, galleryItems: nextItems } : prev;
    });
  }, []);

  // Persist locally-downloaded SideOverlayLayer design images permanently into config
  const handleSideOverlayItemSavedLocal = useCallback((itemId, localMeta) => {
    if (!itemId || (!localMeta?.mediaId && !localMeta?.localNativePath)) return;
    setConfig((prev) => {
      let changed = false;
      const nextItems = (prev.sideOverlayItems || []).map((item) => {
        if (item.id !== itemId) return item;
        if (
          (localMeta.mediaId && item.mediaId === localMeta.mediaId) ||
          (localMeta.localNativePath && item.localNativePath === localMeta.localNativePath)
        ) {
          return item;
        }
        changed = true;
        return {
          ...item,
          mediaId: localMeta.mediaId || item.mediaId || '',
          localNativePath: localMeta.localNativePath || item.localNativePath || '',
          localSizeBytes: localMeta.localSizeBytes || item.localSizeBytes || 0,
        };
      });
      return changed ? { ...prev, sideOverlayItems: nextItems } : prev;
    });
  }, []);

  const applyImportedThemeResult = (res) => {
    setConfig(res.config);
    setShowFirstRunImport(false);
    setFirstRunProgress('');
    setFirstRunUrl('');
    setGlobalToast(
      `Tema "${res.themeName}" aplicado (${res.restoredMediaCount} archivo(s) restaurados).`
    );
    setTimeout(() => setGlobalToast(''), 5000);
  };

  const handleFirstRunThemeImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFirstRunBusy(true);
    setFirstRunProgress('Importando tema completo...');
    try {
      const res = await importThemePackage(file, setFirstRunProgress);
      applyImportedThemeResult(res);
    } catch (err) {
      setFirstRunProgress(err?.message || 'No se pudo leer el archivo de tema.');
    } finally {
      setFirstRunBusy(false);
      e.target.value = '';
    }
  };

  const handleFirstRunUrlImport = async (e) => {
    e?.preventDefault?.();
    if (!firstRunUrl.trim()) {
      setFirstRunProgress('Pega una URL de tu archivo .nexora.json (GitHub, Drive, Dropbox o acortador).');
      return;
    }
    setFirstRunBusy(true);
    setFirstRunProgress('Descargando tema desde URL...');
    try {
      const res = await importThemeFromUrl(firstRunUrl.trim(), setFirstRunProgress);
      applyImportedThemeResult(res);
    } catch (err) {
      setFirstRunProgress(err?.message || 'No se pudo descargar el tema desde esa URL.');
    } finally {
      setFirstRunBusy(false);
    }
  };

  const handleFirstRunScanLocal = () => {
    const files = listNativeDeviceThemes();
    setFirstRunLocalFiles(files);
    if (files.length === 0) {
      setFirstRunProgress(
        'No se encontraron archivos .nexora.json en Descargas ni USB. Copia el archivo a Download/ o impórtalo por URL.'
      );
    } else {
      setFirstRunProgress(`Se encontraron ${files.length} archivo(s) de tema en tu TV Box:`);
    }
  };

  const handleFirstRunNativePick = async (filePath) => {
    setFirstRunBusy(true);
    try {
      const res = await importThemeFromNativePath(filePath, setFirstRunProgress);
      applyImportedThemeResult(res);
    } catch (err) {
      setFirstRunProgress(err?.message || 'Error leyendo el archivo local.');
    } finally {
      setFirstRunBusy(false);
    }
  };

  const closeTopModal = useCallback(() => {
    if (studioTab) {
      setStudioTab('');
      return true;
    }
    if (controlOpen) {
      setControlOpen(false);
      return true;
    }
    if (showFirstRunImport) {
      setShowFirstRunImport(false);
      return true;
    }
    if (takeoverActive) {
      setTakeoverActive(false);
      return true;
    }
    return false;
  }, [studioTab, controlOpen, showFirstRunImport, takeoverActive]);

  // Global Android TV Remote D-Pad Spatial Navigation Engine (anti-trap across lists, sliders & modals)
  useEffect(() => {
    return installTvRemoteNavigation({ onBack: closeTopModal });
  }, [closeTopModal]);

  // Sync open modal state with Android TV native Back button handler so Back closes menus instead of exiting app
  useEffect(() => {
    const anyModalOpen = Boolean(studioTab || controlOpen || showFirstRunImport || takeoverActive);
    window.__nexoraCloseTopModal = closeTopModal;
    try {
      window.NexoraNative?.setModalOpen?.(anyModalOpen);
    } catch {
      // ignore
    }
    return () => {
      if (window.__nexoraCloseTopModal === closeTopModal) {
        delete window.__nexoraCloseTopModal;
      }
    };
  }, [studioTab, controlOpen, showFirstRunImport, takeoverActive, closeTopModal]);

  // Android TV Remote / Keyboard Global Shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || tag === 'select';

      if (e.key === 'Escape') {
        closeTopModal();
        return;
      }

      if (typing || studioTab || controlOpen) return;

      const key = e.key.toLowerCase();
      if (key === 'c' || e.key === 'ContextMenu') {
        e.preventDefault();
        setControlOpen((v) => !v);
      } else if (key === 'l') {
        e.preventDefault();
        cycleLayout();
      } else if (key === 'm') {
        e.preventDefault();
        cycleAudio();
      } else if (key === 'p') {
        e.preventDefault();
        if (takeoverActive) setTakeoverActive(false);
        else triggerTakeover();
      } else if (key === 'i') {
        e.preventDefault();
        triggerTickerInterlude();
      } else if (e.key === 'PageUp' || e.key === 'ChannelUp') {
        e.preventDefault();
        stepChannel(1);
      } else if (e.key === 'PageDown' || e.key === 'ChannelDown') {
        e.preventDefault();
        stepChannel(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    studioTab,
    controlOpen,
    takeoverActive,
    closeTopModal,
    cycleLayout,
    cycleAudio,
    stepChannel,
    triggerTakeover,
    triggerTickerInterlude,
  ]);

  const wallpaperPreset =
    WALLPAPER_PRESETS.find((w) => w.id === config.wallpaperId) || WALLPAPER_PRESETS[0];

  const effectiveLayout = takeoverActive ? 'promo-only' : config.layout;
  const tvMuted =
    config.audioMode !== 'tv' ||
    effectiveLayout === 'promo-only' ||
    interludeAudioTakeover;
  const promoMuted = config.audioMode !== 'promo' || interludeAudioTakeover;

  // Critical for Xiaomi Mi Box 3 (2 GB RAM): stop decoding a hidden 3rd 1080p background video
  // whenever we're in split-screen / TV / promo layouts so YouTube & HLS get full hardware decode!
  const allowVideoWallpaper =
    wallpaperMedia.isVideo &&
    (effectiveLayout === 'nexora-home' || config.pauseBgVideoInSplit === false);

  const pipPositionClass =
    config.pipCorner === 'top-right'
      ? 'top-4 right-4'
      : config.pipCorner === 'bottom-left'
        ? 'bottom-16 left-4'
        : 'bottom-16 right-4';

  const splitTvPct = Math.min(78, Math.max(55, Number(config.splitRatio) || 68));
  const splitPromoPct = 100 - splitTvPct;
  const topBarStyle = config.topBarStyle || 'cafe-minimal';
  const isCafeTopBar = Boolean(config.showTopBar && topBarStyle !== 'studio-full');
  const isTvFullBleed = effectiveLayout === 'tv-only' && (isCafeTopBar || !config.showTopBar);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#070b14] text-white">
      {/* Global Backdrop Layer (video wallpaper automatically pauses outside Nexora Home to preserve Mi Box decoder!) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {wallpaperMedia.url && (!wallpaperMedia.isVideo || allowVideoWallpaper) ? (
          wallpaperMedia.isVideo ? (
            <video
              src={wallpaperMedia.url}
              autoPlay
              loop
              muted
              playsInline
              className="h-full w-full object-cover opacity-55"
            />
          ) : (
            <img
              src={wallpaperMedia.url}
              alt=""
              className="nexora-ambient-motion h-full w-full object-cover opacity-55"
            />
          )
        ) : (
          <div
            className="nexora-ambient-motion h-full w-full"
            style={{ background: wallpaperPreset.css }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/55" />
      </div>

      {/* Main Content Stage */}
      <div className="relative z-10 flex h-full w-full flex-col">
        {effectiveLayout === 'nexora-home' ? (
          <NexoraHome
            config={config}
            weather={weather}
            logoSrc={logoSrc}
            onSelectLayout={(layoutId) => setConfig((prev) => ({ ...prev, layout: layoutId }))}
            onSelectChannelAndSplit={(channelId) =>
              setConfig((prev) => ({
                ...prev,
                activeChannelId: channelId,
                layout: prev.layout === 'nexora-home' ? 'tv-only' : prev.layout,
              }))
            }
            onOpenControlCenter={handleOpenControlCenter}
            onOpenTab={(tab) => setStudioTab(tab)}
          />
        ) : (
          <div
            data-active-layout={effectiveLayout}
            className={`flex h-full w-full flex-col ${
              isTvFullBleed
                ? 'gap-0 p-0'
                : isCafeTopBar
                  ? 'gap-2.5 px-2.5 pb-2.5 pt-14 md:px-3.5 md:pb-3.5 md:pt-14'
                  : 'gap-2.5 p-2.5 md:p-3.5'
            }`}
          >
            {/* Compact Top Nexora Bar (Minimal Transparent Café Header by default!) */}
            {config.showTopBar && (
              <TopNexoraBar
                businessName={config.businessName}
                logoSrc={logoSrc}
                use24h={config.clock24h}
                weather={weather}
                wifiName={config.wifiName}
                layout={config.layout}
                audioMode={config.audioMode}
                takeoverActive={takeoverActive}
                styleVariant={topBarStyle}
                christmasModeEnabled={Boolean(config.christmasModeEnabled)}
                christmasShowGreeting={config.christmasShowGreeting !== false}
                christmasGreetingText={config.christmasGreetingText || '¡Feliz Navidad!'}
                onCycleLayout={cycleLayout}
                onCycleAudio={cycleAudio}
                onTriggerTakeover={() =>
                  takeoverActive ? setTakeoverActive(false) : triggerTakeover()
                }
                onOpenControlCenter={handleOpenControlCenter}
              />
            )}

            {/* Floating Settings Button when Top Bar is Hidden */}
            {!config.showTopBar && (
              <button
                type="button"
                data-topbar-settings-btn
                onClick={() => setControlOpen(true)}
                className="fixed top-3 right-3 z-30 inline-flex items-center gap-1.5 rounded-full cafe-settings-pill px-3.5 py-1.5 text-xs font-medium opacity-75 hover:opacity-100 transition"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#ebd0a6]" />
                <span>Ajustes</span>
              </button>
            )}

            {/* Takeover Countdown Chip */}
            {takeoverActive && (
              <div className="fixed bottom-16 left-1/2 z-30 -translate-x-1/2 flex items-center gap-3 rounded-full bg-amber-400 px-4 py-1.5 text-xs font-bold text-slate-950 shadow-xl">
                <span>PROMOCIONAL DESTACADO · Volviendo a TV en {takeoverRemaining}s</span>
                <button
                  type="button"
                  onClick={() => setTakeoverActive(false)}
                  className="rounded-full bg-slate-950/20 px-2.5 py-0.5 text-[11px] hover:bg-slate-950/35"
                >
                  Volver ahora
                </button>
              </div>
            )}

            {/* Dynamic Split / L-Bar / PiP / Fullscreen Stage */}
            <main className="relative flex flex-1 min-h-0 gap-2.5">
              {/* L-BAR & SPLIT-RIGHT (TV Left + Promo Right) */}
              {(effectiveLayout === 'l-bar' || effectiveLayout === 'split-right') && (
                <>
                  <section
                    className="h-full min-w-0"
                    style={{ width: `${splitTvPct}%` }}
                  >
                    <EntertainmentPlayer
                      channel={activeChannel}
                      muted={tvMuted}
                      streamQuality={config.streamQuality || '480p'}
                      streamMaxFps={config.streamMaxFps || '30'}
                      onCycleQuality={cycleStreamQuality}
                      onCycleFps={cycleStreamFps}
                      onToggleAudio={cycleAudio}
                      onPrevChannel={handlePrevChannel}
                      onNextChannel={handleNextChannel}
                      onOpenSources={handleOpenSources}
                      performanceMode={effectivePerfMode}
                      logoSrc={logoSrc}
                      logoOverlayEnabled={config.logoOverlayEnabled}
                      logoOverlayPosition={config.logoOverlayPosition}
                      logoSizePx={config.logoSizePx}
                      logoOpacity={config.logoOpacity}
                    />
                  </section>
                  <aside
                    className="h-full min-w-0"
                    style={{ width: `${splitPromoPct}%` }}
                  >
                    <PromoPlayer
                      promos={config.promos}
                      businessName={config.businessName}
                      wifiName={config.wifiName}
                      wifiPassword={config.wifiPassword}
                      logoSrc={logoSrc}
                      muted={promoMuted}
                      promoVideoMode={config.promoVideoMode || 'hd'}
                      promoLoopRepeats={config.promoLoopRepeats ?? 2}
                      onCyclePromoMode={cyclePromoVideoMode}
                      onPromoSavedLocal={handlePromoSavedLocal}
                      onOpenPromoManager={handleOpenPromos}
                      onToggleFullscreenPromo={triggerTakeover}
                      onTogglePromoAudio={handleTogglePromoAudio}
                    />
                  </aside>
                </>
              )}

              {/* SPLIT-LEFT (Promo Left + TV Right) */}
              {effectiveLayout === 'split-left' && (
                <>
                  <aside
                    className="h-full min-w-0"
                    style={{ width: `${splitPromoPct}%` }}
                  >
                    <PromoPlayer
                      promos={config.promos}
                      businessName={config.businessName}
                      wifiName={config.wifiName}
                      wifiPassword={config.wifiPassword}
                      logoSrc={logoSrc}
                      muted={promoMuted}
                      promoVideoMode={config.promoVideoMode || 'hd'}
                      promoLoopRepeats={config.promoLoopRepeats ?? 2}
                      onCyclePromoMode={cyclePromoVideoMode}
                      onPromoSavedLocal={handlePromoSavedLocal}
                      onOpenPromoManager={handleOpenPromos}
                      onToggleFullscreenPromo={triggerTakeover}
                      onTogglePromoAudio={handleTogglePromoAudio}
                    />
                  </aside>
                  <section
                    className="h-full min-w-0"
                    style={{ width: `${splitTvPct}%` }}
                  >
                    <EntertainmentPlayer
                      channel={activeChannel}
                      muted={tvMuted}
                      streamQuality={config.streamQuality || '480p'}
                      streamMaxFps={config.streamMaxFps || '30'}
                      onCycleQuality={cycleStreamQuality}
                      onCycleFps={cycleStreamFps}
                      onToggleAudio={cycleAudio}
                      onPrevChannel={handlePrevChannel}
                      onNextChannel={handleNextChannel}
                      onOpenSources={handleOpenSources}
                      performanceMode={effectivePerfMode}
                      logoSrc={logoSrc}
                      logoOverlayEnabled={config.logoOverlayEnabled}
                      logoOverlayPosition={config.logoOverlayPosition}
                      logoSizePx={config.logoSizePx}
                      logoOpacity={config.logoOpacity}
                    />
                  </section>
                </>
              )}

              {/* PICTURE-IN-PICTURE (TV Full + Floating Promo Overlay) */}
              {effectiveLayout === 'pip' && (
                <section className="relative h-full w-full">
                  <EntertainmentPlayer
                    channel={activeChannel}
                    muted={tvMuted}
                    streamQuality={config.streamQuality || '480p'}
                    streamMaxFps={config.streamMaxFps || '30'}
                    onCycleQuality={cycleStreamQuality}
                    onCycleFps={cycleStreamFps}
                    onToggleAudio={cycleAudio}
                    onPrevChannel={handlePrevChannel}
                    onNextChannel={handleNextChannel}
                    onOpenSources={handleOpenSources}
                    performanceMode={effectivePerfMode}
                    logoSrc={logoSrc}
                    logoOverlayEnabled={config.logoOverlayEnabled}
                    logoOverlayPosition={config.logoOverlayPosition}
                    logoSizePx={config.logoSizePx}
                    logoOpacity={config.logoOpacity}
                  />
                  <div
                    className={`absolute z-20 h-[36%] w-[26%] min-h-[190px] min-w-[260px] max-w-[380px] shadow-2xl shadow-black/80 ${pipPositionClass}`}
                  >
                    <PromoPlayer
                      promos={config.promos}
                      businessName={config.businessName}
                      wifiName={config.wifiName}
                      wifiPassword={config.wifiPassword}
                      logoSrc={logoSrc}
                      muted={promoMuted}
                      promoVideoMode={config.promoVideoMode || 'hd'}
                      promoLoopRepeats={config.promoLoopRepeats ?? 2}
                      onCyclePromoMode={cyclePromoVideoMode}
                      onPromoSavedLocal={handlePromoSavedLocal}
                      compact
                      onOpenPromoManager={handleOpenPromos}
                      onToggleFullscreenPromo={triggerTakeover}
                      onTogglePromoAudio={handleTogglePromoAudio}
                    />
                  </div>
                </section>
              )}

              {/* TV ONLY */}
              {effectiveLayout === 'tv-only' && (
                <section className="h-full w-full">
                  <EntertainmentPlayer
                    channel={activeChannel}
                    muted={tvMuted}
                    streamQuality={config.streamQuality || '480p'}
                    streamMaxFps={config.streamMaxFps || '30'}
                    onCycleQuality={cycleStreamQuality}
                    onCycleFps={cycleStreamFps}
                    onToggleAudio={cycleAudio}
                    onPrevChannel={handlePrevChannel}
                    onNextChannel={handleNextChannel}
                    onOpenSources={handleOpenSources}
                    performanceMode={effectivePerfMode}
                    logoSrc={logoSrc}
                    logoOverlayEnabled={config.logoOverlayEnabled}
                    logoOverlayPosition={config.logoOverlayPosition}
                    logoSizePx={config.logoSizePx}
                    logoOpacity={config.logoOpacity}
                    topBarClearance={isCafeTopBar}
                    fullBleed={isTvFullBleed}
                  />
                </section>
              )}

              {/* PROMO ONLY / SCHEDULED TAKEOVER */}
              {effectiveLayout === 'promo-only' && (
                <section className="h-full w-full">
                  <PromoPlayer
                    promos={config.promos}
                    businessName={config.businessName}
                    wifiName={config.wifiName}
                    wifiPassword={config.wifiPassword}
                    logoSrc={logoSrc}
                    muted={takeoverActive ? false : promoMuted}
                    promoVideoMode={config.promoVideoMode || 'hd'}
                    promoLoopRepeats={config.promoLoopRepeats ?? 2}
                    onCyclePromoMode={cyclePromoVideoMode}
                    onPromoSavedLocal={handlePromoSavedLocal}
                    isFullscreen
                    onOpenPromoManager={handleOpenPromos}
                    onToggleFullscreenPromo={() => {
                      if (takeoverActive) setTakeoverActive(false);
                      else setConfig((p) => ({ ...p, layout: 'tv-only' }));
                    }}
                    onTogglePromoAudio={cycleAudio}
                  />
                </section>
              )}
            </main>

            {/* Commercial Ticker Bar + Creative Miniature Interludes (now also supported in Solo TV!) */}
            {(effectiveLayout === 'l-bar' ||
              (effectiveLayout === 'tv-only' &&
                config.showTicker !== false &&
                config.showTickerInTvOnly !== false) ||
              (config.showTicker && effectiveLayout !== 'tv-only')) && (
              <CommercialTicker
                messages={config.tickerMessages}
                businessName={config.businessName}
                wifiName={config.wifiName}
                speedSec={config.tickerSpeed}
                fontId={config.tickerFont}
                bold={config.tickerBold !== false}
                textSize={config.tickerSize}
                showClock={config.tickerShowClock !== false}
                use24h={config.clock24h}
                interludeEnabled={
                  config.tickerInterludeEnabled !== false &&
                  (config.tickerInterludeScope !== 'tv-only' || effectiveLayout === 'tv-only')
                }
                interludeDesign={config.tickerInterludeDesign || 'broadcast-riser'}
                interludeDesignMode={config.tickerInterludeDesignMode || 'fixed'}
                interludeDesignPool={config.tickerInterludeDesignPool}
                interludeDesignReps={config.tickerInterludeDesignReps || 1}
                interludeIntervalSec={config.tickerInterludeIntervalSec || 30}
                interludeDurationMode={config.tickerInterludeDurationMode || 'video-auto'}
                interludeDurationSec={config.tickerInterludeDurationSec || 10}
                interludeSource={config.tickerInterludeSource || 'both'}
                interludeShowTitle={config.tickerInterludeShowTitle !== false}
                interludeSize={config.tickerInterludeSize || 'md'}
                interludePosition={config.tickerInterludePosition || 'ticker'}
                interludeAltStartPhase={config.tickerInterludeAltStartPhase || 'ticker'}
                interludeTickerReps={config.tickerInterludeTickerReps || 3}
                interludeCenterReps={config.tickerInterludeCenterReps || 1}
                interludeSwapAudio={Boolean(config.tickerInterludeSwapAudio)}
                interludeForceBottomMuted={takeoverActive || effectiveLayout === 'promo-only'}
                promos={config.promos}
                galleryItems={config.galleryItems}
                manualTriggerNonce={interludeTriggerNonce}
                onManualTriggerInterlude={triggerTickerInterlude}
                onAudioTakeoverChange={setInterludeAudioTakeover}
              />
            )}

            {/* Floating Clock Widget (6 designs) & Transparent Gallery Widget */}
            <ClockWidget
              enabled={Boolean(config.clockWidgetEnabled)}
              styleId={config.clockWidgetStyle}
              position={config.clockWidgetPosition}
              size={config.clockWidgetSize}
              opacity={config.clockWidgetOpacity}
              showSeconds={config.clockWidgetShowSeconds !== false}
              use24h={config.clock24h}
            />
            <GalleryWidget
              enabled={Boolean(config.galleryWidgetEnabled)}
              items={config.galleryItems}
              layout={config.galleryWidgetLayout || 'samsung-dock'}
              position={config.galleryWidgetPosition}
              centerOffset={config.galleryWidgetCenterOffset || 0}
              sizePx={config.galleryWidgetSizePx}
              radiusPx={config.galleryWidgetRadiusPx ?? 22}
              samsungAnim={config.galleryWidgetSamsungAnim || 'samsung-hub'}
              imageFit={config.galleryWidgetImageFit || 'contain'}
              opacity={config.galleryWidgetOpacity}
              durationSec={config.galleryWidgetDurationSec}
              transition={config.galleryWidgetTransition}
              transparentBg={config.galleryWidgetTransparentBg !== false}
              onGalleryItemSavedLocal={handleGalleryItemSavedLocal}
            />
            {/* 3 Dynamic 15-Day / Time-Aware Smart Widgets */}
            <CalendarFortnightWidget
              enabled={Boolean(config.calendarWidgetEnabled)}
              position={config.calendarWidgetPosition}
              size={config.calendarWidgetSize}
              opacity={config.calendarWidgetOpacity}
              transparentBg={Boolean(config.calendarWidgetTransparentBg)}
              title={config.calendarWidgetTitle}
              events={config.calendarWidgetEvents}
            />
            <FortnightCampaignWidget
              enabled={Boolean(config.fortnightWidgetEnabled)}
              position={config.fortnightWidgetPosition}
              size={config.fortnightWidgetSize}
              opacity={config.fortnightWidgetOpacity}
              mode={config.fortnightWidgetMode}
              startDate={config.fortnightWidgetStartDate}
              campaigns={config.fortnightWidgetCampaigns}
            />
            <SmartScheduleWidget
              enabled={Boolean(config.scheduleWidgetEnabled)}
              position={config.scheduleWidgetPosition}
              size={config.scheduleWidgetSize}
              opacity={config.scheduleWidgetOpacity}
              openHour={config.scheduleWidgetOpenHour}
              closeHour={config.scheduleWidgetCloseHour}
              openDays={config.scheduleWidgetOpenDays}
              morningMsg={config.scheduleWidgetMorningMsg}
              afternoonMsg={config.scheduleWidgetAfternoonMsg}
              eveningMsg={config.scheduleWidgetEveningMsg}
              contact={config.scheduleWidgetContact}
              showWeather={config.scheduleWidgetShowWeather !== false}
              weather={weather}
              specialNote={config.scheduleWidgetSpecialNote}
              specialUntil={config.scheduleWidgetSpecialUntil}
            />
            {/* Special Christmas Edition Lightweight Overlay (Snowfall + Top Café Fairy Lights) */}
            <ChristmasOverlay
              enabled={Boolean(config.christmasModeEnabled)}
              themeStyle={config.christmasThemeStyle || 'cafe-navidad'}
              snowIntensity={config.christmasSnowIntensity || 'soft'}
              showLights={config.christmasShowLights !== false}
              showCornerDecor={config.christmasShowCornerDecor !== false}
              performanceMode={effectivePerfMode}
            />
            {/* Frontmost Lateral Transparent Design Layer (z-[35], above video/promos/ticker) */}
            <SideOverlayLayer
              enabled={Boolean(config.sideOverlayEnabled)}
              items={config.sideOverlayItems}
              side={config.sideOverlaySide || 'left'}
              widthPct={config.sideOverlayWidthPct || 34}
              fullHeight={config.sideOverlayFullHeight !== false}
              opacity={config.sideOverlayOpacity ?? 95}
              fit={config.sideOverlayFit || 'contain'}
              align={config.sideOverlayAlign || 'center'}
              mode={config.sideOverlayMode || 'carousel'}
              mosaicSlots={config.sideOverlayMosaicSlots || 3}
              mosaicMotion={config.sideOverlayMosaicMotion || 'cascade'}
              durationSec={config.sideOverlayDurationSec || 8}
              transition={config.sideOverlayTransition || 'fade'}
              onItemSavedLocal={handleSideOverlayItemSavedLocal}
            />
          </div>
        )}
      </div>

      {/* Global Toast Notification */}
      {globalToast && (
        <div className="fixed top-16 left-1/2 z-50 -translate-x-1/2 rounded-full bg-emerald-400 px-5 py-2 text-xs font-extrabold text-slate-950 shadow-2xl">
          {globalToast}
        </div>
      )}

      {/* First-Run Welcome Import Banner (URL + Native USB/Download Scan + Local File) */}
      {showFirstRunImport && !studioTab && !controlOpen && (
        <div
          data-tv-nav-scope="first-run"
          className="fixed bottom-16 left-1/2 z-40 w-[94%] max-w-3xl -translate-x-1/2 rounded-2xl nexora-glass border-cyan-400/50 p-4 shadow-2xl shadow-black/80 space-y-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-400/20 text-cyan-300">
                <Package className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white">
                  ¿Pantalla nueva? Importa tu tema desde una URL o desde Descargas / USB
                </p>
                <p className="text-xs text-slate-300/85">
                  {firstRunProgress ||
                    'Pega el enlace de tu archivo .nexora.json (GitHub, Google Drive, Dropbox o enlace corto) para restaurar todo al instante.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowFirstRunImport(false)}
              title="Continuar con el diseño inicial"
              className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/20 transition"
            >
              <X className="h-3.5 w-3.5" />
              <span>Ahora no</span>
            </button>
          </div>

          <form onSubmit={handleFirstRunUrlImport} className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[230px]">
              <Link2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cyan-300" />
              <input
                type="url"
                value={firstRunUrl}
                onChange={(e) => setFirstRunUrl(e.target.value)}
                placeholder="https://raw.githubusercontent.com/.../tema.nexora.json (o Drive / Dropbox / bit.ly)"
                className="w-full rounded-xl bg-black/55 border border-white/15 pl-9 pr-3 py-2 text-xs text-white placeholder-slate-400"
              />
            </div>

            <button
              type="submit"
              disabled={firstRunBusy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-cyan-300 disabled:opacity-50 transition"
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>{firstRunBusy ? 'Importando...' : 'Importar por URL'}</span>
            </button>

            {hasNativeTvBridge() ? (
              <button
                type="button"
                disabled={firstRunBusy}
                onClick={handleFirstRunScanLocal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-300 disabled:opacity-50 transition"
              >
                <FolderSearch className="h-3.5 w-3.5" />
                <span>Buscar en USB / Descargas</span>
              </button>
            ) : (
              <label
                tabIndex={0}
                role="button"
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl bg-white/12 border border-white/15 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20 transition"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Archivo local</span>
                <input
                  type="file"
                  accept=".json,.nexora,.nexora.json"
                  onChange={handleFirstRunThemeImport}
                  className="hidden"
                />
              </label>
            )}
          </form>

          {firstRunLocalFiles.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {firstRunLocalFiles.map((f) => (
                <button
                  key={f.path}
                  type="button"
                  disabled={firstRunBusy}
                  onClick={() => handleFirstRunNativePick(f.path)}
                  className="rounded-xl bg-emerald-500/20 border border-emerald-400/45 px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/35"
                >
                  {f.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Nexora Control Center Overlay (Right-side 2-column quick panel) */}
      <ControlCenterOverlay
        open={controlOpen && !studioTab}
        config={config}
        onClose={() => setControlOpen(false)}
        onOpenStudioTab={(tab) => {
          setControlOpen(false);
          setStudioTab(tab);
        }}
        onJumpNexoraHome={() => setConfig((prev) => ({ ...prev, layout: 'nexora-home' }))}
        onToggleFullscreenTakeover={() =>
          takeoverActive ? setTakeoverActive(false) : triggerTakeover()
        }
      />

      {/* Full Studio Configuration Modal */}
      <StudioModal
        openTab={studioTab}
        config={config}
        onChange={setConfig}
        onSelectTab={setStudioTab}
        onClose={() => setStudioTab('')}
        onPlayChannel={(channelId) =>
          setConfig((prev) => ({
            ...prev,
            activeChannelId: channelId,
            layout:
              prev.layout === 'promo-only' || prev.layout === 'nexora-home'
                ? 'tv-only'
                : prev.layout,
          }))
        }
        onTriggerTakeover={triggerTakeover}
        onTriggerInterlude={triggerTickerInterlude}
        onSyncRemoteNow={syncRemoteNow}
        syncStatus={syncStatus}
        onLoadFromDb={handleLoadFromDb}
        onSaveToDb={handleSaveToDb}
        dbStatus={dbStatus}
        weather={weather}
      />
    </div>
  );
}
