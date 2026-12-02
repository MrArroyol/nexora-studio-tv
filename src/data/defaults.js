export const ACCENT_THEMES = {
  cyan: { label: 'Nexora Cian', hex: '#22d3ee', rgb: '34 211 238' },
  emerald: { label: 'Esmeralda', hex: '#34d399', rgb: '52 211 153' },
  amber: { label: 'Dorado Comercial', hex: '#fbbf24', rgb: '251 191 36' },
  rose: { label: 'Rubí Cine', hex: '#fb7185', rgb: '251 113 133' },
  violet: { label: 'Neón Violeta', hex: '#a78bfa', rgb: '167 139 250' },
};

export const WALLPAPER_PRESETS = [
  {
    id: 'alpine-dusk',
    name: 'Atardecer Alpino (Nexora)',
    css: 'radial-gradient(circle at 22% 24%, rgba(251, 146, 60, 0.34), transparent 46%), radial-gradient(circle at 80% 18%, rgba(56, 189, 248, 0.28), transparent 50%), linear-gradient(165deg, #0b1426 0%, #17253f 48%, #0a0f1d 100%)',
  },
  {
    id: 'midnight-ocean',
    name: 'Océano Profundo',
    css: 'radial-gradient(circle at 75% 22%, rgba(34, 211, 238, 0.32), transparent 50%), radial-gradient(circle at 18% 82%, rgba(16, 185, 129, 0.24), transparent 52%), linear-gradient(150deg, #040914 0%, #091d2e 55%, #040a14 100%)',
  },
  {
    id: 'cinema-hero',
    name: 'Cine Nocturno',
    css: 'radial-gradient(circle at 68% 30%, rgba(59, 130, 246, 0.36), transparent 52%), radial-gradient(circle at 20% 75%, rgba(139, 92, 246, 0.28), transparent 48%), linear-gradient(160deg, #050816 0%, #0d1636 52%, #050712 100%)',
  },
  {
    id: 'warm-bistro',
    name: 'Bistró Dorado',
    css: 'radial-gradient(circle at 28% 28%, rgba(245, 158, 11, 0.30), transparent 50%), radial-gradient(circle at 82% 76%, rgba(244, 63, 94, 0.22), transparent 48%), linear-gradient(160deg, #120c09 0%, #241812 50%, #0b0908 100%)',
  },
  {
    id: 'obsidian-pure',
    name: 'Obsidiana Minimal',
    css: 'radial-gradient(circle at 50% 0%, rgba(148, 163, 184, 0.16), transparent 58%), linear-gradient(180deg, #090d16 0%, #05070d 100%)',
  },
];

export const LAYOUT_OPTIONS = [
  {
    id: 'l-bar',
    name: 'L-Bar Comercial',
    short: 'L-Bar',
    desc: 'TV principal + columna promocional + cintillo de avisos inferior',
  },
  {
    id: 'split-right',
    name: 'Dividida 70 / 30',
    short: '70 / 30',
    desc: 'Entretenimiento a la izquierda y video promocional a la derecha',
  },
  {
    id: 'split-left',
    name: 'Dividida 30 / 70',
    short: '30 / 70',
    desc: 'Columna promocional a la izquierda y TV en vivo a la derecha',
  },
  {
    id: 'pip',
    name: 'Ventana Flotante (PiP)',
    short: 'Flotante',
    desc: 'TV a pantalla completa con cuadro promocional flotante en esquina',
  },
  {
    id: 'tv-only',
    name: 'Solo TV (+ Cintillo Creativo)',
    short: 'Solo TV',
    desc: 'TV a pantalla completa con cintillo inferior e interludios creativos en miniatura',
  },
  {
    id: 'promo-only',
    name: 'Solo Promocional',
    short: 'Solo Promo',
    desc: 'Señalización comercial y videos promocionales a pantalla completa',
  },
  {
    id: 'nexora-home',
    name: 'Vista Nexora Home',
    short: 'Nexora Home',
    desc: 'Pantalla de inicio estilo Nexora con reloj grande, clima y dock',
  },
];

export const SOURCE_TYPE_META = {
  hls: { label: 'TV en Vivo (HLS / M3U8)', short: 'TV HLS', color: '#22d3ee' },
  youtube: { label: 'YouTube / Live 24/7 / Playlist', short: 'YouTube', color: '#ef4444' },
  video: { label: 'Video Directo / Local MP4', short: 'Video MP4', color: '#a78bfa' },
  iframe: { label: 'Web / Twitch / Vimeo / Embed', short: 'Web / App', color: '#34d399' },
  audio: { label: 'Radio / Audio + Ambiente', short: 'Radio', color: '#fbbf24' },
};

export const CLOCK_WIDGET_STYLES = [
  { id: 'nexora-glass', name: 'Nexora Glass', desc: 'Cápsula translúcida moderna con fecha' },
  { id: 'analog-luxury', name: 'Analógico Clásico', desc: 'Esfera minimalista con manecillas en vivo' },
  { id: 'neon-digital', name: 'Neón Digital LED', desc: 'Estilo LED luminoso con brillo neón' },
  { id: 'flip-retro', name: 'Flip Retro', desc: 'Tarjetas abatibles estilo aeropuerto' },
  { id: 'minimal-cinema', name: 'Minimal Transparente', desc: 'Sin fondo, solo tipografía limpia flotante' },
  { id: 'broadcast-badge', name: 'Broadcast TV', desc: 'Bloque profesional de televisora en vivo' },
];

export const TICKER_FONT_OPTIONS = [
  { id: 'sans', name: 'Moderna Sans', family: "'Inter', 'Segoe UI', system-ui, sans-serif" },
  { id: 'display', name: 'Impacto Comercial', family: "'Impact', 'Arial Black', 'Franklin Gothic Heavy', sans-serif" },
  { id: 'serif', name: 'Editorial Elegante', family: "'Georgia', 'Cambria', 'Times New Roman', serif" },
  { id: 'mono', name: 'Digital / Mono', family: "'Consolas', 'Courier New', monospace" },
  { id: 'rounded', name: 'Redondeada Amigable', family: "'Trebuchet MS', 'Verdana', sans-serif" },
  { id: 'condensed', name: 'Noticiero Condensada', family: "'Arial Narrow', 'Segoe UI Semibold', sans-serif" },
];

export const TICKER_INTERLUDE_DESIGNS = [
  {
    id: 'broadcast-riser',
    name: 'Emergente Noticiero',
    actionTag: '↑ Sube del cintillo',
    desc: 'Una tarjeta broadcast emerge suavemente desde el lado derecho del cintillo con cuenta regresiva y regresa hacia abajo.',
  },
  {
    id: 'dock-spotlight',
    name: 'Escenario del Logo',
    actionTag: '↖ Brota sobre tu marca',
    desc: 'La barra de tu marca a la izquierda se eleva en un escenario luminoso mostrando la miniatura sin tapar los avisos.',
  },
  {
    id: 'cinema-drawer',
    name: 'Cajón Cinemático',
    actionTag: '↔ Expande el cintillo',
    desc: 'El cintillo se transforma en una barra panorámica doble de cine y desliza la miniatura horizontal desde la derecha.',
  },
  {
    id: 'polaroid-float',
    name: 'Postal Creativa',
    actionTag: '✦ Rebote artístico',
    desc: 'Brota con rebote elástico como una postal moderna inclinada sobre el cintillo, ideal para galería PNG y clips.',
  },
  {
    id: 'split-ribbon',
    name: 'Cinta Deportiva TV',
    actionTag: '← Entra del borde',
    desc: 'Estilo transmisión en vivo: una cinta lateral con franja de acento barre desde el borde derecho sobre el cintillo.',
  },
  {
    id: 'orbit-capsule',
    name: 'Cápsula Neón Central',
    actionTag: '◎ Florece al centro',
    desc: 'Una cápsula panorámica luminosa se despliega desde el centro del cintillo con visor miniatura y titular destacado.',
  },
];

export const TICKER_INTERLUDE_SIZE_OPTIONS = [
  { id: 'sm', label: 'Compacto', desc: 'Miniatura discreta' },
  { id: 'md', label: 'Mediano', desc: 'Equilibrado en TV' },
  { id: 'lg', label: 'Grande', desc: 'Alto impacto comercial' },
  { id: 'xl', label: 'Extra Grande', desc: 'Destacado estilo cine' },
];

export const TICKER_INTERLUDE_POSITION_OPTIONS = [
  { id: 'ticker', label: 'Sobre el cintillo', desc: 'Emerge desde la barra inferior según el diseño' },
  { id: 'center', label: 'Centro de la pantalla', desc: 'Aparece protagonizando el centro del televisor' },
  {
    id: 'alternate',
    label: 'Alternar por fases',
    desc: 'Repite X veces en una posición y cambia a la otra',
  },
];

export const TICKER_INTERLUDE_DESIGN_MODE_OPTIONS = [
  { id: 'fixed', label: 'Diseño fijo', desc: 'Usa siempre el diseño seleccionado' },
  { id: 'cycle', label: 'Alternar en orden', desc: 'Rota paso a paso entre los diseños activos' },
  { id: 'random', label: 'Alternar aleatorio', desc: 'Elige un diseño distinto al azar en cada cambio' },
];

export const TICKER_INTERLUDE_DURATION_MODE_OPTIONS = [
  {
    id: 'video-auto',
    label: 'Adaptar al video',
    desc: 'Se ajusta automáticamente a la duración real de cada video (o su recorte)',
  },
  {
    id: 'custom',
    label: 'Personalizada',
    desc: 'Usa siempre la duración exacta en segundos que elijas abajo',
  },
];

export const GALLERY_TRANSITIONS = [
  { id: 'fade', name: 'Desvanecer (Fade)' },
  { id: 'slide', name: 'Deslizar (Slide)' },
  { id: 'zoom', name: 'Zoom Suave' },
  { id: 'flip', name: 'Giro 3D (Flip)' },
];

export const MOSAIC_MOTION_OPTIONS = [
  {
    id: 'cascade',
    name: 'Cascada Carrusel',
    desc: 'Las imágenes suben/rotan una por una recorriendo todas las posiciones garantizado',
  },
  {
    id: 'swap',
    name: 'Intercambio Alternado',
    desc: 'Cruzan con entrada alternada izquierda/derecha al cambiar de lugar',
  },
  {
    id: 'spotlight',
    name: 'Foco Rotativo',
    desc: 'Cada imagen pasa por el puesto protagonista ampliado y recorre todos los lugares',
  },
  {
    id: 'static',
    name: 'Fijo (Sin movimiento)',
    desc: 'Mantiene las posiciones fijas sin intercalar',
  },
];

export const USB_FOLDER_PRESETS = {
  sideOverlay: 'NexoraTV/capa-frontal',
  gallery: 'NexoraTV/galeria',
  promos: 'NexoraTV/promos',
  logo: 'NexoraTV/logo',
  themes: 'NexoraTV/temas',
};

export const TRANSPARENT_IMAGE_ACCEPT =
  'image/png,image/webp,image/svg+xml,image/gif,image/jpeg,.png,.webp,.svg,.gif,.jpg,.jpeg';

export const STREAM_QUALITY_OPTIONS = [
  { id: '480p', label: '480p · 30fps (Mi Box)', short: '480p', maxHeight: 480, ytWidth: 854, desc: 'Garantiza 30 FPS en YouTube y TV sin saltos de audio' },
  { id: '360p', label: '360p · 30fps Eco', short: '360p', maxHeight: 360, ytWidth: 640, desc: 'Mínimo consumo de Wi-Fi y CPU en señales inestables' },
  { id: '720p', label: '720p HD Fluido', short: '720p', maxHeight: 720, ytWidth: 1280, desc: 'HD nítido para TV abierta y buen Wi-Fi' },
  { id: 'auto', label: 'Auto Adaptativo', short: 'Auto', maxHeight: 0, ytWidth: 0, desc: 'Se ajusta automáticamente al tamaño y Wi-Fi' },
  { id: 'max', label: 'Máxima (1080p)', short: '1080p', maxHeight: 0, ytWidth: 0, desc: 'Calidad máxima sin límite (ideal en PC o cable Ethernet)' },
];

export const STREAM_FPS_OPTIONS = [
  { id: '30', label: '30 FPS (Estable Mi Box)', short: '30fps', maxFps: 30, desc: 'Evita transmisiones de 60 FPS que cortan audio en Amlogic' },
  { id: '24', label: '24 FPS (Cine / Ahorro)', short: '24fps', maxFps: 25, desc: 'Prefiere la tasa de fotogramas más baja disponible' },
  { id: '60', label: '60 FPS (Sin límite)', short: '60fps', maxFps: 65, desc: 'Permite 60 FPS en equipos potentes o PC' },
];

export const PROMO_QUALITY_OPTIONS = [
  { id: 'hd', label: 'HD Original', short: 'HD', maxHeight: 1080, fps: 0, bitrate: 0, desc: 'Tu video promocional en HD original (cacheado localmente sin gastar Wi-Fi)' },
  { id: '480p24', label: '480p · 24 FPS', short: '480p·24', maxHeight: 480, fps: 24, bitrate: 850000, desc: 'Reduce resolución y fotogramas a 24 FPS para aliviar el decodificador' },
  { id: '360p15', label: '360p · 15 FPS Eco', short: '360p·15', maxHeight: 360, fps: 15, bitrate: 420000, desc: 'Ultra ligero (15 FPS): hasta 10× menos carga sobre el video en vivo' },
  { id: 'slides', label: 'Cuadros HD (0 Cortes)', short: 'Cuadros', maxHeight: 720, fps: 0, bitrate: 0, desc: 'Muestra cuadros HD del promo sin usar 2º decodificador en pantalla dividida (en Takeover corre HD completo)' },
];

/**
 * Official installed Android TV apps launchable directly from the APK on Xiaomi Mi Box 3
 * (with clean web fallbacks when opened from a desktop browser).
 */
export const ANDROID_TV_APPS = [
  {
    id: 'app_netflix',
    name: 'Netflix',
    subtitle: 'App oficial Android TV',
    packageName: 'com.netflix.ninja',
    intentUrl: 'intent://www.netflix.com/#Intent;scheme=https;package=com.netflix.ninja;end',
    webUrl: 'https://www.netflix.com/',
    bg: 'linear-gradient(135deg, #991b1b, #dc2626)',
    tag: 'STREAMING',
  },
  {
    id: 'app_youtube',
    name: 'YouTube TV',
    subtitle: 'Tu cuenta de Google',
    packageName: 'com.google.android.youtube.tv',
    intentUrl: 'intent://www.youtube.com/#Intent;scheme=https;package=com.google.android.youtube.tv;end',
    webUrl: 'https://www.youtube.com/tv',
    bg: 'linear-gradient(135deg, #b91c1c, #ef4444)',
    tag: 'GOOGLE',
  },
  {
    id: 'app_tvazteca',
    name: 'TV Azteca En Vivo',
    subtitle: 'Azteca 7 y Azteca Uno',
    packageName: 'com.tvazteca.tvaztecaenvivo',
    intentUrl: 'intent://www.tvazteca.com/azteca7/envivo#Intent;scheme=https;package=com.tvazteca.tvaztecaenvivo;end',
    webUrl: 'https://www.tvazteca.com/azteca7/envivo',
    bg: 'linear-gradient(135deg, #7c3aed, #ec4899)',
    tag: 'CANAL 7',
  },
  {
    id: 'app_vix',
    name: 'ViX Gratis',
    subtitle: 'Canal 5, Estrellas y TV',
    packageName: 'com.univision.prendetv',
    intentUrl: 'intent://vix.com/#Intent;scheme=https;package=com.univision.prendetv;end',
    webUrl: 'https://vix.com/es-es/canales',
    bg: 'linear-gradient(135deg, #ea580c, #f97316)',
    tag: 'CANAL 5',
  },
  {
    id: 'app_pluto',
    name: 'Pluto TV',
    subtitle: '100+ canales gratis',
    packageName: 'tv.pluto.android',
    intentUrl: 'intent://pluto.tv/#Intent;scheme=https;package=tv.pluto.android;end',
    webUrl: 'https://pluto.tv/latam/live-tv',
    bg: 'linear-gradient(135deg, #0f172a, #1d4ed8)',
    tag: 'GRATIS',
  },
  {
    id: 'app_prime',
    name: 'Prime Video',
    subtitle: 'App oficial Android TV',
    packageName: 'com.amazon.amazonvideo.livingroom',
    intentUrl: 'intent://www.primevideo.com/#Intent;scheme=https;package=com.amazon.amazonvideo.livingroom;end',
    webUrl: 'https://www.primevideo.com/',
    bg: 'linear-gradient(135deg, #0369a1, #0ea5e9)',
    tag: 'STREAMING',
  },
];

/**
 * Live-verified public, legal Spanish LATAM & FAST M3U repositories.
 * All work directly inside Nexora Studio TV (including Android TV APK via native fetchText
 * with ZERO CORS blocks, plus any custom/external repository URL added by the user!).
 */
export const PUBLIC_M3U_REPOS = [
  {
    id: 'pluto_mx',
    name: 'Pluto TV México (FAST)',
    badge: '200+ · Cine/Series/Kids/Música',
    url: 'https://raw.githubusercontent.com/BuddyChewChew/app-m3u-generator/main/playlists/plutotv_mx.m3u',
    accent: '#22d3ee',
  },
  {
    id: 'plex_mx',
    name: 'Plex TV México (FAST)',
    badge: '270+ · Películas/Docs/Música',
    url: 'https://raw.githubusercontent.com/BuddyChewChew/app-m3u-generator/main/playlists/plex_mx.m3u',
    accent: '#fbbf24',
  },
  {
    id: 'iptv_spa',
    name: 'IPTV-Org Español (Global)',
    badge: '2,400+ · Todo en Español',
    url: 'https://iptv-org.github.io/iptv/languages/spa.m3u',
    accent: '#34d399',
  },
  {
    id: 'iptv_mx',
    name: 'IPTV-Org México',
    badge: '170+ · TV Abierta MX',
    url: 'https://iptv-org.github.io/iptv/countries/mx.m3u',
    accent: '#10b981',
  },
  {
    id: 'iptv_ar',
    name: 'IPTV-Org Argentina',
    badge: '220+ · TV Abierta AR',
    url: 'https://iptv-org.github.io/iptv/countries/ar.m3u',
    accent: '#38bdf8',
  },
  {
    id: 'iptv_co',
    name: 'IPTV-Org Colombia',
    badge: '170+ · TV Abierta CO',
    url: 'https://iptv-org.github.io/iptv/countries/co.m3u',
    accent: '#f59e0b',
  },
  {
    id: 'iptv_cl',
    name: 'IPTV-Org Chile',
    badge: '220+ · TV Abierta CL',
    url: 'https://iptv-org.github.io/iptv/countries/cl.m3u',
    accent: '#ef4444',
  },
  {
    id: 'iptv_pe',
    name: 'IPTV-Org Perú',
    badge: '220+ · TV Abierta PE',
    url: 'https://iptv-org.github.io/iptv/countries/pe.m3u',
    accent: '#fb7185',
  },
  {
    id: 'tdt_channels',
    name: 'TDTChannels (España y LATAM)',
    badge: '570+ · TV Legal Abierta',
    url: 'https://www.tdtchannels.com/lists/tv.m3u8',
    accent: '#a78bfa',
  },
  {
    id: 'freetv_iptv',
    name: 'Free-TV / IPTV Legal',
    badge: '2,100+ · Global y LATAM',
    url: 'https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8',
    accent: '#60a5fa',
  },
  {
    id: 'm3ucl_total',
    name: 'M3U.CL LATAM Total',
    badge: '1,000+ · LATAM Variado',
    url: 'https://www.m3u.cl/lista/total.m3u',
    accent: '#c084fc',
  },
  {
    id: 'm3ucl_musica',
    name: 'M3U.CL Música 24/7',
    badge: '90+ · Canales Musicales',
    url: 'https://www.m3u.cl/lista/musica.m3u',
    accent: '#f472b6',
  },
  {
    id: 'pluto_es',
    name: 'Pluto TV España (FAST)',
    badge: '150+ · Cine y Series ES',
    url: 'https://raw.githubusercontent.com/BuddyChewChew/app-m3u-generator/main/playlists/plutotv_es.m3u',
    accent: '#2dd4bf',
  },
];

/**
 * Live-verified Spanish LATAM Master Pack (60+ legal Free-to-Air, FAST & 24/7 YouTube Live channels).
 * Organized across: TV Abierta México & LATAM, Cine y Películas, Entretenimiento y Comedia,
 * Series y Novelas, Documentales y Estilo de Vida, Música 24/7, Deportes, Infantil/Anime y Noticias.
 */
export const VERIFIED_MX_CHANNELS = [
  // === 1. TV ABIERTA MÉXICO ===
  {
    id: 'mx_azteca7_hd',
    name: 'Azteca 7 (Canal 7 México · 1080p)',
    category: 'TV Abierta México · APK/HTTP',
    type: 'hls',
    url: 'http://187.245.231.226:8000/play/a0uz/index.m3u8',
    accent: '#ec4899',
    logo: 'https://i.imgur.com/UtFXjIn.png',
    requiresCleartext: true,
  },
  {
    id: 'mx_canal5_hd',
    name: 'Canal 5 (México XET-TDT · 1080p)',
    category: 'TV Abierta México · APK/HTTP',
    type: 'hls',
    url: 'http://45.5.118.152:8000/play/a03i/index.m3u8',
    accent: '#f97316',
    logo: 'https://i.imgur.com/cBC2Jre.png',
    requiresCleartext: true,
  },
  {
    id: 'mx_las_estrellas',
    name: 'Las Estrellas (Canal 2 · 1080p)',
    category: 'TV Abierta México · HTTPS',
    type: 'hls',
    url: 'https://channel01-onlymex.akamaized.net/hls/live/2022749/event01/index.m3u8',
    accent: '#ef4444',
    logo: 'https://i.imgur.com/g5ShxZ7.png',
  },
  {
    id: 'mx_azteca_uno',
    name: 'Azteca Uno +1 (Canal 1 · TV Azteca)',
    category: 'TV Abierta México · HTTPS',
    type: 'hls',
    url: 'https://azt-oo.otteravision.com/out/v1/da53d7d388be437e92bf8f464018eb48/index.m3u8',
    accent: '#a855f7',
    logo: 'https://i.imgur.com/rRxgBtI.png',
  },
  {
    id: 'mx_imagen_tv',
    name: 'Imagen Televisión (Canal 3 · 1080p)',
    category: 'TV Abierta México · HTTPS',
    type: 'hls',
    url: 'https://igd-it-runtime.otteravision.com/igd/it/it.m3u8',
    accent: '#38bdf8',
    logo: 'https://i.imgur.com/lKrRvtS.png',
  },
  {
    id: 'mx_canal_once',
    name: 'Canal Once (11.1 IPN · 1080p)',
    category: 'TV Abierta México · HTTPS',
    type: 'hls',
    url: 'https://vivo.canaloncelive.tv/securepkgr3/oncemexico/playlist.m3u8',
    accent: '#e11d48',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/2/2b/Canal_Once_logo_2025.png',
  },
  {
    id: 'mx_adn40_hls',
    name: 'ADN 40 (TV Azteca · Noticias 24/7)',
    category: 'TV Abierta México · HTTPS',
    type: 'hls',
    url: 'https://mdstrm.com/live-stream-playlist/60b578b060947317de7b57ac.m3u8',
    accent: '#22d3ee',
    logo: 'https://i.imgur.com/Og17U9N.png',
  },
  {
    id: 'mx_multimedios_cdmx',
    name: 'Multimedios / Canal 6 CDMX',
    category: 'TV Abierta México · HTTPS',
    type: 'hls',
    url: 'https://mdstrm.com/live-stream-playlist/5f2d9d6ff17144074bd8a284.m3u8',
    accent: '#f59e0b',
    logo: 'https://i.imgur.com/4IGzNdq.png',
  },

  // === 2. CINE Y PELÍCULAS EN ESPAÑOL LATAM ===
  {
    id: 'latam_cinepolis',
    name: 'Cinépolis Channel (Películas LATAM)',
    category: 'Cine y Películas · FAST',
    type: 'hls',
    url: 'https://jmp2.uk/plu-699f405a0c8827936bd287bf.m3u8',
    accent: '#38bdf8',
    logo: 'https://images.pluto.tv/channels/699f405a0c8827936bd287bf/colorLogoPNG_1774560648913.png',
  },
  {
    id: 'latam_pluto_cine_estelar',
    name: 'Pluto TV Cine Estelar',
    category: 'Cine y Películas · FAST',
    type: 'hls',
    url: 'https://jmp2.uk/plu-5dcde437229eff00091b6c30.m3u8',
    accent: '#fbbf24',
    logo: 'https://images.pluto.tv/channels/5dcde437229eff00091b6c30/colorLogoPNG_1796073993642.png',
  },
  {
    id: 'latam_pluto_cine_accion',
    name: 'Pluto TV Cine Acción',
    category: 'Cine y Películas · FAST',
    type: 'hls',
    url: 'https://jmp2.uk/plu-5dcb62e63d4d8f0009f36881.m3u8',
    accent: '#ef4444',
    logo: 'https://images.pluto.tv/channels/5dcb62e63d4d8f0009f36881/colorLogoPNG_1760378798093.png',
  },
  {
    id: 'latam_pluto_cine_comedia',
    name: 'Pluto TV Cine Comedia',
    category: 'Cine y Películas · FAST',
    type: 'hls',
    url: 'https://jmp2.uk/plu-5dcdde78f080d900098550e4.m3u8',
    accent: '#34d399',
    logo: 'https://images.pluto.tv/channels/5dcdde78f080d900098550e4/colorLogoPNG_1762281945243.png',
  },
  {
    id: 'latam_pluto_cine_familia',
    name: 'Pluto TV Cine Familia',
    category: 'Cine y Películas · FAST',
    type: 'hls',
    url: 'https://jmp2.uk/plu-5dd6ddb30a1d8a000908ed4c.m3u8',
    accent: '#22d3ee',
    logo: 'https://images.pluto.tv/channels/5dd6ddb30a1d8a000908ed4c/colorLogoPNG_1795537730894.png',
  },
  {
    id: 'latam_pluto_mexicana',
    name: 'Pluto TV A La Mexicana (Cine MX)',
    category: 'Cine y Películas · FAST',
    type: 'hls',
    url: 'https://jmp2.uk/plu-5dfcde52d28b09000a42d7a2.m3u8',
    accent: '#10b981',
    logo: 'https://images.pluto.tv/channels/5dfcde52d28b09000a42d7a2/colorLogoPNG.png',
  },
  {
    id: 'latam_runtime_cine',
    name: 'Runtime Cine en Español',
    category: 'Cine y Películas · FAST',
    type: 'hls',
    url: 'https://jmp2.uk/plu-62c5d80dc6de440007e033eb.m3u8',
    accent: '#f59e0b',
    logo: 'https://images.pluto.tv/channels/62c5d80dc6de440007e033eb/colorLogoPNG.png',
  },
  {
    id: 'latam_plex_cine_espanol',
    name: 'Cine en Español (Plex FAST)',
    category: 'Cine y Películas · HTTPS',
    type: 'hls',
    url: 'https://epg.provider.plex.tv/library/parts/608049aefa2b8ae93c2c3a63-64e6e46f27a915f9b5184e9a/?X-Plex-Token=FKyDY_4y8XADDmkhxVvK',
    accent: '#a78bfa',
    logo: 'https://provider-static.plex.tv/epg/cms/production/18be52bf-43c6-4ac0-b3bf-ed51b252cb89/Cine_en_espanol_logo_1500x1000px_WHT.png',
  },
  {
    id: 'latam_canela_clasicos',
    name: 'Canela.TV Clásicos (Cine Retro)',
    category: 'Cine y Películas · HTTPS',
    type: 'hls',
    url: 'https://epg.provider.plex.tv/library/parts/608049aefa2b8ae93c2c3a63-64fba469bb3e0baa5dcc0947/?X-Plex-Token=FKyDY_4y8XADDmkhxVvK',
    accent: '#fb7185',
    logo: 'https://provider-static.plex.tv/epg/cms/production/3b35a0b8-05da-4dcb-ab8d-4155a92274eb/CM-Plex-dark_logo-CanelaTV-clasicos_-_Natalia_Rodriguez.png',
  },

  // === 3. ENTRETENIMIENTO, COMEDIA Y RETRO ===
  {
    id: 'latam_shark_tank_mx',
    name: 'Sony One · Shark Tank México',
    category: 'Entretenimiento y Comedia',
    type: 'hls',
    url: 'https://jmp2.uk/plu-6647c02422494d000804b13a.m3u8',
    accent: '#22d3ee',
    logo: 'https://images.pluto.tv/channels/6647c02422494d000804b13a/colorLogoPNG_1772461055527.png',
  },
  {
    id: 'latam_masterchef_mx',
    name: 'MasterChef México 24/7',
    category: 'Entretenimiento y Comedia',
    type: 'hls',
    url: 'https://jmp2.uk/plu-5e3ddbd27091820009f86dd9.m3u8',
    accent: '#f97316',
    logo: 'https://images.pluto.tv/channels/5e3ddbd27091820009f86dd9/colorLogoPNG_1787850989206.png',
  },
  {
    id: 'latam_bromas_gags',
    name: 'Bromas Gags · Just for Laughs',
    category: 'Entretenimiento y Comedia',
    type: 'hls',
    url: 'https://jmp2.uk/plu-678029c654f43dad4b5c1ec0.m3u8',
    accent: '#fbbf24',
    logo: 'https://images.pluto.tv/channels/678029c654f43dad4b5c1ec0/colorLogoPNG.png',
  },
  {
    id: 'latam_comedy_central',
    name: 'Comedy Central Pluto TV',
    category: 'Entretenimiento y Comedia',
    type: 'hls',
    url: 'https://jmp2.uk/plu-5ffcc21a432945000762d06b.m3u8',
    accent: '#facc15',
    logo: 'https://images.pluto.tv/channels/5ffcc21a432945000762d06b/colorLogoPNG_1762352083476.png',
  },
  {
    id: 'latam_pet_collective',
    name: 'The Pet Collective (Mascotas Divertidas)',
    category: 'Entretenimiento y Comedia',
    type: 'hls',
    url: 'https://jmp2.uk/plu-5ebacbcae43a6d000787b88e.m3u8',
    accent: '#34d399',
    logo: 'https://images.pluto.tv/channels/5ebacbcae43a6d000787b88e/colorLogoPNG.png',
  },
  {
    id: 'latam_failarmy',
    name: 'FailArmy (Videos Virales)',
    category: 'Entretenimiento y Comedia',
    type: 'hls',
    url: 'https://jmp2.uk/plu-5ebaccf1734aaf0007142c86.m3u8',
    accent: '#fb7185',
    logo: 'https://images.pluto.tv/channels/5ebaccf1734aaf0007142c86/colorLogoPNG.png',
  },
  {
    id: 'latam_la_ninera',
    name: 'La Niñera (Comedia Retro)',
    category: 'Entretenimiento y Comedia',
    type: 'hls',
    url: 'https://jmp2.uk/plu-6aa960fa5532ad57085cf7e4.m3u8',
    accent: '#ec4899',
    logo: 'https://images.pluto.tv/channels/6aa960fa5532ad57085cf7e4/colorLogoPNG_1790087436804.png',
  },
  {
    id: 'latam_mi_bella_genio',
    name: 'Mi Bella Genio (Clásico Retro)',
    category: 'Entretenimiento y Comedia',
    type: 'hls',
    url: 'https://jmp2.uk/plu-68ffc086a530e036bc8f0305.m3u8',
    accent: '#a855f7',
    logo: 'https://images.pluto.tv/channels/68ffc086a530e036bc8f0305/colorLogoPNG_1762795921468.png',
  },

  // === 4. SERIES Y NOVELAS LATAM ===
  {
    id: 'latam_csi_miami',
    name: 'CSI: Miami (Español LATAM)',
    category: 'Series y Novelas',
    type: 'hls',
    url: 'https://jmp2.uk/plu-63eb9255c111bc0008fe6ec4.m3u8',
    accent: '#f59e0b',
    logo: 'https://images.pluto.tv/channels/63eb9255c111bc0008fe6ec4/colorLogoPNG.png',
  },
  {
    id: 'latam_series_latinas',
    name: 'Pluto TV Series Latinas',
    category: 'Series y Novelas',
    type: 'hls',
    url: 'https://jmp2.uk/plu-5dd837642c6e9300098ad484.m3u8',
    accent: '#38bdf8',
    logo: 'https://images.pluto.tv/channels/5dd837642c6e9300098ad484/colorLogoPNG.png',
  },
  {
    id: 'latam_novelas_mx',
    name: 'Pluto TV Novelas de México',
    category: 'Series y Novelas',
    type: 'hls',
    url: 'https://jmp2.uk/plu-6474a7958e3c0a0008b97cae.m3u8',
    accent: '#ec4899',
    logo: 'https://images.pluto.tv/channels/6474a7958e3c0a0008b97cae/colorLogoPNG_1785345561974.png',
  },
  {
    id: 'latam_kdrama',
    name: 'Pluto TV Dramas Coreanos (Español)',
    category: 'Series y Novelas',
    type: 'hls',
    url: 'https://jmp2.uk/plu-6185a9a88b2ce30007de5128.m3u8',
    accent: '#c084fc',
    logo: 'https://images.pluto.tv/channels/6185a9a88b2ce30007de5128/colorLogoPNG_1765467371603.png',
  },

  // === 5. DOCUMENTALES, NATURALEZA Y ESTILO DE VIDA ===
  {
    id: 'latam_paisajes_stingray',
    name: 'Paisajes por Stingray (Relajante 24/7)',
    category: 'Documentales y Estilo de Vida',
    type: 'hls',
    url: 'https://jmp2.uk/plu-5f4fed840a2764000720d966.m3u8',
    accent: '#14b8a6',
    logo: 'https://images.pluto.tv/channels/5f4fed840a2764000720d966/colorLogoPNG.png',
  },
  {
    id: 'latam_pluto_naturaleza',
    name: 'Pluto TV Naturaleza (Español)',
    category: 'Documentales y Estilo de Vida',
    type: 'hls',
    url: 'https://jmp2.uk/plu-5dd85eac039bba0009e86d1d.m3u8',
    accent: '#10b981',
    logo: 'https://images.pluto.tv/channels/5dd85eac039bba0009e86d1d/colorLogoPNG.png',
  },
  {
    id: 'latam_plex_naturaleza',
    name: 'Naturaleza HD (Plex FAST · HTTPS)',
    category: 'Documentales y Estilo de Vida',
    type: 'hls',
    url: 'https://epg.provider.plex.tv/library/parts/608049aefa2b8ae93c2c3a63-666e2178d91d13cb4c8cbb75/?X-Plex-Token=FKyDY_4y8XADDmkhxVvK',
    accent: '#22c55e',
    logo: 'https://provider-static.plex.tv/epg/cms/production/b8f2b67e-a131-4b50-9864-dc0b13c3c6ed/channel_logo_1500x1000_light.png.png',
  },
  {
    id: 'latam_smithsonian',
    name: 'Smithsonian Channel (Documentales)',
    category: 'Documentales y Estilo de Vida',
    type: 'hls',
    url: 'https://jmp2.uk/plu-63a084934734f30007457b2c.m3u8',
    accent: '#fbbf24',
    logo: 'https://images.pluto.tv/channels/63a084934734f30007457b2c/colorLogoPNG.png',
  },
  {
    id: 'latam_pluto_docs',
    name: 'Pluto TV Documentales',
    category: 'Documentales y Estilo de Vida',
    type: 'hls',
    url: 'https://jmp2.uk/plu-5ddc503ac7ef120009b101a2.m3u8',
    accent: '#38bdf8',
    logo: 'https://images.pluto.tv/channels/5ddc503ac7ef120009b101a2/colorLogoPNG_1767716226725.png',
  },
  {
    id: 'latam_hermanos_obra',
    name: 'Hermanos a la Obra (Hogar y Diseño)',
    category: 'Documentales y Estilo de Vida',
    type: 'hls',
    url: 'https://jmp2.uk/plu-69fcdc73488e575cff213adc.m3u8',
    accent: '#0ea5e9',
    logo: 'https://images.pluto.tv/channels/69fcdc73488e575cff213adc/colorLogoPNG_1778601459828.png',
  },
  {
    id: 'latam_el_gourmet',
    name: 'El Gourmet (Cocina LATAM · 1080p)',
    category: 'Documentales y Estilo de Vida',
    type: 'hls',
    url: 'https://iptv.bitred.cl/ELGOURMET_HD/index.m3u8',
    accent: '#f97316',
    logo: 'https://images.pluto.tv/channels/6894febddbd49c964f3b66c8/colorLogoPNG_1756396393218.png',
  },
  {
    id: 'latam_tastemade_travel',
    name: 'Tastemade Home & Travel (Viajes)',
    category: 'Documentales y Estilo de Vida',
    type: 'hls',
    url: 'https://jmp2.uk/plu-68b88712e777774982269ce9.m3u8',
    accent: '#2dd4bf',
    logo: 'https://images.pluto.tv/channels/68b88712e777774982269ce9/colorLogoPNG_1793803234766.png',
  },
  {
    id: 'latam_13c_cultura',
    name: '13C Cultura y Viajes (Chile · 1080p)',
    category: 'Documentales y Estilo de Vida',
    type: 'hls',
    url: 'https://origin.dpsgo.com/ssai/event/GI-9cp_bT8KcerLpZwkuhw/master.m3u8',
    accent: '#a78bfa',
    logo: '',
  },

  // === 6. MÚSICA EN VIVO 24/7 ===
  {
    id: 'latam_mtv_flow_latino',
    name: 'MTV Flow Latino (Éxitos Latinos)',
    category: 'Música 24/7',
    type: 'hls',
    url: 'https://jmp2.uk/plu-62b218fc511d4b00070ddc0c.m3u8',
    accent: '#ec4899',
    logo: 'https://images.pluto.tv/channels/62b218fc511d4b00070ddc0c/colorLogoPNG.png',
  },
  {
    id: 'latam_regional_mx',
    name: 'Stingray Éxitos Regional Mexicano',
    category: 'Música 24/7',
    type: 'hls',
    url: 'https://jmp2.uk/plu-6a73b8f1744143378ce88eae.m3u8',
    accent: '#10b981',
    logo: 'https://images.pluto.tv/channels/6a73b8f1744143378ce88eae/colorLogoPNG_1788376177458.png',
  },
  {
    id: 'latam_pop_mx_80s',
    name: "Stingray Pop Mexicano 80's",
    category: 'Música 24/7',
    type: 'hls',
    url: 'https://jmp2.uk/plu-6a73b9032cf3064bdf7d3b4e.m3u8',
    accent: '#fbbf24',
    logo: 'https://images.pluto.tv/channels/6a73b9032cf3064bdf7d3b4e/colorLogoPNG_1788558035360.png',
  },
  {
    id: 'latam_mtv_biggest_pop',
    name: 'MTV Biggest Pop (Videos 24/7)',
    category: 'Música 24/7',
    type: 'hls',
    url: 'https://jmp2.uk/plu-6047fabfce6e8e00070bcc9f.m3u8',
    accent: '#38bdf8',
    logo: 'https://images.pluto.tv/channels/6047fabfce6e8e00070bcc9f/colorLogoPNG.png',
  },
  {
    id: 'latam_mtv_classic',
    name: 'MTV Classic (Clásicos 80s y 90s)',
    category: 'Música 24/7',
    type: 'hls',
    url: 'https://jmp2.uk/plu-66a11a21a79dea0008aa90ca.m3u8',
    accent: '#a855f7',
    logo: 'https://images.pluto.tv/channels/66a11a21a79dea0008aa90ca/colorLogoPNG.png',
  },
  {
    id: 'latam_conciertos_stingray',
    name: 'Conciertos por Stingray (En Vivo)',
    category: 'Música 24/7',
    type: 'hls',
    url: 'https://jmp2.uk/plu-5f85ca40eda1b10007b967cd.m3u8',
    accent: '#f43f5e',
    logo: 'https://images.pluto.tv/channels/5f85ca40eda1b10007b967cd/colorLogoPNG.png',
  },
  {
    id: 'latam_billboard_es',
    name: 'Billboard Español TV (Plex · HTTPS)',
    category: 'Música 24/7',
    type: 'hls',
    url: 'https://epg.provider.plex.tv/library/parts/608049aefa2b8ae93c2c3a63-6a3c2c8c14e447db7984cc3a/?X-Plex-Token=FKyDY_4y8XADDmkhxVvK',
    accent: '#22d3ee',
    logo: 'https://provider-static.plex.tv/epg/cms/production/88e0bf85-8b11-4d7d-b67f-5ad11e972b06/Billboard-Espanol-TV_Logo_W.png',
  },
  {
    id: 'mx_conecta_music',
    name: 'Conecta TV (Videos Musicales · 720p)',
    category: 'Música 24/7',
    type: 'hls',
    url: 'https://stream8.mexiserver.com:19360/conectatvx/conectatvx.m3u8',
    accent: '#8b5cf6',
    logo: 'https://i.imgur.com/qEk0QGa.png',
  },
  {
    id: 'mx_yt_lofi',
    name: 'Lofi Girl · Música Ambiente 24/7',
    category: 'Música 24/7',
    type: 'youtube',
    url: 'https://www.youtube.com/embed/live_stream?channel=UCSJ4gkVC6NrvII8umztf0Ow',
    accent: '#c084fc',
    logo: '',
  },

  // === 7. DEPORTES EN ESPAÑOL ===
  {
    id: 'latam_azteca_deportes',
    name: 'Azteca Deportes Premium',
    category: 'Deportes LATAM',
    type: 'hls',
    url: 'https://jmp2.uk/plu-65cf60d166eec80008724e6f.m3u8',
    accent: '#10b981',
    logo: 'https://images.pluto.tv/channels/65cf60d166eec80008724e6f/colorLogoPNG.png',
  },
  {
    id: 'latam_bein_xtra_es',
    name: 'beIN SPORTS XTRA en Español (HTTPS)',
    category: 'Deportes LATAM',
    type: 'hls',
    url: 'https://dc1644a9jazgj.cloudfront.net/beIN_Sports_Xtra_Espanol.m3u8',
    accent: '#a855f7',
    logo: 'https://i.imgur.com/fW8wD5Q.png',
  },
  {
    id: 'latam_claro_sports_fast',
    name: 'Claro Sports FAST (HLS)',
    category: 'Deportes LATAM',
    type: 'hls',
    url: 'https://jmp2.uk/plu-6320d2755e54db000783fd87.m3u8',
    accent: '#ef4444',
    logo: 'https://images.pluto.tv/channels/6320d2755e54db000783fd87/colorLogoPNG_1791496367503.png',
  },
  {
    id: 'mx_yt_claro_sports',
    name: 'Claro Sports (YouTube Live 24/7)',
    category: 'Deportes LATAM',
    type: 'youtube',
    url: 'https://www.youtube.com/embed/live_stream?channel=UCqfCJBfrFSO4tZM1LNZTBFQ',
    accent: '#14b8a6',
    logo: '',
  },
  {
    id: 'latam_pluto_futbol',
    name: 'Pluto TV Fútbol',
    category: 'Deportes LATAM',
    type: 'hls',
    url: 'https://jmp2.uk/plu-63c6e37e636b7e0007ccb635.m3u8',
    accent: '#22c55e',
    logo: 'https://images.pluto.tv/channels/63c6e37e636b7e0007ccb635/colorLogoPNG_1777492822828.png',
  },
  {
    id: 'latam_fifa_plus',
    name: 'FIFA+ (Fútbol Internacional)',
    category: 'Deportes LATAM',
    type: 'hls',
    url: 'https://jmp2.uk/plu-66997d18a1b69e00082ee85f.m3u8',
    accent: '#3b82f6',
    logo: 'https://images.pluto.tv/channels/66997d18a1b69e00082ee85f/colorLogoPNG_1749841168303.png',
  },
  {
    id: 'latam_redbull_tv',
    name: 'Red Bull TV (Deportes Extremos)',
    category: 'Deportes LATAM',
    type: 'hls',
    url: 'https://jmp2.uk/plu-67813f893886aa863497733d.m3u8',
    accent: '#f43f5e',
    logo: 'https://images.pluto.tv/channels/67813f893886aa863497733d/colorLogoPNG.png',
  },
  {
    id: 'mx_itv_deportes',
    name: 'ITV Deportes (En Vivo · 720p)',
    category: 'Deportes LATAM',
    type: 'hls',
    url: 'https://thm-it-roku.otteravision.com/thm/it/it.m3u8',
    accent: '#10b981',
    logo: 'https://iili.io/J1kV1Bn.png',
  },

  // === 8. INFANTIL Y ANIME EN ESPAÑOL ===
  {
    id: 'latam_bob_esponja',
    name: 'Bob Esponja (Español LATAM)',
    category: 'Infantil y Anime',
    type: 'hls',
    url: 'https://jmp2.uk/plu-6254598f5083f800076d8563.m3u8',
    accent: '#facc15',
    logo: 'https://images.pluto.tv/channels/6254598f5083f800076d8563/colorLogoPNG_1792528902585.png',
  },
  {
    id: 'latam_reino_infantil',
    name: 'El Reino Infantil (Canciones Niños)',
    category: 'Infantil y Anime',
    type: 'hls',
    url: 'https://jmp2.uk/plu-5f4d3d06fb60d8000781fce8.m3u8',
    accent: '#34d399',
    logo: 'https://images.pluto.tv/channels/5f4d3d06fb60d8000781fce8/colorLogoPNG.png',
  },
  {
    id: 'latam_nick_clasico',
    name: 'Nickelodeon Clásico (Español)',
    category: 'Infantil y Anime',
    type: 'hls',
    url: 'https://jmp2.uk/plu-6824cda00101510f9eeaa011.m3u8',
    accent: '#f97316',
    logo: 'https://images.pluto.tv/channels/6824cda00101510f9eeaa011/colorLogoPNG_1750110888810.png',
  },
  {
    id: 'latam_pokemon',
    name: 'Pokémon (Español LATAM)',
    category: 'Infantil y Anime',
    type: 'hls',
    url: 'https://jmp2.uk/plu-6870072ca9d5c45c3e9466f1.m3u8',
    accent: '#fbbf24',
    logo: 'https://images.pluto.tv/channels/6870072ca9d5c45c3e9466f1/colorLogoPNG_1752173270400.png',
  },
  {
    id: 'latam_naruto',
    name: 'Naruto (Español LATAM)',
    category: 'Infantil y Anime',
    type: 'hls',
    url: 'https://jmp2.uk/plu-5ee92e72fb286e0007285fec.m3u8',
    accent: '#fb923c',
    logo: 'https://images.pluto.tv/channels/5ee92e72fb286e0007285fec/colorLogoPNG.png',
  },

  // === 9. TV ABIERTA LATAM Y NOTICIAS 24/7 ===
  {
    id: 'latam_eltrece_ar',
    name: 'El Trece (Argentina · 1080p)',
    category: 'TV Abierta LATAM',
    type: 'hls',
    url: 'https://livetrx01.vodgc.net/eltrecetv/index.m3u8',
    accent: '#f97316',
    logo: 'https://i.imgur.com/TrgBAdA.png',
  },
  {
    id: 'latam_america_ar',
    name: 'América TV (Argentina · 720p)',
    category: 'TV Abierta LATAM',
    type: 'hls',
    url: 'https://prepublish.f.qaotic.net/a07/americahls-100056/playlist_720p.m3u8',
    accent: '#38bdf8',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Am%C3%A9rica_TV_%28Nuevo_logo_Junio_2020%29.png/500px-Am%C3%A9rica_TV_%28Nuevo_logo_Junio_2020%29.png',
  },
  {
    id: 'latam_latina_pe',
    name: 'Latina Noticias 24/7 (Perú · 1080p)',
    category: 'Noticias LATAM',
    type: 'hls',
    url: 'https://dai.google.com/linear/hls/event/oYQGDqEGTmGdHE_fz9oLlg/master.m3u8',
    accent: '#ef4444',
    logo: 'https://assets.rudo.video/assets/latina/live/logoApi_4b43aad719f5bbf7aa2813c2199e6e3e1755620584.png',
  },
  {
    id: 'latam_teleformula',
    name: 'TeleFórmula (Noticias México 24/7)',
    category: 'Noticias LATAM',
    type: 'hls',
    url: 'https://jmp2.uk/plu-63d2c140c111bc0008cb890b.m3u8',
    accent: '#3b82f6',
    logo: 'https://images.pluto.tv/channels/63d2c140c111bc0008cb890b/colorLogoPNG.png',
  },
  {
    id: 'latam_euronews_es',
    name: 'Euronews Español (Internacional)',
    category: 'Noticias LATAM',
    type: 'hls',
    url: 'https://jmp2.uk/plu-619d59b7cbef25000728221c.m3u8',
    accent: '#0ea5e9',
    logo: 'https://images.pluto.tv/channels/619d59b7cbef25000728221c/colorLogoPNG_1781045575622.png',
  },
  {
    id: 'mx_yt_forotv',
    name: 'N+ Foro TV (En Vivo 24/7)',
    category: 'Noticias LATAM',
    type: 'youtube',
    url: 'https://www.youtube.com/embed/live_stream?channel=UCUsm-fannqOY02PNN67C0KA',
    accent: '#3b82f6',
    logo: '',
  },
  {
    id: 'mx_yt_milenio',
    name: 'Milenio Televisión (En Vivo 24/7)',
    category: 'Noticias LATAM',
    type: 'youtube',
    url: 'https://www.youtube.com/embed/live_stream?channel=UCFxHplbcoJK9m70c4VyTIxg',
    accent: '#ef4444',
    logo: '',
  },
  {
    id: 'mx_yt_dw',
    name: 'DW Español (Noticias 24/7)',
    category: 'Noticias LATAM',
    type: 'youtube',
    url: 'https://www.youtube.com/embed/live_stream?channel=UCT4Jg8h03dD0iN3Pb5L0PMA',
    accent: '#0ea5e9',
    logo: '',
  },
];

export const DEFAULT_CONFIG = {
  version: 3,
  businessName: 'NEXORA STUDIO',
  tagline: 'Tu pantalla, tu espacio',
  city: 'Ciudad de México',
  wifiName: 'WiFi_Clientes_5G',
  wifiPassword: 'Bienvenido2026',
  accent: 'cyan',
  wallpaperId: 'alpine-dusk',
  customWallpaperMediaId: '',
  customWallpaperUrl: '',
  logoMediaId: '',
  logoUrl: '',

  // Large transparent watermark logo controls (so it stands out without blocking the video)
  logoOverlayEnabled: true,
  logoOverlayPosition: 'top-right', // 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  logoSizePx: 104,
  logoOpacity: 62, // percentage (15 - 100)

  clock24h: false,
  performanceMode: false,
  streamQuality: '480p', // '360p' | '480p' | '720p' | 'auto' | 'max'
  streamMaxFps: '30', // '24' | '30' | '60'
  promoVideoMode: 'hd', // 'hd' | '480p24' | '360p15' | 'slides'
  promoLoopRepeats: 2, // Repeat each video promo N times before switching to prevent MediaCodec/RAM spikes
  pauseBgVideoInSplit: true,

  // Layout & signage behavior
  layout: 'l-bar',
  splitRatio: 68,
  pipCorner: 'bottom-right',
  showTopBar: true,
  showTicker: true,
  showTickerInTvOnly: true,
  tickerSpeed: 34,
  tickerFont: 'sans', // 'sans' | 'display' | 'serif' | 'mono' | 'rounded' | 'condensed'
  tickerBold: true,
  tickerSize: 'md', // 'sm' | 'md' | 'lg'
  tickerShowClock: true,
  tickerInterludeEnabled: true,
  tickerInterludeDesign: 'broadcast-riser', // 6 creative designs
  tickerInterludeDesignMode: 'fixed', // 'fixed' | 'cycle' | 'random'
  tickerInterludeDesignPool: [
    'broadcast-riser',
    'dock-spotlight',
    'cinema-drawer',
    'polaroid-float',
    'split-ribbon',
    'orbit-capsule',
  ],
  tickerInterludeDesignReps: 1, // Appearances on current design before switching to next design
  tickerInterludeIntervalSec: 30,
  tickerInterludeDurationMode: 'video-auto', // 'video-auto' | 'custom'
  tickerInterludeDurationSec: 10,
  tickerInterludeSource: 'both', // 'both' | 'promos' | 'gallery'
  tickerInterludeScope: 'all', // 'all' | 'tv-only'
  tickerInterludeShowTitle: true, // true = muestra título/etiqueta, false = solo imagen/video limpio
  tickerInterludeSize: 'md', // 'sm' | 'md' | 'lg' | 'xl'
  tickerInterludePosition: 'ticker', // 'ticker' | 'center' | 'alternate'
  tickerInterludeAltStartPhase: 'ticker', // 'ticker' | 'center' (initial phase when position === 'alternate')
  tickerInterludeTickerReps: 3, // Repetitions in 'ticker' phase before switching to 'center'
  tickerInterludeCenterReps: 1, // Repetitions in 'center' phase before switching back to 'ticker'
  tickerInterludeSwapAudio: false, // true = silencia TV y reproduce audio del video promo durante interludio
  tickerMessages: [
    '¡Bienvenidos! Conéctate gratis a nuestra red Wi-Fi_Clientes_5G',
    'Promoción del día: pregunta por nuestros combos especiales',
    'Escanea el código QR en pantalla para ver promociones y menú actualizado',
    'Presiona el botón Ajustes o la tecla C para abrir el Centro de Control Nexora',
  ],

  // Floating Clock Widget (6 designs)
  clockWidgetEnabled: false,
  clockWidgetStyle: 'nexora-glass',
  clockWidgetPosition: 'top-left', // 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  clockWidgetSize: 'md', // 'sm' | 'md' | 'lg'
  clockWidgetOpacity: 88,
  clockWidgetShowSeconds: true,

  // Transparent Floating Gallery Widget with smooth transitions
  galleryWidgetEnabled: false,
  galleryWidgetPosition: 'bottom-left', // 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center'
  galleryWidgetCenterOffset: 0, // 0% (corner) -> 100% (pulled progressively closer to center)
  galleryWidgetSizePx: 210,
  galleryWidgetOpacity: 78,
  galleryWidgetDurationSec: 6,
  galleryWidgetTransition: 'fade', // 'fade' | 'slide' | 'zoom' | 'flip'
  galleryWidgetTransparentBg: true,

  // Frontmost Lateral Transparent Design Layer (covers Left or Right side with large background-free PNG/WebP/SVG designs)
  sideOverlayEnabled: false,
  sideOverlaySide: 'left', // 'left' | 'right'
  sideOverlayWidthPct: 34, // 18 - 60 % of screen width
  sideOverlayFullHeight: true, // true = edge-to-edge full height, false = between top bar & ticker
  sideOverlayOpacity: 95, // 20 - 100 %
  sideOverlayFit: 'contain', // 'contain' | 'cover'
  sideOverlayAlign: 'center', // 'top' | 'center' | 'bottom'
  sideOverlayMode: 'carousel', // 'carousel' | 'collage'
  sideOverlayMosaicSlots: 3, // 2 | 3 | 4 simultaneous slots in mosaic/collage mode
  sideOverlayMosaicMotion: 'cascade', // 'cascade' | 'swap' | 'spotlight' | 'static'
  sideOverlayDurationSec: 8,
  sideOverlayTransition: 'fade', // 'fade' | 'slide' | 'zoom' | 'flip'
  sideOverlayUsbFolder: 'NexoraTV/capa-frontal',
  sideOverlayItems: [],

  // NEW WIDGET 3: 15-Day Rolling Calendar & Key Dates (changes automatically every day)
  calendarWidgetEnabled: false,
  calendarWidgetPosition: 'top-left',
  calendarWidgetSize: 'md', // 'sm' | 'md' | 'lg'
  calendarWidgetOpacity: 88,
  calendarWidgetTransparentBg: false,
  calendarWidgetTitle: 'Próximos 15 Días',
  calendarWidgetEvents: [
    {
      id: 'cal_ev_1',
      dateOffsetDays: 2, // auto-resolves relative if exact date not set, or exact YYYY-MM-DD
      date: '',
      title: 'Jornada de Valoración Especial',
      tag: 'CITAS',
      color: '#22d3ee',
    },
    {
      id: 'cal_ev_2',
      dateOffsetDays: 7,
      date: '',
      title: 'Promoción Mitad de Quincena',
      tag: 'PROMO',
      color: '#fbbf24',
    },
    {
      id: 'cal_ev_3',
      dateOffsetDays: 13,
      date: '',
      title: 'Cierre de Campaña Quincenal',
      tag: 'ÚLTIMOS DÍAS',
      color: '#fb7185',
    },
  ],

  // NEW WIDGET 4: 15-Day Fortnight Auto-Rotating Campaign (Quincena 1 vs Quincena 2 or exact 15-day cycles)
  fortnightWidgetEnabled: false,
  fortnightWidgetPosition: 'bottom-right',
  fortnightWidgetSize: 'md',
  fortnightWidgetOpacity: 90,
  fortnightWidgetMode: 'calendar-quincena', // 'calendar-quincena' (1-15 / 16-fin) | 'rolling-15d'
  fortnightWidgetStartDate: '', // YYYY-MM-DD anchor for rolling-15d
  fortnightWidgetCampaigns: [
    {
      id: 'fn_1',
      label: '1ª Quincena (Días 1 al 15)',
      highlight: '-20%',
      title: 'Beneficio de Inicio de Mes',
      subtitle: 'Válido del día 1 al 15 · Pregunta en recepción',
      badge: 'QUINCENA 1',
      accent: '#22d3ee',
    },
    {
      id: 'fn_2',
      label: '2ª Quincena (Días 16 al 31)',
      highlight: '2 × 1',
      title: 'Especial Cierre de Mes',
      subtitle: 'Válido del día 16 al cierre · Cupo limitado',
      badge: 'QUINCENA 2',
      accent: '#fbbf24',
    },
  ],

  // NEW WIDGET 5: Live Open/Closed Schedule + Time-of-Day Greeting + Weather + 15-Day Notice
  scheduleWidgetEnabled: false,
  scheduleWidgetPosition: 'top-right',
  scheduleWidgetSize: 'md',
  scheduleWidgetOpacity: 88,
  scheduleWidgetOpenHour: 9,
  scheduleWidgetCloseHour: 20,
  scheduleWidgetOpenDays: [1, 2, 3, 4, 5, 6], // 0=Dom..6=Sab
  scheduleWidgetMorningMsg: '¡Buenos días! Pregunta por nuestras valoraciones de hoy',
  scheduleWidgetAfternoonMsg: '¡Buenas tardes! Aprovecha las promociones de esta quincena',
  scheduleWidgetEveningMsg: '¡Buenas noches! Agenda tu próxima cita por WhatsApp',
  scheduleWidgetContact: 'Citas y WhatsApp en recepción',
  scheduleWidgetShowWeather: true,
  scheduleWidgetSpecialNote: '',
  scheduleWidgetSpecialUntil: '', // YYYY-MM-DD (auto-hides after date passes)

  galleryItems: [
    {
      id: 'gal_demo_1',
      title: 'Promo 2x1',
      url: "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 220'%3E%3Cdefs%3E%3ClinearGradient id='g1' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%2322d3ee'/%3E%3Cstop offset='100%25' stop-color='%2334d399'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect x='14' y='14' width='292' height='192' rx='36' fill='rgba(6,16,30,0.45)' stroke='url(%23g1)' stroke-width='6'/%3E%3Ctext x='160' y='96' text-anchor='middle' font-family='Arial Black,sans-serif' font-size='64' font-weight='900' fill='url(%23g1)'%3E2%C3%971%3C/text%3E%3Ctext x='160' y='144' text-anchor='middle' font-family='Segoe UI,sans-serif' font-size='22' font-weight='700' fill='%23ffffff'%3EHOY EN BARRA%3C/text%3E%3Ctext x='160' y='176' text-anchor='middle' font-family='Segoe UI,sans-serif' font-size='14' fill='%23bae6fd'%3EIm%C3%A1genes PNG transparentes%3C/text%3E%3C/svg%3E",
      enabled: true,
    },
    {
      id: 'gal_demo_2',
      title: 'Especial del Chef',
      url: "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 220'%3E%3Cdefs%3E%3ClinearGradient id='g2' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23fbbf24'/%3E%3Cstop offset='100%25' stop-color='%23fb7185'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect x='14' y='14' width='292' height='192' rx='36' fill='rgba(24,10,18,0.45)' stroke='url(%23g2)' stroke-width='6'/%3E%3Ctext x='160' y='90' text-anchor='middle' font-family='Arial Black,sans-serif' font-size='44' font-weight='900' fill='url(%23g2)'%3E-%2020%25%3C/text%3E%3Ctext x='160' y='138' text-anchor='middle' font-family='Segoe UI,sans-serif' font-size='22' font-weight='700' fill='%23ffffff'%3ECOMBO ESPECIAL%3C/text%3E%3Ctext x='160' y='172' text-anchor='middle' font-family='Segoe UI,sans-serif' font-size='14' fill='%23fde68a'%3ESube tus PNG en Ajustes %E2%86%92 Widgets%3C/text%3E%3C/svg%3E",
      enabled: true,
    },
  ],

  // Audio & scheduled fullscreen promo takeover
  audioMode: 'tv', // 'tv' | 'promo' | 'muted'
  takeoverEnabled: false,
  takeoverIntervalMin: 10,
  takeoverDurationSec: 25,

  // Remote config JSON sync & Netlify Database (Postgres)
  screenSlug: 'principal',
  dbAutoSyncMin: 0,
  remoteSyncUrl: '',
  remoteSyncIntervalMin: 0,

  // Active entertainment channel ID (defaults to HTTPS+CORS Las Estrellas or Imagen TV so it works immediately everywhere)
  activeChannelId: 'mx_imagen_tv',

  // Live verified Spanish LATAM Free-to-Air + FAST + YouTube 24/7 channels
  channels: VERIFIED_MX_CHANNELS,
  customM3uRepos: [],

  // Promotional Zone playlist
  promos: [
    {
      id: 'promo_card_offer',
      kind: 'card',
      title: 'OFERTA ESPECIAL DE HOY',
      badge: 'PROMOCIÓN ACTIVA',
      highlight: '2 × 1',
      subtitle: 'Válido hoy en productos seleccionados. ¡Pregunta en barra o escanea el QR!',
      qrText: 'https://nexoratv.app',
      qrLabel: 'Escanea nuestro catálogo',
      gradient: 'linear-gradient(155deg, #0c2340 0%, #0b3a4a 48%, #071322 100%)',
      durationSec: 12,
      enabled: true,
    },
    {
      id: 'promo_card_wifi',
      kind: 'card',
      title: 'WI-FI GRATIS',
      badge: 'CONEXIÓN CLIENTES',
      highlight: '5G',
      subtitle: 'Escanea el código QR con la cámara de tu celular para conectarte automáticamente.',
      qrMode: 'wifi',
      qrLabel: 'Conexión automática Wi-Fi',
      gradient: 'linear-gradient(155deg, #0b2b26 0%, #0f3b3e 50%, #07121b 100%)',
      durationSec: 10,
      enabled: true,
    },
    {
      id: 'promo_card_upload',
      kind: 'card',
      title: 'PON TU VIDEO AQUÍ',
      badge: '100% PERSONALIZABLE',
      highlight: 'MP4 · HD',
      subtitle: 'Abre el Centro de Control → Zona Promocional para subir tus videos MP4, flyers o enlaces.',
      qrText: '',
      qrLabel: '',
      gradient: 'linear-gradient(155deg, #221238 0%, #1b214a 52%, #090d1b 100%)',
      durationSec: 10,
      enabled: true,
    },
  ],
};

export const STORAGE_KEY = 'nexora_signage_config_v1';
const LEGACY_STARTER_IDS = new Set([
  'ch_hls_demo',
  'ch_yt_dw',
  'ch_yt_lofi',
  'ch_video_sample',
  'ch_radio_demo',
]);

export function loadConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_CONFIG);
    const parsed = JSON.parse(raw);

    let nextChannels =
      Array.isArray(parsed.channels) && parsed.channels.length > 0
        ? parsed.channels
        : structuredClone(VERIFIED_MX_CHANNELS);

    let nextActiveChannelId = parsed.activeChannelId;

    // Auto-upgrade v1 broken demo channels while preserving any custom user-added channels
    if (!parsed.version || parsed.version < 2) {
      const userCustom = nextChannels.filter((c) => !LEGACY_STARTER_IDS.has(c.id));
      nextChannels = [...userCustom, ...structuredClone(VERIFIED_MX_CHANNELS)];
      if (!nextActiveChannelId || LEGACY_STARTER_IDS.has(nextActiveChannelId)) {
        nextActiveChannelId = 'mx_imagen_tv';
      }
    } else if (parsed.version < 3) {
      // Non-destructive v3 upgrade: automatically append new verified Spanish LATAM channels
      // while preserving 100% of existing channels, order, and activeChannelId!
      const existingUrls = new Set(nextChannels.map((c) => (c.url || '').trim()));
      const newlyVerified = structuredClone(VERIFIED_MX_CHANNELS).filter(
        (c) => c.url && !existingUrls.has(c.url.trim())
      );
      if (newlyVerified.length > 0) {
        nextChannels = [...nextChannels, ...newlyVerified];
      }
    }

    return {
      ...structuredClone(DEFAULT_CONFIG),
      ...parsed,
      version: DEFAULT_CONFIG.version,
      channels: nextChannels,
      customM3uRepos: Array.isArray(parsed.customM3uRepos) ? parsed.customM3uRepos : [],
      activeChannelId: nextActiveChannelId || nextChannels[0]?.id || 'mx_imagen_tv',
      promos: Array.isArray(parsed.promos)
        ? parsed.promos
        : structuredClone(DEFAULT_CONFIG.promos),
      galleryItems: Array.isArray(parsed.galleryItems)
        ? parsed.galleryItems
        : structuredClone(DEFAULT_CONFIG.galleryItems),
      sideOverlayItems: Array.isArray(parsed.sideOverlayItems)
        ? parsed.sideOverlayItems
        : structuredClone(DEFAULT_CONFIG.sideOverlayItems),
      calendarWidgetEvents: Array.isArray(parsed.calendarWidgetEvents)
        ? parsed.calendarWidgetEvents
        : structuredClone(DEFAULT_CONFIG.calendarWidgetEvents),
      fortnightWidgetCampaigns: Array.isArray(parsed.fortnightWidgetCampaigns)
        ? parsed.fortnightWidgetCampaigns
        : structuredClone(DEFAULT_CONFIG.fortnightWidgetCampaigns),
      scheduleWidgetOpenDays: Array.isArray(parsed.scheduleWidgetOpenDays)
        ? parsed.scheduleWidgetOpenDays
        : structuredClone(DEFAULT_CONFIG.scheduleWidgetOpenDays),
      tickerMessages: Array.isArray(parsed.tickerMessages)
        ? parsed.tickerMessages
        : structuredClone(DEFAULT_CONFIG.tickerMessages),
      tickerInterludeDesignPool:
        Array.isArray(parsed.tickerInterludeDesignPool) && parsed.tickerInterludeDesignPool.length > 0
          ? parsed.tickerInterludeDesignPool
          : structuredClone(DEFAULT_CONFIG.tickerInterludeDesignPool),
    };
  } catch {
    return structuredClone(DEFAULT_CONFIG);
  }
}

export function saveConfig(config) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch (err) {
    console.warn('Error guardando configuración:', err);
  }
}
