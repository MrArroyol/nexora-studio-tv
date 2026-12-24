import React, { useState } from 'react';
import {
  Check,
  Coffee,
  Play,
  Plus,
  RotateCcw,
  Snowflake,
  Sparkles,
  Tv,
  Wand2,
  Youtube,
} from 'lucide-react';
import {
  CHRISTMAS_AI_CHANNELS,
  CHRISTMAS_ALL_CHANNELS,
  CHRISTMAS_SNOW_INTENSITY_OPTIONS,
  CHRISTMAS_THEME_STYLES,
  CHRISTMAS_TICKER_MESSAGES,
  CHRISTMAS_YOUTUBE_CHANNELS,
  mergeChristmasChannelsIntoList,
} from '../../data/defaults';

export default function ChristmasEditor({ config, onChange, onPlayChannel }) {
  const [channelTab, setChannelTab] = useState('ai'); // 'ai' | 'youtube'
  const [feedback, setFeedback] = useState('');

  const showMsg = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 5500);
  };

  const handleActivateFullChristmasCafe = () => {
    const merged = mergeChristmasChannelsIntoList(config.channels);
    const preferredId = 'xmas_ai_cafe_fantasy';
    onChange({
      ...config,
      christmasModeEnabled: true,
      christmasThemeStyle: 'cafe-navidad',
      christmasSnowIntensity: 'soft',
      christmasShowLights: true,
      christmasShowGreeting: true,
      christmasShowCornerDecor: true,
      christmasGreetingText: config.christmasGreetingText || '¡Feliz Navidad!',
      accent: 'navidad',
      wallpaperId: 'navidad-chimenea',
      layout: 'tv-only',
      topBarStyle: 'cafe-minimal',
      showTopBar: true,
      showTicker: true,
      showTickerInTvOnly: true,
      tickerMessages: [...CHRISTMAS_TICKER_MESSAGES],
      channels: merged.channels,
      activeChannelId: preferredId,
    });
    showMsg(
      '¡Edición Especial Navidad Cafetería activada! Luces cálidas, nieve suave, cintillo festivo y video IA Cafetería 4K listos.'
    );
  };

  const handleDisableChristmasMode = () => {
    onChange({
      ...config,
      christmasModeEnabled: false,
      accent: config.accent === 'navidad' ? 'cyan' : config.accent,
      wallpaperId: config.wallpaperId === 'navidad-chimenea' ? 'alpine-dusk' : config.wallpaperId,
    });
    showMsg('Modo Navidad desactivado en pantalla (tus canales siguen disponibles en Fuentes TV).');
  };

  const handleLoadChristmasTicker = () => {
    onChange({
      ...config,
      showTicker: true,
      showTickerInTvOnly: true,
      tickerMessages: [...CHRISTMAS_TICKER_MESSAGES],
    });
    showMsg('Mensajes navideños cargados en el cintillo comercial.');
  };

  const handleAddAllChristmasChannels = () => {
    const merged = mergeChristmasChannelsIntoList(config.channels);
    onChange({ ...config, channels: merged.channels });
    showMsg(
      merged.addedCount > 0
        ? `Se agregaron ${merged.addedCount} canales navideños (YouTube + Video IA 4K) a tus Fuentes TV.`
        : `Los ${CHRISTMAS_ALL_CHANNELS.length} canales navideños (YouTube + IA) ya están en tu lista de Fuentes TV.`
    );
  };

  const handlePlayChristmasChannel = (ch) => {
    const existing = Array.isArray(config.channels) ? config.channels : [];
    const hasAlready = existing.some((c) => c.id === ch.id);
    const nextChannels = hasAlready ? existing : [structuredClone(ch), ...existing];
    onChange({
      ...config,
      channels: nextChannels,
      activeChannelId: ch.id,
      layout:
        config.layout === 'promo-only' || config.layout === 'nexora-home'
          ? 'tv-only'
          : config.layout,
    });
    onPlayChannel?.(ch.id);
  };

  const shownChannels = channelTab === 'ai' ? CHRISTMAS_AI_CHANNELS : CHRISTMAS_YOUTUBE_CHANNELS;
  const xmasEnabled = Boolean(config.christmasModeEnabled);

  return (
    <div className="space-y-5" data-christmas-editor>
      {/* Hero Banner + Master Switch */}
      <div className="rounded-2xl border border-amber-400/35 bg-gradient-to-br from-amber-500/14 via-red-950/25 to-emerald-950/30 p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-400/20 border border-amber-300/35 text-amber-200">
              <Snowflake className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-lg font-extrabold text-white">
                Edición Especial Navidad · Pantalla y Canales
              </h3>
              <p className="text-xs text-amber-100/80">
                Viste tu pantalla con luces cálidas de cafetería, nieve ligera (fluida en Mi Box 3) y 22 canales verificados de Navidad en YouTube y Video IA 4K.
              </p>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 rounded-xl bg-black/40 border border-amber-300/45 px-3.5 py-2 text-xs font-extrabold text-amber-100 cursor-pointer shrink-0">
            <input
              type="checkbox"
              data-christmas-master-toggle
              checked={xmasEnabled}
              onChange={(e) => onChange({ ...config, christmasModeEnabled: e.target.checked })}
              className="h-4 w-4 accent-amber-400"
            />
            <span>{xmasEnabled ? 'Navidad Activa' : 'Activar Navidad'}</span>
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            data-christmas-activate-preset
            onClick={handleActivateFullChristmasCafe}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300 transition"
          >
            <Coffee className="h-3.5 w-3.5" />
            <span>Activar Ambiente Café Navideño Completo</span>
          </button>

          <button
            type="button"
            onClick={handleLoadChristmasTicker}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/35 px-3 py-2 text-xs font-bold text-emerald-100 hover:bg-emerald-500/30 transition"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Mensajes navideños al cintillo</span>
          </button>

          <button
            type="button"
            onClick={handleDisableChristmasMode}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/20 transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Volver a modo normal</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl bg-amber-400/15 border border-amber-300/40 px-4 py-2.5 text-xs font-medium text-amber-100">
          {feedback}
        </div>
      )}

      {/* Visual Styles & Screen Controls */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
            Decoración Visual en Pantalla (GPU Ligera para Mi Box 3)
          </p>
          <p className="text-[11px] text-slate-400">
            Flota suavemente sobre tu canal en vivo sin tapar el video ni el cintillo comercial.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {CHRISTMAS_THEME_STYLES.map((st) => {
            const active = (config.christmasThemeStyle || 'cafe-navidad') === st.id;
            return (
              <button
                key={st.id}
                type="button"
                data-christmas-style-option={st.id}
                onClick={() =>
                  onChange({
                    ...config,
                    christmasModeEnabled: true,
                    christmasThemeStyle: st.id,
                  })
                }
                className={`rounded-xl border p-3 text-left transition ${
                  active
                    ? 'border-amber-300 bg-amber-400/14 text-white'
                    : 'border-white/10 bg-black/30 text-slate-300 hover:bg-white/[0.06]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white">{st.name}</span>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold ${
                        active ? 'bg-amber-300 text-slate-950' : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {st.badge}
                    </span>
                    {active && <Check className="h-3.5 w-3.5 text-amber-300 stroke-[3]" />}
                  </div>
                </div>
                <p className="mt-1 text-[11px] leading-snug text-slate-300/80">{st.desc}</p>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          <div className="rounded-xl bg-black/30 border border-white/10 p-3 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Intensidad de nieve en pantalla
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {CHRISTMAS_SNOW_INTENSITY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-christmas-snow-option={opt.id}
                  onClick={() =>
                    onChange({
                      ...config,
                      christmasModeEnabled: true,
                      christmasSnowIntensity: opt.id,
                    })
                  }
                  className={`rounded-lg py-1.5 px-2 text-[11px] font-bold transition ${
                    (config.christmasSnowIntensity || 'soft') === opt.id
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-white/8 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-black/30 border border-white/10 p-3 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Saludo festivo en barra superior
            </p>
            <input
              type="text"
              value={config.christmasGreetingText ?? '¡Feliz Navidad!'}
              onChange={(e) =>
                onChange({ ...config, christmasGreetingText: e.target.value })
              }
              placeholder="Ej. ¡Feliz Navidad! · Felices Fiestas"
              className="w-full rounded-lg bg-black/45 border border-white/15 px-3 py-1.5 text-xs text-white placeholder-slate-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-4 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-white cursor-pointer">
            <input
              type="checkbox"
              checked={config.christmasShowLights !== false}
              onChange={(e) => onChange({ ...config, christmasShowLights: e.target.checked })}
              className="h-4 w-4 accent-amber-400"
            />
            <span>Guirnalda de luces cálidas arriba</span>
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-white cursor-pointer">
            <input
              type="checkbox"
              checked={config.christmasShowCornerDecor !== false}
              onChange={(e) => onChange({ ...config, christmasShowCornerDecor: e.target.checked })}
              className="h-4 w-4 accent-amber-400"
            />
            <span>Detalles suaves de pino y brillo en esquinas</span>
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-amber-200 cursor-pointer">
            <input
              type="checkbox"
              checked={config.christmasShowGreeting !== false}
              onChange={(e) => onChange({ ...config, christmasShowGreeting: e.target.checked })}
              className="h-4 w-4 accent-amber-400"
            />
            <span>Mostrar saludo festivo junto a la marca</span>
          </label>
        </div>
      </div>

      {/* Curated Live-Verified Christmas Channels: AI Video 4K + YouTube 24/7 & Music */}
      <div className="rounded-2xl border border-amber-400/25 bg-black/30 p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
              Canales de Navidad Verificados (YouTube 24/7 + Videos con IA 4K)
            </p>
            <p className="text-[11px] text-slate-400">
              Toca <strong>Ver ahora</strong> en cualquier canal para reproducirlo directo en pantalla completa en bucle continuo.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddAllChristmasChannels}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-white/20 transition"
          >
            <Plus className="h-3.5 w-3.5 text-amber-300" />
            <span>Asegurar los 22 canales en Fuentes TV</span>
          </button>
        </div>

        {/* Subtabs: AI Christmas Video Channels vs YouTube Christmas Channels */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            data-christmas-channel-tab="ai"
            onClick={() => setChannelTab('ai')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
              channelTab === 'ai'
                ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 shadow'
                : 'bg-white/[0.06] text-slate-200 hover:bg-white/12'
            }`}
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span>Videos de Navidad con IA ({CHRISTMAS_AI_CHANNELS.length} · 4K)</span>
          </button>

          <button
            type="button"
            data-christmas-channel-tab="youtube"
            onClick={() => setChannelTab('youtube')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
              channelTab === 'youtube'
                ? 'bg-rose-500 text-white shadow'
                : 'bg-white/[0.06] text-slate-200 hover:bg-white/12'
            }`}
          >
            <Youtube className="h-3.5 w-3.5" />
            <span>Canales Navidad YouTube ({CHRISTMAS_YOUTUBE_CHANNELS.length} · 24/7 y Español)</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {shownChannels.map((ch) => {
            const isPlaying = config.activeChannelId === ch.id;
            return (
              <div
                key={ch.id}
                data-christmas-channel-card={ch.id}
                className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition ${
                  isPlaying
                    ? 'border-amber-300 bg-amber-400/14'
                    : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="rounded-md px-1.5 py-0.5 text-[9px] font-extrabold text-slate-950 shrink-0"
                      style={{ backgroundColor: ch.accent || '#fbbf24' }}
                    >
                      {ch.badge || (channelTab === 'ai' ? 'IA 4K' : 'YOUTUBE')}
                    </span>
                    {isPlaying && (
                      <span className="rounded-full bg-emerald-400 px-2 py-0.5 text-[9px] font-extrabold text-slate-950">
                        EN PANTALLA
                      </span>
                    )}
                  </div>
                  <p className="mt-1 truncate text-xs font-bold text-white">{ch.name}</p>
                  <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-slate-300/80">
                    {ch.desc}
                  </p>
                </div>

                <button
                  type="button"
                  data-play-christmas-channel={ch.id}
                  onClick={() => handlePlayChristmasChannel(ch)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300 transition"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Ver</span>
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-white/[0.04] border border-white/10 px-3 py-2 text-[11px] text-slate-300">
          <Tv className="h-3.5 w-3.5 text-amber-300 shrink-0" />
          <span>
            Consejo para cafeterías: prueba <strong>IA · Cafetería Navideña Fantástica 4K</strong> o <strong>Jazz Navideño Cafetería (EN VIVO 24/7)</strong> en modo <strong>Solo TV</strong>.
          </span>
        </div>
      </div>
    </div>
  );
}
