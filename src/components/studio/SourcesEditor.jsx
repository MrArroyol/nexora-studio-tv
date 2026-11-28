import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  FileUp,
  Film,
  Globe,
  ListPlus,
  Play,
  Plus,
  Radio,
  Search,
  Sparkles,
  Trash2,
  Tv,
  Upload,
  Youtube,
} from 'lucide-react';
import {
  ANDROID_TV_APPS,
  SOURCE_TYPE_META,
  VERIFIED_MX_CHANNELS,
} from '../../data/defaults';
import { detectSourceType, parseM3UPlaylist } from '../../lib/urlParsers';
import { deleteMediaFile, saveMediaFile } from '../../lib/mediaDb';
import { launchExternalApp } from '../../lib/launchExternalApp';

function SourceTypeIcon({ type }) {
  if (type === 'youtube') return <Youtube className="h-4 w-4 text-rose-400" />;
  if (type === 'video') return <Film className="h-4 w-4 text-violet-400" />;
  if (type === 'iframe') return <Globe className="h-4 w-4 text-emerald-400" />;
  if (type === 'audio') return <Radio className="h-4 w-4 text-amber-400" />;
  return <Tv className="h-4 w-4 text-cyan-400" />;
}

function ChannelAvatar({ logo, name, type }) {
  const [broken, setBroken] = useState(false);
  if (logo && !broken) {
    return (
      <img
        src={logo}
        alt={name}
        onError={() => setBroken(true)}
        className="h-7 w-7 object-contain bg-transparent"
      />
    );
  }
  return <SourceTypeIcon type={type} />;
}

export default function SourcesEditor({ config, onChange, onPlayChannel }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('TV Abierta México');
  const [type, setType] = useState('hls');
  const [url, setUrl] = useState('');
  const [m3uOpen, setM3uOpen] = useState(false);
  const [m3uUrl, setM3uUrl] = useState('');
  const [m3uText, setM3uText] = useState('');
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [catalogItems, setCatalogItems] = useState([]);
  const [catalogQuery, setCatalogQuery] = useState('');
  const [catalogHttpsOnly, setCatalogHttpsOnly] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);

  const showMsg = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 5000);
  };

  const handleUrlInput = (val) => {
    setUrl(val);
    if (val.trim().length > 6) {
      setType(detectSourceType(val));
    }
  };

  const handleAddSource = (e) => {
    e.preventDefault();
    if (!url.trim()) {
      showMsg('Ingresa un enlace URL o sube un archivo de video.');
      return;
    }
    const cleanName =
      name.trim() ||
      (type === 'youtube'
        ? 'YouTube / Playlist'
        : type === 'hls'
          ? 'Canal TV en Vivo'
          : type === 'audio'
            ? 'Radio en Vivo'
            : 'Nueva Fuente');

    const newChannel = {
      id: `ch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      category: category.trim() || SOURCE_TYPE_META[type]?.short || 'General',
      type,
      url: url.trim(),
      accent: SOURCE_TYPE_META[type]?.color || '#22d3ee',
      logo: '',
    };

    onChange({
      ...config,
      channels: [newChannel, ...config.channels],
      activeChannelId: newChannel.id,
    });
    setName('');
    setUrl('');
    showMsg(`Fuente "${cleanName}" agregada y reproducida.`);
  };

  const handleUploadLocalVideo = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const saved = await saveMediaFile(file, 'channel');
      const cleanName = file.name.replace(/\.[^.]+$/, '');
      const newChannel = {
        id: `ch_local_${Date.now()}`,
        name: cleanName,
        category: 'Video Local (Dispositivo)',
        type: file.type.startsWith('audio/') ? 'audio' : 'video',
        mediaId: saved.id,
        url: '',
        accent: '#a78bfa',
        logo: '',
      };
      onChange({
        ...config,
        channels: [newChannel, ...config.channels],
        activeChannelId: newChannel.id,
      });
      showMsg(`Video local "${cleanName}" guardado en la memoria del dispositivo.`);
    } catch {
      showMsg('Error al guardar el archivo en memoria local.');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleLoadVerifiedMexicoPack = () => {
    const existingUrls = new Set(config.channels.map((c) => c.url));
    const missing = VERIFIED_MX_CHANNELS.filter((c) => !existingUrls.has(c.url));
    if (missing.length === 0) {
      showMsg('Ya tienes todos los canales verificados de México en tu lista.');
      return;
    }
    onChange({
      ...config,
      channels: [...missing, ...config.channels],
      activeChannelId: missing[0].id,
    });
    showMsg(`Se agregaron ${missing.length} canales verificados de México (Azteca 7, Canal 5, Estrellas, Imagen, Once, ADN 40, Foro TV y más).`);
  };

  const handleOpenMexicoCatalog = async () => {
    if (catalogOpen) {
      setCatalogOpen(false);
      return;
    }
    setCatalogOpen(true);
    if (catalogItems.length > 0) return;

    setBusy(true);
    try {
      const res = await fetch('https://iptv-org.github.io/iptv/countries/mx.m3u');
      if (!res.ok) throw new Error('HTTP error');
      const text = await res.text();
      const parsed = parseM3UPlaylist(text, 250);
      setCatalogItems(parsed);
    } catch {
      showMsg('No se pudo cargar el catálogo en línea de México. Verifica tu conexión a internet.');
    } finally {
      setBusy(false);
    }
  };

  const filteredCatalog = useMemo(() => {
    const q = catalogQuery.trim().toLowerCase();
    return catalogItems.filter((item) => {
      if (catalogHttpsOnly && !item.url.startsWith('https://')) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [catalogItems, catalogQuery, catalogHttpsOnly]);

  const addCatalogChannel = (item) => {
    const entry = {
      ...item,
      id: `mx_cat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      requiresCleartext: item.url.startsWith('http://'),
    };
    onChange({
      ...config,
      channels: [entry, ...config.channels],
      activeChannelId: entry.id,
    });
    showMsg(`Agregado "${item.name}" a tu lista.`);
  };

  const handleImportM3U = async () => {
    let raw = m3uText.trim();
    if (!raw && m3uUrl.trim()) {
      setBusy(true);
      try {
        const res = await fetch(m3uUrl.trim());
        if (!res.ok) throw new Error('HTTP error');
        raw = await res.text();
      } catch {
        setBusy(false);
        showMsg('No se pudo descargar la lista por URL (bloqueo CORS o enlace caído). Prueba pegando el texto o subiendo el archivo .m3u.');
        return;
      } finally {
        setBusy(false);
      }
    }

    if (!raw) {
      showMsg('Pega una URL, pega el contenido M3U o carga un archivo .m3u.');
      return;
    }

    const parsed = parseM3UPlaylist(raw, 150);
    if (parsed.length === 0) {
      showMsg('No se encontraron canales válidos en la lista M3U.');
      return;
    }

    onChange({
      ...config,
      channels: [...parsed, ...config.channels],
      activeChannelId: parsed[0].id,
    });
    setM3uText('');
    setM3uUrl('');
    setM3uOpen(false);
    showMsg(`Se importaron ${parsed.length} canales desde tu lista M3U.`);
  };

  const handleM3UFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseM3UPlaylist(text, 150);
    if (parsed.length === 0) {
      showMsg('El archivo .m3u no contiene canales válidos.');
    } else {
      onChange({
        ...config,
        channels: [...parsed, ...config.channels],
        activeChannelId: parsed[0].id,
      });
      setM3uOpen(false);
      showMsg(`Importados ${parsed.length} canales de "${file.name}".`);
    }
    e.target.value = '';
  };

  const moveChannel = (idx, delta) => {
    const target = idx + delta;
    if (target < 0 || target >= config.channels.length) return;
    const copy = [...config.channels];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    onChange({ ...config, channels: copy });
  };

  const removeChannel = async (ch) => {
    if (ch.mediaId) {
      await deleteMediaFile(ch.mediaId).catch(() => {});
    }
    const nextList = config.channels.filter((c) => c.id !== ch.id);
    onChange({
      ...config,
      channels: nextList,
      activeChannelId:
        config.activeChannelId === ch.id ? nextList[0]?.id || '' : config.activeChannelId,
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-white">Fuentes de Entretenimiento y TV México</h3>
          <p className="text-xs text-slate-400">
            TV abierta México (Azteca 7, Canal 5, Estrellas, Imagen, Once, ADN 40), YouTube Live 24/7, Playlists y videos MP4.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleOpenMexicoCatalog}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30 transition"
          >
            <Search className="h-3.5 w-3.5" />
            <span>{catalogOpen ? 'Cerrar catálogo MX' : 'Explorar TV México (170+)'}</span>
          </button>

          <button
            type="button"
            onClick={handleLoadVerifiedMexicoPack}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/20 border border-amber-400/35 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/30 transition"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Pack México</span>
          </button>

          <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl bg-violet-500/20 border border-violet-400/35 px-3 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-500/30 transition">
            <Upload className="h-3.5 w-3.5" />
            <span>{busy ? 'Guardando...' : 'MP4 Local'}</span>
            <input
              type="file"
              accept="video/*,audio/*"
              onChange={handleUploadLocalVideo}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={() => setM3uOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400/35 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/30 transition"
          >
            <ListPlus className="h-3.5 w-3.5" />
            <span>Lista M3U</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl bg-cyan-500/15 border border-cyan-400/40 px-4 py-2.5 text-xs font-medium text-cyan-100">
          {feedback}
        </div>
      )}

      {/* Live Mexico IPTV-org Explorer */}
      {catalogOpen && (
        <div className="rounded-2xl border border-emerald-400/35 bg-slate-900/95 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              Catálogo Público de TV Abierta México ({catalogItems.length} canales en vivo)
            </p>
            <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={catalogHttpsOnly}
                onChange={(e) => setCatalogHttpsOnly(e.target.checked)}
                className="h-3.5 w-3.5 accent-emerald-400"
              />
              <span>Solo HTTPS (navegador web)</span>
            </label>
          </div>
          <input
            type="text"
            value={catalogQuery}
            onChange={(e) => setCatalogQuery(e.target.value)}
            placeholder="Buscar canal (ej. Azteca 7, Canal 5, Estrellas, Deportes, Música, Monterrey...)"
            className="w-full rounded-xl bg-black/50 border border-white/12 px-3.5 py-2 text-xs text-white placeholder-slate-500"
          />
          <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
            {busy && catalogItems.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">Cargando catálogo de México...</p>
            ) : (
              filteredCatalog.slice(0, 60).map((item, idx) => (
                <div
                  key={`${item.url}_${idx}`}
                  className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.04] border border-white/8 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-white">{item.name}</p>
                    <p className="truncate text-[10px] text-slate-400">
                      {item.category} · {item.url.startsWith('https://') ? 'HTTPS (Web + APK)' : 'HTTP (APK Android TV)'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addCatalogChannel(item)}
                    className="shrink-0 rounded-lg bg-emerald-400 px-3 py-1 text-[11px] font-bold text-slate-950 hover:bg-emerald-300"
                  >
                    + Agregar
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* M3U Importer Box */}
      {m3uOpen && (
        <div className="rounded-2xl border border-cyan-400/30 bg-slate-900/90 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">
              Importar Lista M3U / TV Abierta
            </p>
            <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 transition">
              <FileUp className="h-3.5 w-3.5" />
              <span>Cargar archivo .m3u</span>
              <input type="file" accept=".m3u,.m3u8,.txt" onChange={handleM3UFile} className="hidden" />
            </label>
          </div>
          <input
            type="url"
            value={m3uUrl}
            onChange={(e) => setM3uUrl(e.target.value)}
            placeholder="URL directa de lista .m3u (ej. https://iptv-org.github.io/iptv/countries/mx.m3u)"
            className="w-full rounded-xl bg-black/40 border border-white/12 px-3.5 py-2.5 text-xs text-white placeholder-slate-500"
          />
          <textarea
            rows={4}
            value={m3uText}
            onChange={(e) => setM3uText(e.target.value)}
            placeholder={'O pega aquí el contenido #EXTM3U...\n#EXTINF:-1 group-title="TV Abierta",Canal Ejemplo\nhttps://servidor/stream.m3u8'}
            className="w-full rounded-xl bg-black/40 border border-white/12 px-3.5 py-2.5 text-xs font-mono text-white placeholder-slate-500"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setM3uOpen(false)}
              className="rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/20"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleImportM3U}
              className="rounded-xl bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300 disabled:opacity-50"
            >
              {busy ? 'Importando...' : 'Importar canales'}
            </button>
          </div>
        </div>
      )}

      {/* Quick Add Single Source Form */}
      <form
        onSubmit={handleAddSource}
        className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3"
      >
        <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
          Conectar nueva fuente (YouTube video/playlist/canal UC..., .m3u8, MP4, Google Drive, Twitch o Web)
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nombre (ej. Azteca 7, Mi Playlist YouTube)"
            className="rounded-xl bg-black/40 border border-white/12 px-3.5 py-2.5 text-xs text-white placeholder-slate-500"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="rounded-xl bg-slate-900 border border-white/12 px-3.5 py-2.5 text-xs text-white"
          >
            {Object.entries(SOURCE_TYPE_META).map(([key, meta]) => (
              <option key={key} value={key}>
                {meta.label}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Categoría (TV Abierta, Música, Deportes)"
            className="rounded-xl bg-black/40 border border-white/12 px-3.5 py-2.5 text-xs text-white placeholder-slate-500"
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={url}
            onChange={(e) => handleUrlInput(e.target.value)}
            placeholder="Pega link de YouTube Playlist (youtube.com/playlist?list=...), .m3u8, MP4 o canal UC..."
            className="flex-1 rounded-xl bg-black/40 border border-white/12 px-3.5 py-2.5 text-xs text-white placeholder-slate-500"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-300 transition shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Agregar y Ver</span>
          </button>
        </div>
      </form>

      {/* Channel List */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Canales y fuentes guardadas ({config.channels.length})
        </p>
        <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
          {config.channels.map((ch, idx) => {
            const active = ch.id === config.activeChannelId;
            return (
              <div
                key={ch.id}
                className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition ${
                  active
                    ? 'border-cyan-400/60 bg-cyan-400/12'
                    : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black/40 border border-white/10 overflow-hidden">
                    <ChannelAvatar logo={ch.logo} name={ch.name} type={ch.type} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold text-white">{ch.name}</p>
                      {active && (
                        <span className="rounded-full bg-cyan-400 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                          EN VIVO
                        </span>
                      )}
                      {ch.url?.startsWith('http://') && (
                        <span className="rounded-full bg-amber-400/20 border border-amber-400/35 px-2 py-0.5 text-[9px] font-bold text-amber-200">
                          APK / HTTP
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-slate-400">
                      {SOURCE_TYPE_META[ch.type]?.short} · {ch.category}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onPlayChannel(ch.id)}
                    title="Reproducir ahora"
                    className="flex h-8 items-center gap-1 rounded-lg bg-cyan-400/20 border border-cyan-400/35 px-2.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-400/30"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Ver</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => moveChannel(idx, -1)}
                    disabled={idx === 0}
                    title="Subir"
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/8 text-slate-300 hover:bg-white/15 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveChannel(idx, 1)}
                    disabled={idx === config.channels.length - 1}
                    title="Bajar"
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/8 text-slate-300 hover:bg-white/15 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeChannel(ch)}
                    title="Eliminar fuente"
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-500/30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Official Android TV Streaming Apps Launcher (Netflix, YouTube with Google account, ViX, TV Azteca) */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">
            Accesos Directos a Apps Oficiales en tu Mi Box 3 (Netflix · YouTube Google · TV Azteca · ViX)
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Por protección DRM de Netflix y seguridad de inicio de sesión de Google, estas apps se abren en su aplicación oficial de Android TV. Para ver tus propios videos de YouTube en pantalla dividida, pega arriba el enlace de tu <strong>Playlist de YouTube</strong> (pública o no listada).
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {ANDROID_TV_APPS.map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={() => launchExternalApp(app)}
              className="flex items-center justify-between gap-2 rounded-xl border border-white/15 px-3 py-2.5 text-left transition hover:scale-[1.01]"
              style={{ background: app.bg }}
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-white">{app.name}</p>
                <p className="truncate text-[10px] text-white/80">{app.subtitle}</p>
              </div>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-white/85" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
