import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Clock,
  CloudDownload,
  Copy,
  Download,
  Eye,
  EyeOff,
  Film,
  Gauge,
  HardDrive,
  Image as ImageIcon,
  Link2,
  Megaphone,
  Plus,
  Scissors,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  deleteMediaFile,
  formatBytes,
  getMediaObjectUrl,
  saveMediaFile,
} from '../../lib/mediaDb';
import {
  PROMO_QUALITY_OPTIONS,
  TRANSPARENT_IMAGE_ACCEPT,
  USB_FOLDER_PRESETS,
} from '../../data/defaults';
import {
  deleteNativeMediaIfAny,
  downloadMediaToSystem,
  getCombinedStorageInfo,
  getOptimizedPromoVideo,
  isPromoSavedLocally,
  resolveLocalPromoSource,
} from '../../lib/promoOptimizer';
import UsbFolderImporter from './UsbFolderImporter';
import VideoTrimStripEditor, { formatSecShort } from './VideoTrimStripEditor';

function nextStripTitle(baseTitle = 'Video Promo', existingPromos = []) {
  const cleanBase = (baseTitle || 'Video Promo').replace(/\s*\(Tira\s+\d+\)\s*$/i, '').trim() || 'Video Promo';
  const existingTitles = new Set((existingPromos || []).map((p) => (p.title || '').toLowerCase()));
  for (let n = 2; n < 99; n += 1) {
    const candidate = `${cleanBase} (Tira ${n})`;
    if (!existingTitles.has(candidate.toLowerCase())) return candidate;
  }
  return `${cleanBase} (Copia)`;
}

const CARD_GRADIENTS = [
  { name: 'Océano Nexora', css: 'linear-gradient(155deg, #0c2340 0%, #0b3a4a 48%, #071322 100%)' },
  { name: 'Esmeralda', css: 'linear-gradient(155deg, #0b2b26 0%, #0f3b3e 50%, #07121b 100%)' },
  { name: 'Dorado Oferta', css: 'linear-gradient(155deg, #331e08 0%, #4d290c 50%, #140c06 100%)' },
  { name: 'Violeta Cine', css: 'linear-gradient(155deg, #221238 0%, #1b214a 52%, #090d1b 100%)' },
  { name: 'Rubí Promo', css: 'linear-gradient(155deg, #3b0d1f 0%, #4c112d 52%, #13060d 100%)' },
];

export default function PromosEditor({ config, onChange, onTriggerTakeover }) {
  const [mode, setMode] = useState('upload'); // 'upload' | 'url' | 'card'
  const [urlInput, setUrlInput] = useState('');
  const [urlKind, setUrlKind] = useState('video');
  const [urlTitle, setUrlTitle] = useState('');
  const [urlDuration, setUrlDuration] = useState(12);
  const [urlSaveLocal, setUrlSaveLocal] = useState(true);
  const [downloadProgressMsg, setDownloadProgressMsg] = useState('');
  const [downloadingPromoId, setDownloadingPromoId] = useState('');

  // Card builder state
  const [cardTitle, setCardTitle] = useState('');
  const [cardHighlight, setCardHighlight] = useState('2 × 1');
  const [cardBadge, setCardBadge] = useState('PROMO DEL DÍA');
  const [cardSubtitle, setCardSubtitle] = useState('');
  const [cardQrMode, setCardQrMode] = useState('custom'); // 'custom' | 'wifi' | 'none'
  const [cardQrText, setCardQrText] = useState('');
  const [cardQrLabel, setCardQrLabel] = useState('Escanea aquí');
  const [cardGradient, setCardGradient] = useState(CARD_GRADIENTS[0].css);
  const [cardDuration, setCardDuration] = useState(12);

  const [busy, setBusy] = useState(false);
  const [optimizingMsg, setOptimizingMsg] = useState('');
  const [feedback, setFeedback] = useState('');
  const [storageInfo, setStorageInfo] = useState(null);
  const [editingTrimId, setEditingTrimId] = useState('');

  const refreshStorage = () => {
    getCombinedStorageInfo().then(setStorageInfo).catch(() => {});
  };

  useEffect(() => {
    refreshStorage();
  }, [config.promos.length]);

  const showMsg = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 6000);
  };

  const remoteUnstoredPromos = config.promos.filter(
    (p) => (p.kind === 'video' || p.kind === 'image') && p.url && !isPromoSavedLocally(p)
  );

  const handleSaveSinglePromoLocal = async (item) => {
    if (!item?.url || busy) return;
    setBusy(true);
    setDownloadingPromoId(item.id);
    setDownloadProgressMsg(`Descargando "${item.title || 'Promo'}" al sistema...`);
    try {
      const res = await downloadMediaToSystem(item.url, {
        title: item.title || 'promo',
        kind: item.kind === 'image' ? 'promo-img' : 'promo',
        onProgress: ({ pct, downloadedBytes, totalBytes }) => {
          const sizeStr = totalBytes
            ? ` (${formatBytes(downloadedBytes)} / ${formatBytes(totalBytes)})`
            : downloadedBytes
              ? ` (${formatBytes(downloadedBytes)})`
              : '';
          setDownloadProgressMsg(
            `Descargando "${item.title || 'Promo'}": ${pct > 0 ? `${pct}%` : '...'}${sizeStr}`
          );
        },
      });
      if (res.ok) {
        const sharedUrl = item.url.trim();
        onChange({
          ...config,
          promos: config.promos.map((p) =>
            p.id === item.id || (sharedUrl && p.url && p.url.trim() === sharedUrl && !isPromoSavedLocally(p))
              ? {
                  ...p,
                  mediaId: res.mediaId || p.mediaId || '',
                  localNativePath: res.localNativePath || p.localNativePath || '',
                  localSizeBytes: res.size || p.localSizeBytes || 0,
                }
              : p
          ),
        });
        refreshStorage();
        showMsg(
          `"${item.title || 'Promocional'}" quedó guardado permanentemente en el sistema (${formatBytes(res.size)}). Ya no interrumpirá tu stream.`
        );
      } else {
        showMsg(res.error || 'No se pudo descargar el archivo desde esa URL.');
      }
    } finally {
      setDownloadingPromoId('');
      setDownloadProgressMsg('');
      setBusy(false);
    }
  };

  const handleSaveAllRemotePromosLocal = async () => {
    if (remoteUnstoredPromos.length === 0 || busy) return;
    setBusy(true);
    let savedCount = 0;
    let updatedPromos = [...config.promos];
    try {
      for (let i = 0; i < remoteUnstoredPromos.length; i += 1) {
        const item = remoteUnstoredPromos[i];
        setDownloadingPromoId(item.id);
        setDownloadProgressMsg(
          `Guardando ${i + 1}/${remoteUnstoredPromos.length}: "${item.title || 'Promo'}"...`
        );
        const res = await downloadMediaToSystem(item.url, {
          title: item.title || 'promo',
          kind: item.kind === 'image' ? 'promo-img' : 'promo',
          onProgress: ({ pct, downloadedBytes, totalBytes }) => {
            const sizeStr = totalBytes
              ? ` · ${formatBytes(downloadedBytes)}/${formatBytes(totalBytes)}`
              : '';
            setDownloadProgressMsg(
              `Guardando ${i + 1}/${remoteUnstoredPromos.length} (${pct > 0 ? `${pct}%` : '...'}${sizeStr})`
            );
          },
        });
        if (res.ok) {
          savedCount += 1;
          updatedPromos = updatedPromos.map((p) =>
            p.id === item.id
              ? {
                  ...p,
                  mediaId: res.mediaId || p.mediaId || '',
                  localNativePath: res.localNativePath || p.localNativePath || '',
                  localSizeBytes: res.size || p.localSizeBytes || 0,
                }
              : p
          );
          onChange({ ...config, promos: updatedPromos });
        }
      }
      refreshStorage();
      showMsg(
        savedCount > 0
          ? `¡Listo! Se guardaron ${savedCount} de ${remoteUnstoredPromos.length} promocional(es) en el sistema. Ahora corren 100% locales sin gastar Wi-Fi.`
          : 'El servidor remoto bloqueó la descarga desde navegador (CORS). En tu APK Android TV se descargarán automáticamente sin bloqueo.'
      );
    } finally {
      setDownloadingPromoId('');
      setDownloadProgressMsg('');
      setBusy(false);
    }
  };

  const handleBatchOptimizePromos = async (targetMode) => {
    const videoPromos = config.promos.filter((p) => p.kind === 'video' && p.enabled !== false);
    if (videoPromos.length === 0) {
      showMsg('No hay videos promocionales activos para optimizar.');
      return;
    }
    setBusy(true);
    let okCount = 0;
    try {
      for (let i = 0; i < videoPromos.length; i += 1) {
        const item = videoPromos[i];
        setOptimizingMsg(`Optimizando video ${i + 1}/${videoPromos.length}: ${item.title || 'Promo'}...`);
        const resolved = await resolveLocalPromoSource(item);
        let srcUrl = resolved.url;
        if (!resolved.isLocal && item.url) {
          const dl = await downloadMediaToSystem(item.url, {
            title: item.title || 'promo',
            kind: 'promo',
          });
          if (dl.ok && dl.localUrl) srcUrl = dl.localUrl;
        }
        if (!srcUrl) continue;
        const cacheKey = item.mediaId || item.localNativePath || item.url || item.id;
        const res = await getOptimizedPromoVideo(cacheKey, srcUrl, targetMode, (pct) => {
          setOptimizingMsg(`Optimizando ${i + 1}/${videoPromos.length} (${pct}%)...`);
        });
        if (res?.optimized) okCount += 1;
      }
      refreshStorage();
      showMsg(
        okCount > 0
          ? `Se optimizaron ${okCount} video(s) promocionales a ${targetMode === '360p15' ? '360p · 15 FPS' : '480p · 24 FPS'} y quedaron guardados en caché local.`
          : 'No se pudo recodificar el video remoto por restricciones CORS; guárdalo primero en el sistema o usa "Cuadros HD".'
      );
    } finally {
      setOptimizingMsg('');
      setBusy(false);
    }
  };

  const handleUploadLocalFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setBusy(true);
    try {
      const created = [];
      for (const file of files) {
        const isVideo = file.type.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/i.test(file.name);
        const saved = await saveMediaFile(file, 'promo');
        created.push({
          id: `promo_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          kind: isVideo ? 'video' : 'image',
          title: file.name.replace(/\.[^.]+$/, ''),
          badge: isVideo ? 'VIDEO PROMO' : 'ANUNCIO',
          mediaId: saved.id,
          url: '',
          fit: 'cover',
          durationSec: 10,
          enabled: true,
        });
      }
      onChange({
        ...config,
        promos: [...created, ...config.promos],
      });
      refreshStorage();
      showMsg(`Se guardaron ${created.length} archivo(s) promocionales en la memoria local.`);
    } catch {
      showMsg('Error al guardar el archivo. Verifica el espacio disponible en el dispositivo.');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleAddUrlPromo = async (e) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) {
      showMsg('Pega un enlace de video MP4, imagen o archivo público de Google Drive / GitHub.');
      return;
    }

    const title =
      urlTitle.trim() || (urlKind === 'video' ? 'Video Promocional' : 'Banner Promocional');

    let localMeta = { mediaId: '', localNativePath: '', localSizeBytes: 0 };
    let note = 'Promocional por enlace agregado al carrusel.';

    if (urlSaveLocal) {
      setBusy(true);
      setDownloadProgressMsg(`Descargando "${title}" para guardarlo en el sistema...`);
      try {
        const res = await downloadMediaToSystem(trimmed, {
          title,
          kind: urlKind === 'image' ? 'promo-img' : 'promo',
          onProgress: ({ pct, downloadedBytes, totalBytes }) => {
            const sizeStr = totalBytes
              ? ` (${formatBytes(downloadedBytes)} / ${formatBytes(totalBytes)})`
              : downloadedBytes
                ? ` (${formatBytes(downloadedBytes)})`
                : '';
            setDownloadProgressMsg(
              `Descargando "${title}": ${pct > 0 ? `${pct}%` : '...'}${sizeStr}`
            );
          },
        });
        if (res.ok) {
          localMeta = {
            mediaId: res.mediaId || '',
            localNativePath: res.localNativePath || '',
            localSizeBytes: res.size || 0,
          };
          note = `¡Descargado y guardado en el sistema (${formatBytes(res.size)})! Ahora se reproducirá 100% local sin interrumpir YouTube ni TV.`;
        } else if (res.corsBlocked) {
          note =
            'Agregado con su URL. En navegador de PC el servidor bloqueó la descarga directa (CORS), pero en tu APK de Android TV se descargará y guardará automáticamente al sistema.';
        } else {
          showMsg(res.error || 'No se pudo descargar el archivo desde esa URL.');
          return;
        }
      } finally {
        setDownloadProgressMsg('');
        setBusy(false);
      }
    }

    const newItem = {
      id: `promo_url_${Date.now()}`,
      kind: urlKind,
      title,
      badge: urlKind === 'video' ? 'VIDEO PROMO' : 'PROMOCIÓN',
      url: trimmed,
      mediaId: localMeta.mediaId,
      localNativePath: localMeta.localNativePath,
      localSizeBytes: localMeta.localSizeBytes,
      fit: 'cover',
      durationSec: Number(urlDuration) || 12,
      enabled: true,
    };
    onChange({
      ...config,
      promos: [newItem, ...config.promos],
    });
    setUrlInput('');
    setUrlTitle('');
    refreshStorage();
    showMsg(note);
  };

  const handleAddCardPromo = (e) => {
    e.preventDefault();
    if (!cardTitle.trim() && !cardHighlight.trim()) {
      showMsg('Escribe al menos un título o texto destacado para la tarjeta.');
      return;
    }
    const newCard = {
      id: `promo_card_${Date.now()}`,
      kind: 'card',
      title: cardTitle.trim() || 'OFERTA ESPECIAL',
      highlight: cardHighlight.trim(),
      badge: cardBadge.trim(),
      subtitle: cardSubtitle.trim(),
      qrMode: cardQrMode === 'wifi' ? 'wifi' : undefined,
      qrText: cardQrMode === 'custom' ? cardQrText.trim() : '',
      qrLabel: cardQrMode === 'none' ? '' : cardQrLabel.trim(),
      gradient: cardGradient,
      durationSec: Number(cardDuration) || 12,
      enabled: true,
    };
    onChange({
      ...config,
      promos: [newCard, ...config.promos],
    });
    setCardTitle('');
    setCardSubtitle('');
    showMsg('Tarjeta comercial con QR creada y activada.');
  };

  const toggleEnabled = (id) => {
    onChange({
      ...config,
      promos: config.promos.map((p) => (p.id === id ? { ...p, enabled: p.enabled === false } : p)),
    });
  };

  const toggleFit = (id) => {
    onChange({
      ...config,
      promos: config.promos.map((p) =>
        p.id === id ? { ...p, fit: p.fit === 'contain' ? 'cover' : 'contain' } : p
      ),
    });
  };

  const movePromo = (idx, delta) => {
    const target = idx + delta;
    if (target < 0 || target >= config.promos.length) return;
    const copy = [...config.promos];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    onChange({ ...config, promos: copy });
  };

  const updatePromoFields = (id, patch) => {
    onChange({
      ...config,
      promos: config.promos.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    });
  };

  const duplicatePromoStrip = (item) => {
    const idx = config.promos.findIndex((p) => p.id === item.id);
    const newId = `promo_strip_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const copyItem = {
      ...structuredClone(item),
      id: newId,
      title: nextStripTitle(item.title, config.promos),
    };
    const nextList = [...config.promos];
    nextList.splice(idx >= 0 ? idx + 1 : 0, 0, copyItem);
    onChange({ ...config, promos: nextList });
    if (item.kind === 'video') {
      setEditingTrimId(newId);
    }
    showMsg(`Se duplicó "${copyItem.title}" compartiendo el mismo archivo local (0 MB extra).`);
  };

  const duplicateNextVideoSegment = (item, currentEnd, clipLen, totalDur) => {
    const idx = config.promos.findIndex((p) => p.id === item.id);
    const nextStart = Number(Math.max(0, currentEnd).toFixed(1));
    const targetLen = Math.max(3, Number(clipLen) || 10);
    const nextEnd =
      totalDur > 0
        ? Number(Math.min(totalDur, nextStart + targetLen).toFixed(1))
        : Number((nextStart + targetLen).toFixed(1));
    const newId = `promo_strip_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const nextStrip = {
      ...structuredClone(item),
      id: newId,
      title: nextStripTitle(item.title, config.promos),
      trimStartSec: nextStart,
      trimEndSec: nextEnd > nextStart + 0.5 ? nextEnd : 0,
    };
    const nextList = [...config.promos];
    nextList.splice(idx >= 0 ? idx + 1 : 0, 0, nextStrip);
    onChange({ ...config, promos: nextList });
    setEditingTrimId(newId);
    showMsg(
      `Nueva tira "${nextStrip.title}" creada (${formatSecShort(nextStart)} → ${formatSecShort(nextEnd)}) sin duplicar espacio.`
    );
  };

  const splitVideoAtPlayhead = (item, cutTime, curStart, curEnd) => {
    const idx = config.promos.findIndex((p) => p.id === item.id);
    if (idx < 0) return;
    const newId = `promo_strip_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const firstStrip = {
      ...item,
      trimStartSec: Number(curStart.toFixed(1)),
      trimEndSec: Number(cutTime.toFixed(1)),
    };
    const secondStrip = {
      ...structuredClone(item),
      id: newId,
      title: nextStripTitle(item.title, config.promos),
      trimStartSec: Number(cutTime.toFixed(1)),
      trimEndSec: curEnd > cutTime + 0.5 ? Number(curEnd.toFixed(1)) : 0,
    };
    const nextList = [...config.promos];
    nextList[idx] = firstStrip;
    nextList.splice(idx + 1, 0, secondStrip);
    onChange({ ...config, promos: nextList });
    setEditingTrimId(newId);
    showMsg(
      `Video dividido en ${formatSecShort(cutTime)}: se creó "${secondStrip.title}" lista para ajustar.`
    );
  };

  const deletePromo = async (item) => {
    const remainingPromos = config.promos.filter((p) => p.id !== item.id);
    // CRITICAL: Only delete underlying local file if NO other duplicated strip or media still references it!
    const mediaIdStillUsed =
      item.mediaId &&
      (remainingPromos.some((p) => p.mediaId === item.mediaId) ||
        (config.channels || []).some((c) => c.mediaId === item.mediaId) ||
        (config.galleryItems || []).some((g) => g.mediaId === item.mediaId) ||
        (config.sideOverlayItems || []).some((s) => s.mediaId === item.mediaId));

    const nativePathStillUsed =
      item.localNativePath &&
      (remainingPromos.some((p) => p.localNativePath === item.localNativePath) ||
        (config.galleryItems || []).some((g) => g.localNativePath === item.localNativePath) ||
        (config.sideOverlayItems || []).some((s) => s.localNativePath === item.localNativePath));

    if (item.mediaId && !mediaIdStillUsed) {
      await deleteMediaFile(item.mediaId).catch(() => {});
    }
    if (item.localNativePath && !nativePathStillUsed) {
      deleteNativeMediaIfAny(item.localNativePath);
    }
    if (editingTrimId === item.id) {
      setEditingTrimId('');
    }
    onChange({
      ...config,
      promos: remainingPromos,
    });
    refreshStorage();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-white">Zona Promocional Comercial</h3>
          <p className="text-xs text-slate-400">
            Sube videos MP4/WebM, flyers o crea tarjetas con QR que rotan a tu antojo junto a la TV.
          </p>
        </div>

        {storageInfo && (
          <div className="inline-flex items-center gap-2 rounded-xl bg-white/[0.05] border border-white/10 px-3 py-1.5 text-[11px] text-slate-300">
            <HardDrive className="h-3.5 w-3.5 text-cyan-300" />
            <span>
              Local: <strong>{formatBytes(storageInfo.usedByMedia)}</strong> ({storageInfo.fileCount} archivos)
            </span>
          </div>
        )}
      </div>

      {feedback && (
        <div className="rounded-xl bg-cyan-500/15 border border-cyan-400/40 px-4 py-2.5 text-xs font-medium text-cyan-100">
          {feedback}
        </div>
      )}

      {downloadProgressMsg && (
        <div className="flex items-center gap-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 px-4 py-2.5 text-xs font-semibold text-amber-100">
          <Download className="h-4 w-4 shrink-0 text-amber-300" />
          <span>{downloadProgressMsg}</span>
        </div>
      )}

      {remoteUnstoredPromos.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-400/35 bg-cyan-500/10 p-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <CloudDownload className="h-5 w-5 shrink-0 text-cyan-300" />
            <div className="min-w-0">
              <p className="text-xs font-bold text-white">
                {remoteUnstoredPromos.length} promocional(es) cargando desde URL remota
              </p>
              <p className="text-[11px] text-slate-300/85">
                Descárgalos una sola vez al almacenamiento del sistema para que no consuman Wi-Fi ni interrumpan YouTube o TV en vivo.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={handleSaveAllRemotePromosLocal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300 disabled:opacity-50 transition"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{busy ? 'Descargando...' : 'Guardar todos en el sistema'}</span>
          </button>
        </div>
      )}

      {/* Promo Video Quality & FPS Selector right inside Promos Editor */}
      <div className="rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.05] p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Gauge className="h-4 w-4 text-emerald-300" />
            <div>
              <p className="text-xs font-bold text-white">
                Calidad y Fotogramas (FPS) de los Videos Promocionales
              </p>
              <p className="text-[11px] text-slate-300/80">
                Conserva tus anuncios en HD o bájalos a 24/15 FPS (o Cuadros HD) si la TV en vivo se corta en tu Mi Box 3.
              </p>
            </div>
          </div>
          {((config.promoVideoMode || 'hd') === '480p24' || (config.promoVideoMode || 'hd') === '360p15') && (
            <button
              type="button"
              disabled={busy}
              onClick={() => handleBatchOptimizePromos(config.promoVideoMode)}
              className="rounded-xl bg-emerald-400 px-3 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-emerald-300 disabled:opacity-50 transition"
            >
              {optimizingMsg || 'Comprimir promos ahora'}
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {PROMO_QUALITY_OPTIONS.map((opt) => {
            const active = (config.promoVideoMode || 'hd') === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange({ ...config, promoVideoMode: opt.id })}
                className={`rounded-xl border px-2.5 py-2 text-left transition ${
                  active
                    ? 'border-emerald-400 bg-emerald-400/20 text-white'
                    : 'border-white/10 bg-black/30 text-slate-300 hover:bg-white/[0.08]'
                }`}
              >
                <p className="text-xs font-bold text-white">{opt.label}</p>
                <p className="mt-0.5 text-[10px] text-slate-300/75 leading-snug">{opt.desc}</p>
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
          <div>
            <p className="text-[11px] font-bold text-white">
              Alternancia segura anti-RAM (repeticiones antes de cambiar de video)
            </p>
            <p className="text-[10px] text-slate-400">
              Reutiliza el mismo decodificador y vacía la RAM limpiamente entre videos para eliminar parpadeos y saturación.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {[
              { n: 1, label: '1×' },
              { n: 2, label: '2× (Rec.)' },
              { n: 3, label: '3×' },
              { n: 5, label: '5×' },
            ].map((opt) => {
              const active = (config.promoLoopRepeats ?? 2) === opt.n;
              return (
                <button
                  key={opt.n}
                  type="button"
                  onClick={() => onChange({ ...config, promoLoopRepeats: opt.n })}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    active
                      ? 'bg-emerald-400 text-slate-950'
                      : 'bg-white/8 text-slate-200 hover:bg-white/15'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mode Selector Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'upload', label: 'Subir Video / Imagen (Local)', icon: Upload },
          { id: 'url', label: 'Agregar por Enlace / Drive', icon: Link2 },
          { id: 'card', label: 'Crear Tarjeta con QR', icon: Sparkles },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-cyan-400 text-slate-950'
                  : 'bg-white/[0.06] text-slate-200 hover:bg-white/12'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Add Panel: Local Upload + USB Specific Folder */}
      {mode === 'upload' && (
        <div className="space-y-3">
          <label
            tabIndex={0}
            role="button"
            className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-cyan-400/40 bg-cyan-400/[0.05] p-6 text-center hover:bg-cyan-400/[0.09] transition"
          >
            <Upload className="h-8 w-8 text-cyan-300 mb-2" />
            <p className="text-sm font-bold text-white">
              {busy
                ? 'Guardando archivos en el dispositivo...'
                : 'Seleccionar videos MP4/WebM o imágenes SIN FONDO (PNG · WebP · SVG · JPG)'}
            </p>
            <p className="mt-1 text-xs text-slate-300/80 max-w-md">
              Los archivos se guardan directamente en la memoria local conservando transparencia intacta y sin depender de una PC.
            </p>
            <span className="mt-3 rounded-full bg-cyan-400 px-4 py-1.5 text-xs font-bold text-slate-950">
              Elegir archivos
            </span>
            <input
              type="file"
              accept={`video/mp4,video/webm,video/quicktime,${TRANSPARENT_IMAGE_ACCEPT}`}
              multiple
              onChange={handleUploadLocalFiles}
              className="hidden"
            />
          </label>

          <UsbFolderImporter
            defaultFolder={USB_FOLDER_PRESETS.promos}
            filter="all"
            storageKind="promo"
            accentColor="cyan"
            onImportedItems={(imported) => {
              const created = imported.map((it) => ({
                id: `promo_usb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                kind: it.isVideo ? 'video' : 'image',
                title: it.title || (it.isVideo ? 'Video Promo USB' : 'Anuncio USB'),
                badge: it.isVideo ? 'VIDEO PROMO' : 'ANUNCIO',
                mediaId: it.mediaId || '',
                localNativePath: it.localNativePath || '',
                localSizeBytes: it.localSizeBytes || 0,
                url: '',
                fit: 'cover',
                durationSec: 10,
                enabled: true,
              }));
              onChange({ ...config, promos: [...created, ...config.promos] });
              refreshStorage();
              showMsg(
                `Se importaron ${created.length} promocional(es) desde USB al almacenamiento permanente del sistema.`
              );
            }}
          />
        </div>
      )}

      {/* Add Panel: URL / Google Drive */}
      {mode === 'url' && (
        <form
          onSubmit={handleAddUrlPromo}
          className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <select
              value={urlKind}
              onChange={(e) => setUrlKind(e.target.value)}
              className="rounded-xl bg-slate-900 border border-white/12 px-3 py-2.5 text-xs text-white"
            >
              <option value="video">Video MP4 / WebM</option>
              <option value="image">Imagen / Flyer</option>
            </select>
            <input
              type="text"
              value={urlTitle}
              onChange={(e) => setUrlTitle(e.target.value)}
              placeholder="Título interno (ej. Promo Tacos 2x1)"
              className="rounded-xl bg-black/40 border border-white/12 px-3 py-2.5 text-xs text-white placeholder-slate-500"
            />
            <input
              type="number"
              min={4}
              max={120}
              value={urlDuration}
              onChange={(e) => setUrlDuration(e.target.value)}
              placeholder="Segundos (imágenes)"
              className="rounded-xl bg-black/40 border border-white/12 px-3 py-2.5 text-xs text-white"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Enlace directo HTTPS (.mp4 / .jpg) o enlace compartido de Google Drive / GitHub"
              className="flex-1 rounded-xl bg-black/40 border border-white/12 px-3.5 py-2.5 text-xs text-white placeholder-slate-500"
            />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-300 disabled:opacity-50"
            >
              {urlSaveLocal ? <Download className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              <span>
                {busy
                  ? 'Descargando...'
                  : urlSaveLocal
                    ? 'Descargar y Guardar'
                    : 'Agregar URL'}
              </span>
            </button>
          </div>
          <label className="flex items-start gap-2.5 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={urlSaveLocal}
              onChange={(e) => setUrlSaveLocal(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-emerald-400"
            />
            <div>
              <p className="text-xs font-bold text-emerald-200">
                Descargar y guardar permanentemente en el sistema (Recomendado)
              </p>
              <p className="text-[11px] text-slate-400">
                Descarga el video/imagen una sola vez al almacenamiento interno para que reproduzca sin internet y nunca interrumpa tu stream de YouTube o TV.
              </p>
            </div>
          </label>
        </form>
      )}

      {/* Add Panel: Built-in Commercial QR Card Builder */}
      {mode === 'card' && (
        <form
          onSubmit={handleAddCardPromo}
          className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={cardHighlight}
              onChange={(e) => setCardHighlight(e.target.value)}
              placeholder="Dato grande (ej. 2 × 1, $99, -20%)"
              className="rounded-xl bg-black/40 border border-white/12 px-3 py-2.5 text-xs text-white placeholder-slate-500"
            />
            <input
              type="text"
              value={cardTitle}
              onChange={(e) => setCardTitle(e.target.value)}
              placeholder="Título (ej. COMBO FAMILIAR)"
              className="rounded-xl bg-black/40 border border-white/12 px-3 py-2.5 text-xs text-white placeholder-slate-500"
            />
            <input
              type="text"
              value={cardBadge}
              onChange={(e) => setCardBadge(e.target.value)}
              placeholder="Etiqueta (ej. SOLO HOY)"
              className="rounded-xl bg-black/40 border border-white/12 px-3 py-2.5 text-xs text-white placeholder-slate-500"
            />
          </div>

          <input
            type="text"
            value={cardSubtitle}
            onChange={(e) => setCardSubtitle(e.target.value)}
            placeholder="Descripción breve (ej. Incluye 2 bebidas grandes. Pide en barra o escanea el QR)"
            className="w-full rounded-xl bg-black/40 border border-white/12 px-3 py-2.5 text-xs text-white placeholder-slate-500"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <select
              value={cardQrMode}
              onChange={(e) => setCardQrMode(e.target.value)}
              className="rounded-xl bg-slate-900 border border-white/12 px-3 py-2.5 text-xs text-white"
            >
              <option value="custom">QR con enlace (Menú / WhatsApp / IG)</option>
              <option value="wifi">QR conexión automática Wi-Fi</option>
              <option value="none">Sin código QR</option>
            </select>
            {cardQrMode === 'custom' && (
              <input
                type="text"
                value={cardQrText}
                onChange={(e) => setCardQrText(e.target.value)}
                placeholder="URL del QR (https://...)"
                className="rounded-xl bg-black/40 border border-white/12 px-3 py-2.5 text-xs text-white placeholder-slate-500"
              />
            )}
            <input
              type="text"
              value={cardQrLabel}
              onChange={(e) => setCardQrLabel(e.target.value)}
              placeholder="Texto debajo del QR"
              className="rounded-xl bg-black/40 border border-white/12 px-3 py-2.5 text-xs text-white placeholder-slate-500"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Estilo:</span>
              {CARD_GRADIENTS.map((g) => (
                <button
                  key={g.name}
                  type="button"
                  title={g.name}
                  onClick={() => setCardGradient(g.css)}
                  className={`h-7 w-7 rounded-full border-2 transition ${
                    cardGradient === g.css ? 'border-cyan-300 scale-110' : 'border-white/20'
                  }`}
                  style={{ background: g.css }}
                />
              ))}
              <input
                type="number"
                min={5}
                max={90}
                value={cardDuration}
                onChange={(e) => setCardDuration(e.target.value)}
                title="Duración en segundos"
                className="ml-2 w-16 rounded-lg bg-black/40 border border-white/12 px-2 py-1 text-xs text-white text-center"
              />
              <span className="text-[11px] text-slate-400">seg</span>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300"
            >
              <Plus className="h-4 w-4" />
              <span>Crear Tarjeta</span>
            </button>
          </div>
        </form>
      )}

      {/* Scheduled Fullscreen Promo Takeover */}
      <div className="rounded-2xl border border-amber-400/25 bg-amber-400/[0.06] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Megaphone className="h-5 w-5 text-amber-300 shrink-0" />
          <div>
            <p className="text-xs font-bold text-white">
              Interrupción Promocional Programada (Pantalla Completa)
            </p>
            <p className="text-[11px] text-slate-300/80">
              Pasa tu zona promocional a pantalla completa automáticamente cada cierto tiempo. Mientras corre, el carrusel del cintillo se muestra únicamente abajo y siempre en silencio.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-2 text-xs text-white cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(config.takeoverEnabled)}
              onChange={(e) => onChange({ ...config, takeoverEnabled: e.target.checked })}
              className="h-4 w-4 accent-cyan-400"
            />
            <span>Activar</span>
          </label>
          <span className="text-[11px] text-slate-400">Cada</span>
          <input
            type="number"
            min={1}
            max={120}
            value={config.takeoverIntervalMin}
            onChange={(e) =>
              onChange({ ...config, takeoverIntervalMin: Math.max(1, Number(e.target.value) || 10) })
            }
            className="w-14 rounded-lg bg-black/40 border border-white/15 px-2 py-1 text-xs text-white text-center"
          />
          <span className="text-[11px] text-slate-400">min por</span>
          <input
            type="number"
            min={5}
            max={180}
            value={config.takeoverDurationSec}
            onChange={(e) =>
              onChange({ ...config, takeoverDurationSec: Math.max(5, Number(e.target.value) || 25) })
            }
            className="w-14 rounded-lg bg-black/40 border border-white/15 px-2 py-1 text-xs text-white text-center"
          />
          <span className="text-[11px] text-slate-400">seg</span>
          <button
            type="button"
            onClick={onTriggerTakeover}
            className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
          >
            Probar ahora
          </button>
        </div>
      </div>

      {/* Promo Playlist */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Lista de reproducción promocional ({config.promos.length})
          </p>
          <span className="text-[11px] text-cyan-300/85">
            Usa <strong>Recortar / Tiempo</strong> en cualquier video para cortar segmentos y crear varias tiras
          </span>
        </div>
        <div className="space-y-2.5">
          {config.promos.map((item, idx) => {
            const hasTrim =
              item.kind === 'video' &&
              (Number(item.trimStartSec) > 0 || Number(item.trimEndSec) > 0);
            const hasCustomDur =
              item.kind === 'video' && Boolean(item.customDurationEnabled) && Number(item.durationSec) >= 2;
            const isEditingTrim = editingTrimId === item.id;

            return (
              <div
                key={item.id}
                className={`rounded-xl border px-3.5 py-2.5 transition ${
                  isEditingTrim
                    ? 'border-cyan-400/60 bg-cyan-500/[0.06]'
                    : item.enabled === false
                      ? 'border-white/5 bg-white/[0.02] opacity-55'
                      : 'border-white/10 bg-white/[0.04]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black/40 border border-white/10">
                      {item.kind === 'video' ? (
                        <Film className="h-4 w-4 text-violet-300" />
                      ) : item.kind === 'image' ? (
                        <ImageIcon className="h-4 w-4 text-emerald-300" />
                      ) : (
                        <Sparkles className="h-4 w-4 text-cyan-300" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {item.title || 'Promoción'}
                        </p>
                        {(item.kind === 'video' || item.kind === 'image') &&
                          (isPromoSavedLocally(item) ? (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                              <CheckCircle2 className="h-2.5 w-2.5" />
                              <span>
                                En sistema{item.localSizeBytes ? ` · ${formatBytes(item.localSizeBytes)}` : ''}
                              </span>
                            </span>
                          ) : (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/15 border border-amber-400/35 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                              <span>URL remota</span>
                            </span>
                          ))}
                        {hasTrim && (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-violet-500/20 border border-violet-400/40 px-2 py-0.5 text-[10px] font-mono font-bold text-violet-200">
                            <Scissors className="h-2.5 w-2.5" />
                            <span>
                              {formatSecShort(item.trimStartSec || 0)} –{' '}
                              {Number(item.trimEndSec) > 0
                                ? formatSecShort(item.trimEndSec)
                                : 'Fin'}
                            </span>
                          </span>
                        )}
                        {hasCustomDur && (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 text-[10px] font-mono font-bold text-amber-200">
                            <Clock className="h-2.5 w-2.5" />
                            <span>{item.durationSec}s</span>
                          </span>
                        )}
                      </div>
                      <p className="truncate text-[11px] text-slate-400">
                        {item.kind === 'video'
                          ? `Video ${isPromoSavedLocally(item) ? 'guardado local' : 'remoto'} · Ajuste: ${item.fit === 'contain' ? 'Completo' : 'Llenar'}`
                          : item.kind === 'image'
                            ? `Imagen ${isPromoSavedLocally(item) ? 'guardada local' : 'remota'} · ${item.durationSec || 10}s`
                            : `Tarjeta QR (${item.highlight || 'Promo'}) · ${item.durationSec || 10}s`}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1 shrink-0">
                    {(item.kind === 'video' || item.kind === 'image') &&
                      item.url &&
                      !isPromoSavedLocally(item) && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleSaveSinglePromoLocal(item)}
                          title="Descargar y guardar permanentemente en el sistema"
                          className="inline-flex items-center gap-1 rounded-lg bg-cyan-400/20 border border-cyan-400/40 px-2.5 py-1.5 text-[10px] font-bold text-cyan-200 hover:bg-cyan-400/30 disabled:opacity-50"
                        >
                          <Download className="h-3 w-3" />
                          <span>{downloadingPromoId === item.id ? 'Bajando...' : 'Guardar'}</span>
                        </button>
                      )}

                    {item.kind === 'video' ? (
                      <button
                        type="button"
                        onClick={() => setEditingTrimId(isEditingTrim ? '' : item.id)}
                        title="Recortar video, cambiar su duración o crear varias tiras promocionales"
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[10px] font-bold transition ${
                          isEditingTrim
                            ? 'border-cyan-300 bg-cyan-400 text-slate-950'
                            : 'border-violet-400/40 bg-violet-500/20 text-violet-100 hover:bg-violet-500/30'
                        }`}
                      >
                        <Scissors className="h-3 w-3" />
                        <span>{isEditingTrim ? 'Cerrar corte' : 'Recortar / Tiempo'}</span>
                      </button>
                    ) : (
                      <div
                        className="inline-flex items-center gap-1 rounded-lg bg-black/40 border border-white/10 px-1.5 py-1"
                        title="Duración en segundos"
                      >
                        <Clock className="h-3 w-3 text-slate-400" />
                        <input
                          type="number"
                          min={3}
                          max={180}
                          value={Number(item.durationSec) || 10}
                          onChange={(e) =>
                            updatePromoFields(item.id, {
                              durationSec: Math.max(3, Math.min(180, Number(e.target.value) || 10)),
                            })
                          }
                          className="w-10 bg-transparent text-center font-mono text-[10px] font-bold text-white outline-none"
                        />
                        <span className="text-[9px] text-slate-400">s</span>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => duplicatePromoStrip(item)}
                      title="Duplicar para crear otra tira promocional"
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-white/8 px-2 text-[10px] font-semibold text-cyan-200 hover:bg-white/15 transition"
                    >
                      <Copy className="h-3 w-3" />
                      <span className="hidden sm:inline">Duplicar</span>
                    </button>

                    {(item.kind === 'video' || item.kind === 'image') && (
                      <button
                        type="button"
                        onClick={() => toggleFit(item.id)}
                        title="Alternar ajuste Llenar / Completo"
                        className="rounded-lg bg-white/8 px-2 py-1.5 text-[10px] font-semibold text-slate-200 hover:bg-white/15"
                      >
                        {item.fit === 'contain' ? 'Completo' : 'Llenar'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleEnabled(item.id)}
                      title={item.enabled === false ? 'Activar' : 'Ocultar'}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/8 text-slate-200 hover:bg-white/15"
                    >
                      {item.enabled === false ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5 text-cyan-300" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => movePromo(idx, -1)}
                      disabled={idx === 0}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/8 text-slate-300 hover:bg-white/15 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => movePromo(idx, 1)}
                      disabled={idx === config.promos.length - 1}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/8 text-slate-300 hover:bg-white/15 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePromo(item)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-500/30"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Inline Integrated Video Trim & Strip Splitter Studio */}
                {isEditingTrim && item.kind === 'video' && (
                  <VideoTrimStripEditor
                    item={item}
                    onUpdateItem={updatePromoFields}
                    onDuplicateStrip={duplicatePromoStrip}
                    onDuplicateNextSegment={duplicateNextVideoSegment}
                    onSplitAtTime={splitVideoAtPlayhead}
                    onClose={() => setEditingTrimId('')}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
