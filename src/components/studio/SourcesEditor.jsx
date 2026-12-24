import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Database,
  ExternalLink,
  FileUp,
  Film,
  Globe,
  Link2,
  ListPlus,
  Play,
  Plus,
  Radio,
  Search,
  Snowflake,
  Sparkles,
  Trash2,
  Tv,
  Upload,
  X,
  Youtube,
} from 'lucide-react';
import {
  ANDROID_TV_APPS,
  CHRISTMAS_ALL_CHANNELS,
  PUBLIC_M3U_REPOS,
  SOURCE_TYPE_META,
  VERIFIED_MX_CHANNELS,
  mergeChristmasChannelsIntoList,
  upgradeChannelsToVerifiedPack,
} from '../../data/defaults';
import { detectSourceType, parseM3UPlaylist } from '../../lib/urlParsers';
import { fetchExternalPlaylistText } from '../../lib/streamResolver';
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

  // Multi-Repo LATAM & Custom/External M3U Explorer state
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [activeRepoId, setActiveRepoId] = useState(PUBLIC_M3U_REPOS[0].id);
  const [repoCache, setRepoCache] = useState({}); // { [repoId]: Channel[] }
  const [repoLoadingId, setRepoLoadingId] = useState('');
  const [catalogQuery, setCatalogQuery] = useState('');
  const [catalogGroup, setCatalogGroup] = useState('ALL');
  const [catalogHttpsOnly, setCatalogHttpsOnly] = useState(false);
  const [customRepoName, setCustomRepoName] = useState('');
  const [customRepoUrl, setCustomRepoUrl] = useState('');

  // Saved channels list filters
  const [savedGroupFilter, setSavedGroupFilter] = useState('ALL');
  const [savedSearch, setSavedSearch] = useState('');

  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);

  const showMsg = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 5500);
  };

  const allRepos = useMemo(() => {
    const customs = Array.isArray(config.customM3uRepos)
      ? config.customM3uRepos.map((r) => ({ ...r, isCustom: true }))
      : [];
    return [...customs, ...PUBLIC_M3U_REPOS];
  }, [config.customM3uRepos]);

  const activeRepo = useMemo(
    () => allRepos.find((r) => r.id === activeRepoId) || allRepos[0],
    [allRepos, activeRepoId]
  );

  const catalogItems = repoCache[activeRepo?.id] || [];

  const loadRepoByDef = async (repo, forceReload = false) => {
    if (!repo?.url) return;
    setActiveRepoId(repo.id);
    setCatalogGroup('ALL');
    setCatalogQuery('');
    if (!forceReload && repoCache[repo.id]?.length > 0) return;

    setRepoLoadingId(repo.id);
    try {
      const text = await fetchExternalPlaylistText(repo.url);
      const parsed = parseM3UPlaylist(text, 2500);
      if (parsed.length === 0) {
        showMsg(`El repositorio "${repo.name}" no devolvió canales #EXTM3U válidos.`);
      } else {
        setRepoCache((prev) => ({ ...prev, [repo.id]: parsed }));
      }
    } catch (err) {
      showMsg(
        err?.message ||
          `No se pudo cargar "${repo.name}". Verifica tu internet o abre la lista dentro del APK de Android TV.`
      );
    } finally {
      setRepoLoadingId('');
    }
  };

  const handleToggleExplorer = () => {
    if (catalogOpen) {
      setCatalogOpen(false);
      return;
    }
    setCatalogOpen(true);
    if (activeRepo && !repoCache[activeRepo.id]) {
      loadRepoByDef(activeRepo);
    }
  };

  const handleAddCustomRepo = async (e) => {
    e.preventDefault();
    const cleanUrl = customRepoUrl.trim();
    if (!/^https?:\/\//i.test(cleanUrl)) {
      showMsg('Pega una URL válida (.m3u / .m3u8) que empiece con https:// o http://.');
      return;
    }
    const cleanName =
      customRepoName.trim() ||
      (() => {
        try {
          const u = new URL(cleanUrl);
          return `Repo ${u.hostname.replace(/^www\./, '')}`;
        } catch {
          return 'Repositorio Externo';
        }
      })();

    const newRepo = {
      id: `custom_repo_${Date.now()}`,
      name: cleanName,
      badge: 'Externo · Personalizado',
      url: cleanUrl,
      accent: '#f472b6',
      isCustom: true,
    };

    onChange({
      ...config,
      customM3uRepos: [newRepo, ...(config.customM3uRepos || [])],
    });
    setCustomRepoName('');
    setCustomRepoUrl('');
    showMsg(`Repositorio externo "${cleanName}" guardado. Cargando canales...`);
    await loadRepoByDef(newRepo, true);
  };

  const handleDeleteCustomRepo = (repoId) => {
    const nextCustoms = (config.customM3uRepos || []).filter((r) => r.id !== repoId);
    onChange({ ...config, customM3uRepos: nextCustoms });
    if (activeRepoId === repoId) {
      setActiveRepoId(PUBLIC_M3U_REPOS[0].id);
    }
  };

  const catalogGroups = useMemo(() => {
    const counts = new Map();
    for (const item of catalogItems) {
      const g = (item.category || 'General').trim() || 'General';
      counts.set(g, (counts.get(g) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 18);
  }, [catalogItems]);

  const filteredCatalog = useMemo(() => {
    const q = catalogQuery.trim().toLowerCase();
    return catalogItems.filter((item) => {
      if (catalogHttpsOnly && !item.url.startsWith('https://')) return false;
      if (catalogGroup !== 'ALL' && (item.category || 'General') !== catalogGroup) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q)
      );
    });
  }, [catalogItems, catalogQuery, catalogGroup, catalogHttpsOnly]);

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

  const handleLoadVerifiedLatamPack = () => {
    const upgraded = upgradeChannelsToVerifiedPack(config.channels || [], config.activeChannelId);
    if (upgraded.removedBroken === 0 && upgraded.addedCount === 0) {
      showMsg(
        `Ya tienes los ${VERIFIED_MX_CHANNELS.length} canales verificados multi-fuente (Plex MX, Roku/ViX, Amagi, Wurl, Mediastream, Ottera, CloudFront, Canal 13 y TV Abierta).`
      );
      return;
    }
    onChange({
      ...config,
      channels: upgraded.channels,
      activeChannelId: upgraded.activeChannelId,
    });
    const parts = [];
    if (upgraded.removedBroken > 0) {
      parts.push(`se reemplazaron ${upgraded.removedBroken} enlaces bloqueados de Pluto`);
    }
    if (upgraded.addedCount > 0) {
      parts.push(`se agregaron ${upgraded.addedCount} canales nuevos verificados`);
    }
    showMsg(`¡Catálogo multi-fuente actualizado! ${parts.join(' y ')}.`);
  };

  const addCatalogChannel = (item, playNow = false) => {
    const existing = config.channels.find((c) => (c.url || '').trim() === item.url.trim());
    if (existing) {
      if (playNow) onPlayChannel(existing.id);
      else showMsg(`"${item.name}" ya está en tu lista.`);
      return;
    }
    const entry = {
      ...item,
      id: `repo_ch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      requiresCleartext: item.url.startsWith('http://'),
    };
    onChange({
      ...config,
      channels: [entry, ...config.channels],
      activeChannelId: playNow ? entry.id : config.activeChannelId,
    });
    if (playNow) {
      onPlayChannel(entry.id);
    } else {
      showMsg(`Agregado "${item.name}" a tu lista.`);
    }
  };

  const addFilteredCatalogBatch = () => {
    const existingUrls = new Set(config.channels.map((c) => (c.url || '').trim()));
    const toAdd = filteredCatalog
      .filter((item) => !existingUrls.has(item.url.trim()))
      .slice(0, 15)
      .map((item, idx) => ({
        ...item,
        id: `repo_batch_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
        requiresCleartext: item.url.startsWith('http://'),
      }));
    if (toAdd.length === 0) {
      showMsg('Todos los canales filtrados visibles ya están en tu lista.');
      return;
    }
    onChange({
      ...config,
      channels: [...toAdd, ...config.channels],
    });
    showMsg(`Se agregaron ${toAdd.length} canales de "${activeRepo?.name || 'Repositorio'}" a tu lista.`);
  };

  const handleImportM3U = async () => {
    let raw = m3uText.trim();
    if (!raw && m3uUrl.trim()) {
      setBusy(true);
      try {
        raw = await fetchExternalPlaylistText(m3uUrl.trim());
      } catch (err) {
        setBusy(false);
        showMsg(
          err?.message ||
            'No se pudo descargar la lista por URL. Prueba pegando el texto o subiendo el archivo .m3u.'
        );
        return;
      } finally {
        setBusy(false);
      }
    }

    if (!raw) {
      showMsg('Pega una URL, pega el contenido M3U o carga un archivo .m3u.');
      return;
    }

    const parsed = parseM3UPlaylist(raw, 250);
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
    const parsed = parseM3UPlaylist(text, 250);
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

  const savedCategoryList = useMemo(() => {
    const set = new Map();
    for (const ch of config.channels || []) {
      const baseCat = (ch.category || 'General').split('·')[0].trim() || 'General';
      set.set(baseCat, (set.get(baseCat) || 0) + 1);
    }
    return Array.from(set.entries());
  }, [config.channels]);

  const filteredSavedChannels = useMemo(() => {
    const q = savedSearch.trim().toLowerCase();
    return (config.channels || [])
      .map((ch, origIdx) => ({ ch, origIdx }))
      .filter(({ ch }) => {
        const baseCat = (ch.category || 'General').split('·')[0].trim() || 'General';
        if (savedGroupFilter !== 'ALL' && baseCat !== savedGroupFilter) return false;
        if (!q) return true;
        return (
          (ch.name || '').toLowerCase().includes(q) ||
          (ch.category || '').toLowerCase().includes(q)
        );
      });
  }, [config.channels, savedGroupFilter, savedSearch]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-white">
            Fuentes TV Español LATAM y Repositorios M3U
          </h3>
          <p className="text-xs text-slate-400">
            TV abierta México/LATAM, Cine, Series, Comedia, Documentales, Música, Deportes, Infantil y repositorios M3U abiertos o externos.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleToggleExplorer}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/45 px-3.5 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-500/30 transition"
          >
            <Database className="h-3.5 w-3.5" />
            <span>
              {catalogOpen ? 'Cerrar Repositorios' : 'Explorar Repos LATAM (6,000+)'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              const merged = mergeChristmasChannelsIntoList(config.channels);
              onChange({ ...config, channels: merged.channels });
              setSavedGroupFilter('Navidad con IA · Videos 4K');
              setSavedSearch('');
              showMsg(
                merged.addedCount > 0
                  ? `Pack Navidad listo: +${merged.addedCount} canales navideños (YouTube 24/7 + Videos IA 4K).`
                  : `Mostrando los ${CHRISTMAS_ALL_CHANNELS.length} canales navideños (YouTube 24/7 + Videos IA 4K).`
              );
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/20 border border-rose-400/45 px-3 py-2 text-xs font-bold text-rose-100 hover:bg-rose-500/30 transition"
          >
            <Snowflake className="h-3.5 w-3.5 text-amber-300" />
            <span>Pack Navidad ({CHRISTMAS_ALL_CHANNELS.length} IA/YT)</span>
          </button>

          <button
            type="button"
            onClick={handleLoadVerifiedLatamPack}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/20 border border-amber-400/40 px-3 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/30 transition"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Pack LATAM ({VERIFIED_MX_CHANNELS.length})</span>
          </button>

          <label
            tabIndex={0}
            role="button"
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl bg-violet-500/20 border border-violet-400/35 px-3 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-500/30 transition"
          >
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

      {/* Multi-Repository LATAM + External/Unknown Repository Explorer */}
      {catalogOpen && (
        <div
          data-latam-repo-explorer
          className="rounded-2xl border border-emerald-400/40 bg-slate-900/95 p-4 space-y-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                Explorador Multi-Repositorio LATAM, FAST y Fuentes Externas
              </p>
              <p className="text-[11px] text-slate-400">
                Cambia entre {PUBLIC_M3U_REPOS.length} repositorios verificados con CORS abierto (Plex TV MX/ES, The Roku Channel/ViX, IPTV-Org, Free-TV, TDTChannels, M3U.CL, Samsung TV Plus) o conecta cualquier repositorio M3U externo.
              </p>
            </div>
            <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={catalogHttpsOnly}
                onChange={(e) => setCatalogHttpsOnly(e.target.checked)}
                className="h-3.5 w-3.5 accent-emerald-400"
              />
              <span>Solo HTTPS</span>
            </label>
          </div>

          {/* Repository Selector Pills */}
          <div className="flex flex-wrap gap-1.5">
            {allRepos.map((repo) => {
              const isSelected = activeRepo?.id === repo.id;
              const cachedLen = repoCache[repo.id]?.length;
              return (
                <div key={repo.id} className="inline-flex items-center">
                  <button
                    type="button"
                    onClick={() => loadRepoByDef(repo)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition ${
                      isSelected
                        ? 'border-emerald-400 bg-emerald-400 text-slate-950'
                        : 'border-white/10 bg-white/[0.05] text-slate-200 hover:bg-white/12'
                    } ${repo.isCustom ? 'rounded-r-none border-r-0' : ''}`}
                  >
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{
                        backgroundColor: isSelected ? '#020617' : repo.accent || '#22d3ee',
                      }}
                    />
                    <span>{repo.name}</span>
                    {cachedLen ? (
                      <span
                        className={`rounded-full px-1.5 py-0.2 text-[9px] font-mono ${
                          isSelected ? 'bg-black/20 text-slate-950' : 'bg-white/10 text-slate-300'
                        }`}
                      >
                        {cachedLen}
                      </span>
                    ) : null}
                  </button>
                  {repo.isCustom && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCustomRepo(repo.id)}
                      title="Quitar repositorio externo"
                      className="rounded-r-xl border border-rose-400/35 bg-rose-500/20 px-1.5 py-1.5 text-rose-200 hover:bg-rose-500/35"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Connect Any Custom / Unknown External M3U Repository */}
          <form
            onSubmit={handleAddCustomRepo}
            className="rounded-xl bg-black/40 border border-fuchsia-400/25 p-2.5 flex flex-wrap items-center gap-2"
          >
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-fuchsia-200 shrink-0">
              <Link2 className="h-3.5 w-3.5" />
              <span>Repositorio externo:</span>
            </div>
            <input
              type="text"
              value={customRepoName}
              onChange={(e) => setCustomRepoName(e.target.value)}
              placeholder="Nombre (ej. Repo Cine LATAM)"
              className="w-40 flex-1 sm:flex-none rounded-lg bg-slate-950 border border-white/12 px-2.5 py-1.5 text-xs text-white placeholder-slate-500"
            />
            <input
              type="url"
              value={customRepoUrl}
              onChange={(e) => setCustomRepoUrl(e.target.value)}
              placeholder="URL .m3u / .m3u8 de cualquier repositorio (GitHub Raw, web, propio...)"
              className="flex-1 min-w-[200px] rounded-lg bg-slate-950 border border-white/12 px-2.5 py-1.5 text-xs text-white placeholder-slate-500"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-fuchsia-400 px-3 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-fuchsia-300 transition shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Conectar y Explorar</span>
            </button>
          </form>

          {/* Search + Category Pills inside Active Repo */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={catalogQuery}
                  onChange={(e) => setCatalogQuery(e.target.value)}
                  placeholder={`Buscar en ${activeRepo?.name || 'repositorio'} (ej. Cine, Novelas, Música, Deportes, Noticias, Kids...)`}
                  className="w-full rounded-xl bg-black/50 border border-white/12 pl-9 pr-3.5 py-2 text-xs text-white placeholder-slate-500"
                />
              </div>
              {filteredCatalog.length > 0 && (
                <button
                  type="button"
                  onClick={addFilteredCatalogBatch}
                  className="rounded-xl bg-cyan-400/20 border border-cyan-400/40 px-3 py-2 text-[11px] font-bold text-cyan-200 hover:bg-cyan-400/30 transition shrink-0"
                >
                  + Agregar top {Math.min(15, filteredCatalog.length)} filtrados
                </button>
              )}
            </div>

            {catalogGroups.length > 1 && (
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setCatalogGroup('ALL')}
                  className={`rounded-lg px-2 py-1 text-[10px] font-bold transition ${
                    catalogGroup === 'ALL'
                      ? 'bg-cyan-400 text-slate-950'
                      : 'bg-white/8 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  Todas ({catalogItems.length})
                </button>
                {catalogGroups.map(([grp, count]) => (
                  <button
                    key={grp}
                    type="button"
                    onClick={() => setCatalogGroup(grp)}
                    className={`rounded-lg px-2 py-1 text-[10px] font-bold transition ${
                      catalogGroup === grp
                        ? 'bg-cyan-400 text-slate-950'
                        : 'bg-white/8 text-slate-300 hover:bg-white/15'
                    }`}
                  >
                    {grp} ({count})
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Explorer Channel Results */}
          <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
            {repoLoadingId === activeRepo?.id ? (
              <p className="text-xs text-cyan-200 py-6 text-center">
                Descargando catálogo de {activeRepo?.name}...
              </p>
            ) : filteredCatalog.length === 0 ? (
              <p className="text-xs text-slate-400 py-5 text-center">
                {catalogItems.length === 0
                  ? 'Sin canales cargados aún en este repositorio.'
                  : 'No hay canales que coincidan con tu búsqueda.'}
              </p>
            ) : (
              filteredCatalog.slice(0, 80).map((item, idx) => (
                <div
                  key={`${item.url}_${idx}`}
                  className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.04] border border-white/8 px-3 py-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-black/50 border border-white/10 overflow-hidden">
                      <ChannelAvatar logo={item.logo} name={item.name} type={item.type} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">{item.name}</p>
                      <p className="truncate text-[10px] text-slate-400">
                        {item.category} ·{' '}
                        {item.url.startsWith('https://')
                          ? 'HTTPS (Web + APK)'
                          : 'HTTP (APK Android TV)'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => addCatalogChannel(item, false)}
                      className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-white/20"
                    >
                      + Agregar
                    </button>
                    <button
                      type="button"
                      onClick={() => addCatalogChannel(item, true)}
                      className="rounded-lg bg-emerald-400 px-2.5 py-1 text-[11px] font-extrabold text-slate-950 hover:bg-emerald-300"
                    >
                      Ver
                    </button>
                  </div>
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
              Importar Lista M3U / Repositorio Externo (Directo)
            </p>
            <label
              tabIndex={0}
              role="button"
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 transition"
            >
              <FileUp className="h-3.5 w-3.5" />
              <span>Cargar archivo .m3u</span>
              <input
                type="file"
                accept=".m3u,.m3u8,.txt"
                onChange={handleM3UFile}
                className="hidden"
              />
            </label>
          </div>
          <input
            type="url"
            value={m3uUrl}
            onChange={(e) => setM3uUrl(e.target.value)}
            placeholder="URL directa de lista .m3u / .m3u8 (ej. https://iptv-org.github.io/iptv/languages/spa.m3u)"
            className="w-full rounded-xl bg-black/40 border border-white/12 px-3.5 py-2.5 text-xs text-white placeholder-slate-500"
          />
          <textarea
            rows={4}
            value={m3uText}
            onChange={(e) => setM3uText(e.target.value)}
            placeholder={'O pega aquí el contenido #EXTM3U...\n#EXTINF:-1 group-title="Cine",Canal Ejemplo\nhttps://servidor/stream.m3u8'}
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
            placeholder="Categoría (Cine, Música, Deportes)"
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

      {/* Channel List with Category Filter & Search */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Canales y programas disponibles ({config.channels.length})
          </p>
          <input
            type="text"
            value={savedSearch}
            onChange={(e) => setSavedSearch(e.target.value)}
            placeholder="Filtrar tus canales..."
            className="w-48 rounded-lg bg-black/40 border border-white/12 px-2.5 py-1 text-xs text-white placeholder-slate-500"
          />
        </div>

        {/* Category Filter Pills for Saved Channels */}
        {savedCategoryList.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSavedGroupFilter('ALL')}
              className={`rounded-lg px-2.5 py-1 text-[10px] font-bold transition ${
                savedGroupFilter === 'ALL'
                  ? 'bg-cyan-400 text-slate-950'
                  : 'bg-white/8 text-slate-300 hover:bg-white/15'
              }`}
            >
              Todos ({config.channels.length})
            </button>
            {savedCategoryList.map(([cat, count]) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSavedGroupFilter(cat)}
                className={`rounded-lg px-2.5 py-1 text-[10px] font-bold transition ${
                  savedGroupFilter === cat
                    ? 'bg-cyan-400 text-slate-950'
                    : 'bg-white/8 text-slate-300 hover:bg-white/15'
                }`}
              >
                {cat} ({count})
              </button>
            ))}
          </div>
        )}

        <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
          {filteredSavedChannels.map(({ ch, origIdx }) => {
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
                    onClick={() => moveChannel(origIdx, -1)}
                    disabled={origIdx === 0}
                    title="Subir"
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/8 text-slate-300 hover:bg-white/15 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveChannel(origIdx, 1)}
                    disabled={origIdx === config.channels.length - 1}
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

      {/* Official Android TV Streaming Apps Launcher */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">
            Accesos Directos a Apps Oficiales en tu Mi Box 3 (Netflix · YouTube Google · TV Azteca · ViX · Pluto TV)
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
