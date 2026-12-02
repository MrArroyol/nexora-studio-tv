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
 * Verified live Mexican Free-to-Air HLS & permanent 24/7 YouTube Live channels.
 * - HTTPS + CORS channels work in BOTH browser HTTPS and the native Android TV APK.
 * - HTTP channels (Azteca 7 & Canal 5) work directly inside the native Android TV APK
 *   (allowMixedContent + cleartext enabled) and local http:// previews.
 */
export const VERIFIED_MX_CHANNELS = [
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
  {
    id: 'mx_itv_deportes',
    name: 'ITV Deportes (En Vivo · 720p)',
    category: 'Deportes · HTTPS',
    type: 'hls',
    url: 'https://thm-it-roku.otteravision.com/thm/it/it.m3u8',
    accent: '#10b981',
    logo: 'https://iili.io/J1kV1Bn.png',
  },
  {
    id: 'mx_conecta_music',
    name: 'Conecta TV (Videos Musicales · 720p)',
    category: 'Música · HTTPS',
    type: 'hls',
    url: 'https://stream8.mexiserver.com:19360/conectatvx/conectatvx.m3u8',
    accent: '#8b5cf6',
    logo: 'https://i.imgur.com/qEk0QGa.png',
  },
  {
    id: 'mx_yt_forotv',
    name: 'N+ Foro TV (En Vivo 24/7)',
    category: 'YouTube Live México',
    type: 'youtube',
    url: 'https://www.youtube.com/embed/live_stream?channel=UCUsm-fannqOY02PNN67C0KA',
    accent: '#3b82f6',
    logo: '',
  },
  {
    id: 'mx_yt_milenio',
    name: 'Milenio Televisión (En Vivo 24/7)',
    category: 'YouTube Live México',
    type: 'youtube',
    url: 'https://www.youtube.com/embed/live_stream?channel=UCFxHplbcoJK9m70c4VyTIxg',
    accent: '#ef4444',
    logo: '',
  },
  {
    id: 'mx_yt_claro_sports',
    name: 'Claro Sports (Deportes 24/7)',
    category: 'YouTube Live Deportes',
    type: 'youtube',
    url: 'https://www.youtube.com/embed/live_stream?channel=UCqfCJBfrFSO4tZM1LNZTBFQ',
    accent: '#14b8a6',
    logo: '',
  },
  {
    id: 'mx_yt_dw',
    name: 'DW Español (Noticias 24/7)',
    category: 'YouTube Live Internacional',
    type: 'youtube',
    url: 'https://www.youtube.com/embed/live_stream?channel=UCT4Jg8h03dD0iN3Pb5L0PMA',
    accent: '#0ea5e9',
    logo: '',
  },
  {
    id: 'mx_yt_lofi',
    name: 'Lofi Girl · Música Ambiente 24/7',
    category: 'YouTube Live Música',
    type: 'youtube',
    url: 'https://www.youtube.com/embed/live_stream?channel=UCSJ4gkVC6NrvII8umztf0Ow',
    accent: '#c084fc',
    logo: '',
  },
];

export const DEFAULT_CONFIG = {
  version: 2,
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
  galleryWidgetPosition: 'bottom-left', // 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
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

  // Live verified Mexican Free-to-Air + YouTube 24/7 channels
  channels: VERIFIED_MX_CHANNELS,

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
    }

    return {
      ...structuredClone(DEFAULT_CONFIG),
      ...parsed,
      version: DEFAULT_CONFIG.version,
      channels: nextChannels,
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
