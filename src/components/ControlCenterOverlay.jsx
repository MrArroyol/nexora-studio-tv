import React, { useEffect, useRef } from 'react';
import { focusFirstInScope } from '../lib/tvRemoteNav';
import {
  Clock,
  CloudDownload,
  HelpCircle,
  Home,
  Image,
  Layers,
  LayoutGrid,
  Megaphone,
  SlidersHorizontal,
  Snowflake,
  Sparkles,
  Tv,
  Volume2,
  X,
} from 'lucide-react';

export default function ControlCenterOverlay({
  open,
  config,
  onClose,
  onOpenStudioTab,
  onJumpNexoraHome,
  onToggleFullscreenTakeover,
}) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const raf = requestAnimationFrame(() => {
      if (panelRef.current) focusFirstInScope(panelRef.current);
    });
    return () => cancelAnimationFrame(raf);
  }, [open]);

  if (!open) return null;

  const tiles = [
    {
      id: 'christmas',
      label: 'Edición Navidad',
      sub: config.christmasModeEnabled ? 'Activa · 22 canales IA/YT' : 'Luces · Nieve · IA 4K',
      icon: Snowflake,
      action: () => onOpenStudioTab('christmas'),
      festive: true,
    },
    {
      id: 'layouts',
      label: 'Diseño pantalla',
      sub: 'Solo TV · L-Bar · PiP',
      icon: LayoutGrid,
      action: () => onOpenStudioTab('layouts'),
      highlight: true,
    },
    {
      id: 'sources',
      label: 'Fuentes TV / Apps',
      sub: `${config.channels.length} conectadas`,
      icon: Tv,
      action: () => onOpenStudioTab('sources'),
    },
    {
      id: 'promos',
      label: 'Zona Promocional',
      sub: `${config.promos.filter((p) => p.enabled !== false).length} promos activos`,
      icon: Megaphone,
      action: () => onOpenStudioTab('promos'),
    },
    {
      id: 'widgets',
      label: 'Widgets (5)',
      sub: 'Reloj · Galería · 15 Días · +2',
      icon: Clock,
      action: () => onOpenStudioTab('widgets'),
    },
    {
      id: 'overlay',
      label: 'Capa Frontal PNG',
      sub: 'Izq / Der sin fondo · USB',
      icon: Layers,
      action: () => onOpenStudioTab('overlay'),
    },
    {
      id: 'brand',
      label: 'Negocio y Cintillo',
      sub: 'Logo · Fuentes · Wi-Fi',
      icon: Sparkles,
      action: () => onOpenStudioTab('brand'),
    },
    {
      id: 'audio',
      label: 'Audio y Pantalla',
      sub:
        config.audioMode === 'tv'
          ? 'Sonido: TV'
          : config.audioMode === 'promo'
            ? 'Sonido: Promo'
            : 'Silencio',
      icon: Volume2,
      action: () => onOpenStudioTab('audio'),
    },
    {
      id: 'wallpapers',
      label: 'Fondos',
      sub: 'Temas e imagen',
      icon: Image,
      action: () => onOpenStudioTab('wallpapers'),
    },
    {
      id: 'sync',
      label: 'Tema y Respaldo',
      sub: 'Exportar · Importar tema',
      icon: CloudDownload,
      action: () => onOpenStudioTab('sync'),
    },
    {
      id: 'home',
      label: 'Vista Nexora',
      sub: 'Reloj y Dock Home',
      icon: Home,
      action: () => {
        onJumpNexoraHome();
        onClose();
      },
    },
    {
      id: 'takeover',
      label: 'Lanzar Promo Ya',
      sub: 'Pantalla completa',
      icon: SlidersHorizontal,
      action: () => {
        onToggleFullscreenTakeover();
        onClose();
      },
    },
    {
      id: 'guide',
      label: 'Guía Mi Box 3',
      sub: 'Control y APK',
      icon: HelpCircle,
      action: () => onOpenStudioTab('guide'),
    },
  ];

  return (
    <div
      className="fixed inset-0 z-40 flex items-start justify-end bg-black/45 p-6 pt-16 md:p-10 md:pt-20"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        data-tv-nav-scope="control-center"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[430px] rounded-3xl nexora-glass p-5 shadow-2xl shadow-black/70"
      >
        {/* Header matching Nexora Control Center */}
        <div className="flex items-start justify-between gap-3 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">
              NEXORA · CENTRO DE CONTROL
            </p>
            <p className="mt-0.5 text-xs text-slate-300/80">
              Accesos rápidos del dispositivo y señalización
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar centro de control"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-slate-200 hover:bg-white/20 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 2-Column Pill Grid (exact visual motif of screenshot 3) */}
        <div className="grid grid-cols-2 gap-2.5">
          {tiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.id}
                type="button"
                onClick={tile.action}
                className={`group flex items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition-all ${
                  tile.festive
                    ? 'col-span-2 border-amber-300/75 bg-gradient-to-r from-amber-500/20 via-red-900/25 to-emerald-900/25 hover:from-amber-500/30 hover:to-emerald-800/35'
                    : tile.highlight
                      ? 'border-cyan-400/70 bg-cyan-400/12 hover:bg-cyan-400/20'
                      : 'border-white/10 bg-white/[0.04] hover:border-cyan-300/50 hover:bg-white/10'
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    tile.festive
                      ? 'bg-amber-400/25 text-amber-200'
                      : tile.highlight
                        ? 'bg-cyan-400/25 text-cyan-200'
                        : 'bg-white/10 text-slate-100 group-hover:text-cyan-200'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-white">{tile.label}</p>
                  <p className="truncate text-[10px] text-slate-400">{tile.sub}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer Signature */}
        <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-slate-400">
          <span className="font-semibold tracking-wider text-slate-300">
            NEXORA STUDIO TV · {config.tagline}
          </span>
          <span className="text-[10px] text-slate-400">ESC para cerrar</span>
        </div>
      </div>
    </div>
  );
}
