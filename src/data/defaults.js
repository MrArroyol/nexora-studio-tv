export const ACCENT_THEMES = {
  cyan: { label: 'Nexora Cian', hex: '#22d3ee', rgb: '34 211 238' },
  emerald: { label: 'Esmeralda', hex: '#34d399', rgb: '52 211 153' },
  amber: { label: 'Dorado Comercial', hex: '#fbbf24', rgb: '251 191 36' },
  navidad: { label: 'Navidad Dorado', hex: '#f59e0b', rgb: '245 158 11' },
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
    id: 'navidad-chimenea',
    name: 'Navidad Cafetería (Chimenea y Oro)',
    css: 'radial-gradient(circle at 22% 78%, rgba(245, 158, 11, 0.36), transparent 48%), radial-gradient(circle at 82% 20%, rgba(185, 28, 28, 0.28), transparent 46%), radial-gradient(circle at 52% 10%, rgba(22, 101, 52, 0.32), transparent 55%), linear-gradient(165deg, #160c08 0%, #24130d 50%, #0d1612 100%)',
  },
  {
    id: 'noche-paz',
    name: 'Noche de Paz (Invernal Azul)',
    css: 'radial-gradient(circle at 50% 15%, rgba(186, 230, 253, 0.28), transparent 46%), radial-gradient(circle at 20% 80%, rgba(56, 189, 248, 0.24), transparent 52%), radial-gradient(circle at 85% 75%, rgba(251, 191, 36, 0.20), transparent 48%), linear-gradient(165deg, #061024 0%, #0e2240 52%, #050a16 100%)',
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

export const CHRISTMAS_THEME_STYLES = [
  {
    id: 'cafe-navidad',
    name: 'Cafetería Cálida (Oro & Pino)',
    badge: 'Recomendado',
    desc: 'Luces cálidas tipo cafetería europea, nieve suave y detalle dorado elegante.',
  },
  {
    id: 'clasico-rojo',
    name: 'Navidad Clásica (Rojo & Oro)',
    badge: 'Festivo',
    desc: 'Guirnalda luminosa roja, esmeralda y dorada con nieve y ramas invernales.',
  },
  {
    id: 'villa-nevada',
    name: 'Villa Nevada (Cristal Azul)',
    badge: 'Invernal',
    desc: 'Luces blanco-hielo, brillo escarchado sutil y copos de nieve cristalinos.',
  },
  {
    id: 'minimal-nieve',
    name: 'Solo Nieve Minimalista',
    badge: 'Discreto',
    desc: 'Únicamente nieve cayendo suavemente sobre el video, sin luces ni adornos extra.',
  },
];

export const CHRISTMAS_SNOW_INTENSITY_OPTIONS = [
  { id: 'off', label: 'Sin nieve' },
  { id: 'soft', label: 'Suave' },
  { id: 'normal', label: 'Navideño' },
  { id: 'heavy', label: 'Intensa' },
];

export const CHRISTMAS_TICKER_MESSAGES = [
  '🎄 ¡Feliz Navidad y Próspero Año Nuevo! Gracias por acompañarnos esta temporada',
  '☕ Prueba nuestras bebidas calientes de temporada navideña · Chocolate, Chai y Latte Especial',
  '✨ Disfruta nuestro ambiente navideño en pantalla · Pregunta por las promociones de diciembre',
  '🎁 Comparte momentos especiales con nosotros · Wi-Fi gratuito disponible para clientes',
];

export const LAYOUT_OPTIONS = [
  {
    id: 'tv-only',
    name: 'Solo TV (+ Cintillo Creativo)',
    short: 'Solo TV',
    desc: 'TV a pantalla completa con cintillo inferior e interludios creativos en miniatura (escena inicial)',
  },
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

export const TOP_BAR_STYLE_OPTIONS = [
  {
    id: 'cafe-minimal',
    name: 'Cafetería Transparente (Básico)',
    desc: 'Flotante, translúcida y minimalista: solo nombre/logo de marca, hora limpia y Ajustes discretos.',
  },
  {
    id: 'studio-full',
    name: 'Estudio Completo (Clásico)',
    desc: 'Barra superior completa con botones rápidos de escena, audio, promo destacada, Wi-Fi y clima.',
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

export const GALLERY_COLLAGE_LAYOUTS = [
  {
    id: 'single',
    name: 'Clásico Protagonista',
    badge: '1 Imagen',
    desc: 'Una imagen grande protagonista con esquinas redondeadas y animación suave',
  },
  {
    id: 'samsung-dock',
    name: 'Dock Samsung Tizen',
    badge: '3–4 Iconos',
    desc: 'Barra estilo menú inferior Samsung Smart TV: la tarjeta activa salta con foco y brillo',
  },
  {
    id: 'bento-hero',
    name: 'Collage Bento Ultra',
    badge: '1 + 2 Grid',
    desc: 'Composición moderna con 1 tarjeta principal grande y 2 miniaturas laterales rotativas',
  },
  {
    id: 'mosaic-2x2',
    name: 'Mosaico 2×2 Pro',
    badge: '4 Tarjetas',
    desc: 'Cuadrícula moderna de 4 imágenes que rotan e intercalan posiciones automáticamente',
  },
  {
    id: 'polaroid-fan',
    name: 'Abanico 3D',
    badge: '3 Capas',
    desc: 'Tarjeta central protagonista elevada con 2 tarjetas laterales inclinadas en abanico',
  },
  {
    id: 'vertical-stack',
    name: 'Tira Vertical Pro',
    badge: '3 Columna',
    desc: 'Columna moderna de 3 tarjetas con foco destacado en el centro, ideal para laterales',
  },
];

export const GALLERY_SAMSUNG_ANIMATIONS = [
  {
    id: 'samsung-hub',
    name: 'Samsung Smart Hub',
    desc: 'Entrada elástica desde abajo + elevación de foco + brillo diagonal estilo menú Samsung',
  },
  {
    id: 'samsung-wave',
    name: 'Onda Dock Samsung',
    desc: 'Ola rítmica escalonada de izquierda a derecha en cada tarjeta del collage',
  },
  {
    id: 'samsung-pop',
    name: 'Rebote Tizen',
    desc: 'Brote elástico rápido tipo icono Samsung al abrir o cambiar imagen',
  },
  {
    id: 'float-zen',
    name: 'Flotación Suave',
    desc: 'Movimiento flotante elegante y continuo sin sobresaltos',
  },
  {
    id: 'none',
    name: 'Sin animación extra',
    desc: 'Solo aplica la transición seleccionada arriba',
  },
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
 * Prioritizes CORS-open FAST platforms (Plex MX/ES, The Roku Channel / ViX, IPTV-Org,
 * Free-TV, TDTChannels, M3U.CL, Samsung TV Plus) and supports any custom/external repo URL.
 */
export const PUBLIC_M3U_REPOS = [
  {
    id: 'plex_mx',
    name: 'Plex TV México (FAST · Directo)',
    badge: '275+ · Cine/Series/Comedia/Música',
    url: 'https://raw.githubusercontent.com/BuddyChewChew/app-m3u-generator/main/playlists/plex_mx.m3u',
    accent: '#fbbf24',
  },
  {
    id: 'roku_fast',
    name: 'The Roku Channel (ViX / LATAM)',
    badge: '250+ · ViX/Cine/Novelas/Deportes',
    url: 'https://raw.githubusercontent.com/BuddyChewChew/app-m3u-generator/main/playlists/roku_all.m3u',
    accent: '#a855f7',
  },
  {
    id: 'plex_es',
    name: 'Plex TV España (FAST · Directo)',
    badge: '260+ · Películas/Docs/Música',
    url: 'https://raw.githubusercontent.com/BuddyChewChew/app-m3u-generator/main/playlists/plex_es.m3u',
    accent: '#22d3ee',
  },
  {
    id: 'iptv_mx',
    name: 'IPTV-Org México',
    badge: '175+ · TV Abierta MX',
    url: 'https://iptv-org.github.io/iptv/countries/mx.m3u',
    accent: '#10b981',
  },
  {
    id: 'iptv_spa',
    name: 'IPTV-Org Español (Global)',
    badge: '2,400+ · Todo en Español',
    url: 'https://iptv-org.github.io/iptv/languages/spa.m3u',
    accent: '#34d399',
  },
  {
    id: 'freetv_iptv',
    name: 'Free-TV / IPTV Legal',
    badge: '2,100+ · Global y LATAM',
    url: 'https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8',
    accent: '#60a5fa',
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
    id: 'samsung_es',
    name: 'Samsung TV Plus España (FAST)',
    badge: '190+ · Cine/Anime/Infantil',
    url: 'https://raw.githubusercontent.com/BuddyChewChew/app-m3u-generator/main/playlists/samsungtvplus_es.m3u',
    accent: '#2dd4bf',
  },
];

const PLEX_MX_BASE = 'https://epg.provider.plex.tv/library/parts/608049aefa2b8ae93c2c3a63-';
const PLEX_MX_TOKEN = '/?X-Plex-Token=FKyDY_4y8XADDmkhxVvK';
const plexMx = (channelHash) => `${PLEX_MX_BASE}${channelHash}${PLEX_MX_TOKEN}`;

/**
 * Live-verified Multi-Provider Spanish LATAM Master Pack (103 legal channels across 11 independent
 * networks: Plex MX FAST, The Roku Channel/ViX, Amagi, Wurl, Mediastream, Ottera, Akamai,
 * CloudFront, Google DAI/Canal 13, Free-to-Air LATAM & 24/7 YouTube Live).
 * ZERO Pluto TV dependency — every HLS stream verified for strict CORS on master + variant + segments!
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
    name: 'Las Estrellas (Canal 2 · Akamai)',
    category: 'TV Abierta México · HTTPS',
    type: 'hls',
    url: 'https://channel01-onlymex.akamaized.net/hls/live/2022749/event01/index.m3u8',
    accent: '#ef4444',
    logo: 'https://i.imgur.com/g5ShxZ7.png',
  },
  {
    id: 'mx_azteca_uno',
    name: 'Azteca Uno +1 (Canal 1 · Ottera)',
    category: 'TV Abierta México · HTTPS',
    type: 'hls',
    url: 'https://azt-oo.otteravision.com/out/v1/da53d7d388be437e92bf8f464018eb48/index.m3u8',
    fallbackUrl: plexMx('64693c3f4ead8fb86120d8db'),
    accent: '#a855f7',
    logo: 'https://i.imgur.com/rRxgBtI.png',
  },
  {
    id: 'mx_azteca_intl',
    name: 'Azteca Internacional (TV Azteca · 1080p)',
    category: 'TV Abierta México · Plex FAST',
    type: 'hls',
    url: plexMx('646d06c9b09f13b2d8af68d8'),
    accent: '#c084fc',
    logo: 'https://provider-static.plex.tv/epg/cms/production/1088747e-b11d-466c-b652-ca6b291ceae5/azteca_internacional_white_1500x1000.png',
  },
  {
    id: 'mx_imagen_tv',
    name: 'Imagen Televisión (Canal 3 · Ottera)',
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
    name: 'ADN 40 (TV Azteca · Mediastream)',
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
    id: 'mx_estrella_tv',
    name: 'Estrella TV (Entretenimiento · Amagi)',
    category: 'TV Abierta México · Amagi',
    type: 'hls',
    url: 'https://cdn-uw2-prod.tsv2.amagi.tv/linear/amg00567-estrellamedia-estrellatv-estrellamedia/playlist.m3u8',
    accent: '#fbbf24',
    logo: '',
  },
  {
    id: 'mx_quiero_tv',
    name: 'Quiero TV (Guadalajara · 1080p)',
    category: 'TV Abierta México · HTTPS',
    type: 'hls',
    url: 'https://stream.ontvmx.com/ontv/ghxTYEQmKkB2UJyVuW/playlist.m3u8',
    accent: '#34d399',
    logo: '',
  },
  {
    id: 'latam_canal_vix',
    name: 'Canal ViX (Entretenimiento · 1080p)',
    category: 'TV Abierta México · Roku FAST',
    type: 'hls',
    url: 'https://aka-live1050.delivery.roku.com/c811b72a-67be-483a-a5ef-a8de42d496ec/t2-origin/out/v1/live.m3u8',
    fallbackUrl: 'https://jmp2.uk/rok-e3823bb513585861904499a21a736c4f.m3u8',
    accent: '#f97316',
    logo: 'https://images.sr.roku.com/idType/roku-trc/context/trc/id/e3823bb513585861904499a21a736c4f/https%3A%2F%2Fimage.roku.com%2Fbh-uploads%2Fproduction%2FinfoHUDLogo%2F1743194357309_CanalViX_HUD_ChannelLogo_260x147px.png',
  },

  // === 2. CINE Y PELÍCULAS EN ESPAÑOL LATAM ===
  {
    id: 'latam_vix_cine_club',
    name: 'ViX Cine Club (Películas · 1080p)',
    category: 'Cine y Películas · Roku FAST',
    type: 'hls',
    url: 'https://aka-live1050.delivery.roku.com/0f232fec-f2cc-45e0-8876-af34537103d4/t2-origin/out/v1/live.m3u8',
    fallbackUrl: 'https://jmp2.uk/rok-017397f76bae510a8a9800c4b94eaa40.m3u8',
    accent: '#f97316',
    logo: 'https://images.sr.roku.com/idType/roku-trc/context/trc/id/017397f76bae510a8a9800c4b94eaa40/https%3A%2F%2Fimage.roku.com%2Fbh-uploads%2Fproduction%2FinfoHUDLogo%2F1704751574192_CineClub_RokuHub_260x147_White.png',
  },
  {
    id: 'latam_pelimex',
    name: 'PeliMex (Cine Mexicano · 1080p)',
    category: 'Cine y Películas · Plex FAST',
    type: 'hls',
    url: plexMx('67db3546d66f778a752f7eaa'),
    accent: '#10b981',
    logo: 'https://provider-static.plex.tv/epg/cms/production/fc750061-c748-4016-83e0-9f56a40a493c/Pelimex_red_logo_RDXC2.png',
  },
  {
    id: 'latam_canela_clasicos',
    name: 'Canela.TV Clásicos (Cine Retro · 1080p)',
    category: 'Cine y Películas · Plex FAST',
    type: 'hls',
    url: plexMx('64fba469bb3e0baa5dcc0947'),
    accent: '#fb7185',
    logo: 'https://provider-static.plex.tv/epg/cms/production/3b35a0b8-05da-4dcb-ab8d-4155a92274eb/CM-Plex-dark_logo-CanelaTV-clasicos_-_Natalia_Rodriguez.png',
  },
  {
    id: 'latam_filmex_clasico',
    name: 'FILMEX Clásico (Cine de Oro · 1080p)',
    category: 'Cine y Películas · Roku FAST',
    type: 'hls',
    url: 'https://aka-live1050.delivery.roku.com/dee94bdd-c128-4649-95eb-e2cc1e557527/t2-origin/out/v1/live.m3u8',
    fallbackUrl: 'https://jmp2.uk/rok-50cd4d6c632d5172834eb5b77fa395c6.m3u8',
    accent: '#fbbf24',
    logo: 'https://images.sr.roku.com/idType/roku-trc/context/trc/id/50cd4d6c632d5172834eb5b77fa395c6/https%3A%2F%2Fimage.roku.com%2Fbh-uploads%2Fproduction%2FinfoHUDLogo%2F1659744349180_FMXCHD_HUD_WHITE.png',
  },
  {
    id: 'latam_todo_cine',
    name: 'Todo Cine (Películas LATAM · 1080p)',
    category: 'Cine y Películas · Plex FAST',
    type: 'hls',
    url: plexMx('644c446d7472b186783f359e'),
    accent: '#38bdf8',
    logo: 'https://provider-static.plex.tv/epg/cms/production/afe5cd54-0d6d-4b60-a4df-91a8d7ac7960/TodoCine_-_White_Fernando_Fraderdx.png',
  },
  {
    id: 'latam_runtime_cine',
    name: 'Runtime Cine en Español',
    category: 'Cine y Películas · Plex FAST',
    type: 'hls',
    url: plexMx('668431d0702b9db9f817725e'),
    accent: '#f59e0b',
    logo: 'https://provider-static.plex.tv/epg/cms/production/2bb53c0b-9893-4531-8609-e4c811441126/Runtime_LATAM_Dark_Mode_Logordx.png',
  },
  {
    id: 'latam_runtime_accion',
    name: 'Runtime Acción (Películas)',
    category: 'Cine y Películas · Plex FAST',
    type: 'hls',
    url: plexMx('6684374320f405b792a3b6b3'),
    accent: '#ef4444',
    logo: 'https://provider-static.plex.tv/epg/cms/production/9da5683e-30e8-4b78-99b5-a30c8f665f63/Runtime_ES_Accion_Dark_Mode_Logordx.png',
  },
  {
    id: 'latam_runtime_comedia',
    name: 'Runtime Comedia (Películas)',
    category: 'Cine y Películas · Plex FAST',
    type: 'hls',
    url: plexMx('66843849a017b7e51aeb28d7'),
    accent: '#34d399',
    logo: 'https://provider-static.plex.tv/epg/cms/production/c3208e7c-cc1c-4e9a-9304-5070368a7cc7/Runtime_ES_Comedia_Dark_Mode_Logordx.png',
  },
  {
    id: 'latam_runtime_familia',
    name: 'Runtime Familia (Películas)',
    category: 'Cine y Películas · Plex FAST',
    type: 'hls',
    url: plexMx('66843672a017b7e51aeb28d5'),
    accent: '#22d3ee',
    logo: 'https://provider-static.plex.tv/epg/cms/production/d1688b0a-fa63-4b15-8f80-634dd473cf23/Runtime_ES_Familia_Dark_Mode_Logordx.png',
  },
  {
    id: 'latam_freetv_estelar',
    name: 'FreeTV Estelar (Cine LATAM)',
    category: 'Cine y Películas · Plex FAST',
    type: 'hls',
    url: plexMx('6018913ea15130002b284193'),
    accent: '#fbbf24',
    logo: 'https://provider-static.plex.tv/epg/cms/production/339acd9f-efde-4536-b6c9-1efb2e72dab8/FreeTVEstelar_Circle_1500x1000_-_Ralph_Campillo.png',
  },
  {
    id: 'latam_freetv_accion',
    name: 'FreeTV Acción (Cine Español)',
    category: 'Cine y Películas · Plex FAST',
    type: 'hls',
    url: plexMx('608b7094a09205002da4f291'),
    accent: '#dc2626',
    logo: 'https://provider-static.plex.tv/epg/cms/production/8b31c27f-b26e-475d-bec6-a7d452260f56/FreeTVAccion_Circle_1500x1000_-_Ralph_Campillo.png',
  },
  {
    id: 'latam_freetv_clasico',
    name: 'FreeTV Clásico (Películas)',
    category: 'Cine y Películas · Plex FAST',
    type: 'hls',
    url: plexMx('691d582984325d49bfa06ab2'),
    accent: '#a78bfa',
    logo: 'https://provider-static.plex.tv/epg/cms/production/48a7973c-64ac-46af-9e9d-6d93b06fbeba/Free-TV_Clasico_1500X1000_dark_and_light.png',
  },
  {
    id: 'latam_cine_romantico',
    name: 'Cine Romántico (Películas · 720p)',
    category: 'Cine y Películas · Plex FAST',
    type: 'hls',
    url: plexMx('67db0a3892cb453db28ab020'),
    accent: '#ec4899',
    logo: 'https://provider-static.plex.tv/epg/cms/production/2ab2cd76-5edc-40f5-bcc2-d8da795c0d9b/1500x1000.Cine_Romantico_Logo_All_White.png',
  },
  {
    id: 'latam_cine_friki',
    name: 'Cine Friki (Sci-Fi y Fantasía · CloudFront)',
    category: 'Cine y Películas · CloudFront',
    type: 'hls',
    url: 'https://d2mr4fu91mjx9m.cloudfront.net/v1/master/3722c60a815c199d9c0ef36c5b73da68a62b09d1/cc-rb0tx75ojbc5u/CineFriki_ES.m3u8',
    accent: '#8b5cf6',
    logo: '',
  },
  {
    id: 'latam_cindie_tv',
    name: 'CINDIE TV (Cine Independiente · Akamai)',
    category: 'Cine y Películas · Akamai',
    type: 'hls',
    url: 'https://cc-hqw8u5r1nshjc.akamaized.net/scheduler/scheduleMaster/352.m3u8',
    accent: '#06b6d4',
    logo: '',
  },
  {
    id: 'latam_cine_horror',
    name: 'Cine de Horror (Terror · 1080p)',
    category: 'Cine y Películas · Plex FAST',
    type: 'hls',
    url: plexMx('64e6e2f04a5e9b4cedc6d52b'),
    accent: '#f43f5e',
    logo: 'https://provider-static.plex.tv/epg/cms/production/a41fd21e-3ffc-481a-b12a-ba5df241299f/Cine_de_horror_logo_1500x1000px_white.png',
  },

  // === 3. ENTRETENIMIENTO, COMEDIA Y REALITIES ===
  {
    id: 'latam_vix_jajaja',
    name: 'ViX Jajaja (Comedia Mexicana · 1080p)',
    category: 'Entretenimiento y Comedia · Roku FAST',
    type: 'hls',
    url: 'https://aka-live1050.delivery.roku.com/e9b4484d-1030-4cf7-9a19-6de8b2a5e096/t2-origin/out/v1/live.m3u8',
    fallbackUrl: 'https://jmp2.uk/rok-c51c18ade0bd5b68b5e9bfa83410e372.m3u8',
    accent: '#facc15',
    logo: 'https://images.sr.roku.com/idType/roku-trc/context/trc/id/c51c18ade0bd5b68b5e9bfa83410e372/https%3A%2F%2Fimage.roku.com%2Fbh-uploads%2Fproduction%2FinfoHUDLogo%2F1678481111596_JAJAJA_HUD_Logo_260x147.png',
  },
  {
    id: 'latam_13_humor',
    name: '13 Humor (Comedia 24/7 · Canal 13)',
    category: 'Entretenimiento y Comedia · DPS',
    type: 'hls',
    url: 'https://origin.dpsgo.com/ssai/event/cKWySXKgSK-SzlJmESkOWw/master.m3u8',
    accent: '#fbbf24',
    logo: '',
  },
  {
    id: 'latam_masterchef_mx',
    name: 'MasterChef México 24/7 (1080p)',
    category: 'Entretenimiento y Comedia · Plex FAST',
    type: 'hls',
    url: plexMx('657221540c7d9b1f1ebc515b'),
    accent: '#f97316',
    logo: 'https://provider-static.plex.tv/epg/cms/production/007599ee-1005-478f-8da1-e1bf0c9998c6/MasterchefMexico_Logo_Light_1500x1000_-_Harry_Marshall.png',
  },
  {
    id: 'latam_survivor_mx',
    name: 'Survivor México 24/7 (1080p)',
    category: 'Entretenimiento y Comedia · Plex FAST',
    type: 'hls',
    url: plexMx('657222390c7d9b1f1ebc515d'),
    accent: '#10b981',
    logo: 'https://provider-static.plex.tv/epg/cms/production/06b112af-4009-4830-9313-6e393ee8e579/SurvivorMexico_Logo_Light_1500x1000_-_Harry_Marshall.png',
  },
  {
    id: 'latam_bromas_gags',
    name: 'Bromas Gags · Just for Laughs (1080p)',
    category: 'Entretenimiento y Comedia · Plex FAST',
    type: 'hls',
    url: plexMx('64704954e536e0faaf10be9f'),
    accent: '#fbbf24',
    logo: 'https://provider-static.plex.tv/epg/cms/production/a3d02bc9-13e3-4263-aff8-6a8512501b80/1500x1500_Just_for_laughs_CARLOS_PACHECO.png',
  },
  {
    id: 'latam_mr_bean',
    name: 'Mr. Bean 24/7 (Comedia Clásica · 1080p)',
    category: 'Entretenimiento y Comedia · Plex FAST',
    type: 'hls',
    url: plexMx('66a2e90994b6a49cb5054d7d'),
    accent: '#22d3ee',
    logo: 'https://provider-static.plex.tv/epg/cms/production/e8270acf-b6fc-4708-9e35-e45dfc3a4110/MrBean_Logo_Light_1500x1000_-_Harry_Marshall.png',
  },
  {
    id: 'latam_pet_collective',
    name: 'The Pet Collective (Mascotas Divertidas)',
    category: 'Entretenimiento y Comedia · Plex FAST',
    type: 'hls',
    url: plexMx('5f170d61b898490041b49369'),
    accent: '#34d399',
    logo: 'https://provider-static.plex.tv/epg/cms/production/29129b53-2f46-425d-ac3f-3a76dc2d147f/TPC_PLEX_CHANNEL-LOGOS_WHITE.png',
  },
  {
    id: 'latam_failarmy',
    name: 'FailArmy (Videos Virales)',
    category: 'Entretenimiento y Comedia · Plex FAST',
    type: 'hls',
    url: plexMx('5f170d62b898490041b4936e'),
    accent: '#fb7185',
    logo: 'https://provider-static.plex.tv/epg/cms/production/c3a3b230-a40b-4409-b33f-678c1923bd77/FailArmy_logo_dark_v2.png',
  },
  {
    id: 'latam_caracol_mix',
    name: 'Caracol Mix (Entretenimiento LATAM)',
    category: 'Entretenimiento y Comedia · Roku FAST',
    type: 'hls',
    url: 'https://aka-live1050.delivery.roku.com/e92d14c0-660b-4662-b54c-270d21d39ee8/t2-origin/out/v1/live.m3u8',
    fallbackUrl: 'https://jmp2.uk/rok-c5c6a54fbd0328b108453e2537b7eee1.m3u8',
    accent: '#38bdf8',
    logo: 'https://images.sr.roku.com/idType/roku-trc/context/trc/id/c5c6a54fbd0328b108453e2537b7eee1/https%3A%2F%2Fimage.roku.com%2Fbh-uploads%2Fproduction%2FinfoHUDLogo%2F1774999084418_CMIX_Info_Hud_Log_260x147.png',
  },
  {
    id: 'latam_clic_azteca',
    name: 'Clic TV Azteca (Variedades · 1080p)',
    category: 'Entretenimiento y Comedia · Plex FAST',
    type: 'hls',
    url: plexMx('6469502df73356567a64ce8e'),
    accent: '#ec4899',
    logo: 'https://provider-static.plex.tv/epg/cms/production/5524a542-5952-4090-9e2e-780e1a3adc22/clic_logo_light_-_James_Stowe_Color_rdx.png',
  },
  {
    id: 'latam_iron_chef_es',
    name: 'Iron Chef en Español (Cocina · 720p)',
    category: 'Entretenimiento y Comedia · Plex FAST',
    type: 'hls',
    url: plexMx('6707d20ab87b5cf57ac33c95'),
    accent: '#f59e0b',
    logo: 'https://provider-static.plex.tv/epg/cms/production/7e7e0544-7004-46ac-bea2-b21a2a7ab166/Plex_xumoTile_FilmRise_IronChefEnEspanol_logo_color_white_text.png',
  },
  {
    id: 'latam_cops_es',
    name: 'COPS en Español (Acción Real · 1080p)',
    category: 'Entretenimiento y Comedia · Plex FAST',
    type: 'hls',
    url: plexMx('6ab3fab35364aa2377195423'),
    accent: '#3b82f6',
    logo: 'https://provider-static.plex.tv/epg/cms/production/f5005232-2087-4db6-a2bc-840d059fee60/Cops_channel_logo_white_1500x1000RDX.png',
  },
  {
    id: 'latam_13_realities',
    name: '13 Realities (Entretenimiento · Canal 13)',
    category: 'Entretenimiento y Comedia · DPS',
    type: 'hls',
    url: 'https://origin.dpsgo.com/ssai/event/g7_JOM0ORki9SR5RKHe-Kw/master.m3u8',
    accent: '#a855f7',
    logo: '',
  },

  // === 4. SERIES Y NOVELAS LATAM ===
  {
    id: 'latam_amc_es',
    name: 'AMC en Español (Series · Wurl 1080p)',
    category: 'Series y Novelas · Wurl',
    type: 'hls',
    url: 'https://amc-amcespanol-1-us.vizio.wurl.tv/playlist.m3u8',
    accent: '#f59e0b',
    logo: '',
  },
  {
    id: 'latam_corazon_azteca',
    name: 'Corazón (Novelas TV Azteca)',
    category: 'Series y Novelas · Plex FAST',
    type: 'hls',
    url: plexMx('64694d52f73356567a64ce8c'),
    accent: '#ec4899',
    logo: 'https://provider-static.plex.tv/epg/cms/production/08be4d01-35de-46c7-b600-546316cbaf4a/corazon_logo_light_-_James_Stowe.png',
  },
  {
    id: 'latam_vix_novelas_oro',
    name: 'ViX Novelas de Oro (1080p)',
    category: 'Series y Novelas · Roku FAST',
    type: 'hls',
    url: 'https://aka-live1050.delivery.roku.com/8acdad01-a66f-460a-8b77-7ff811afa38a/t2-origin/out/v1/live.m3u8',
    fallbackUrl: 'https://jmp2.uk/rok-ab6cd6569bf6557a8c5d9798cfce202b.m3u8',
    accent: '#fbbf24',
    logo: 'https://images.sr.roku.com/idType/roku-trc/context/trc/id/ab6cd6569bf6557a8c5d9798cfce202b/https%3A%2F%2Fimage.roku.com%2Fbh-uploads%2Fproduction%2FinfoHUDLogo%2F1704751782970_NovelasdeOro_RokuHub_260x147_White.png',
  },
  {
    id: 'latam_vix_novelas_romance',
    name: 'ViX Novelas de Romance (1080p)',
    category: 'Series y Novelas · Roku FAST',
    type: 'hls',
    url: 'https://aka-live1050.delivery.roku.com/32f53f44-1e0b-43c3-acac-ae317e0107d0/t2-origin/out/v1/live.m3u8',
    fallbackUrl: 'https://jmp2.uk/rok-396f57d10b5d5ec98648f810dcbe1f11.m3u8',
    accent: '#f43f5e',
    logo: 'https://images.sr.roku.com/idType/roku-trc/context/trc/id/396f57d10b5d5ec98648f810dcbe1f11/https%3A%2F%2Fimage.roku.com%2Fbh-uploads%2Fproduction%2FinfoHUDLogo%2F1704751803812_NovelasDeRomance_RokuHub_260x147_White.png',
  },
  {
    id: 'latam_todo_novelas',
    name: 'Todo Novelas (LATAM · 1080p)',
    category: 'Series y Novelas · Plex FAST',
    type: 'hls',
    url: plexMx('6490e59918a55242eea95995'),
    accent: '#fb7185',
    logo: 'https://provider-static.plex.tv/epg/cms/production/0e0759ed-8180-46e7-8fe9-cbc7fa4afbf3/TODO_NOVELAS_-_Logo_1500x1000.png',
  },
  {
    id: 'latam_novelisima',
    name: 'Novelísima (Novelas Clásicas)',
    category: 'Series y Novelas · Plex FAST',
    type: 'hls',
    url: plexMx('64d4e82ac5d4668c9cb7b5df'),
    accent: '#f472b6',
    logo: 'https://provider-static.plex.tv/epg/cms/production/c02431c6-190a-426a-a652-38502fec17d8/Novelisima_logo_lightbakg_1500x1000_-_Ali_Clausen.png',
  },
  {
    id: 'latam_kanal_d',
    name: 'Vive Kanal D Drama (Novelas Turcas · 1080p)',
    category: 'Series y Novelas · Plex FAST',
    type: 'hls',
    url: plexMx('688d32e9a6fe30698ab42005'),
    accent: '#c084fc',
    logo: 'https://provider-static.plex.tv/epg/cms/production/edace34e-ac45-44b7-a562-265977557817/Vive_KDD_LOGO-DarkBG_-_Alejandro_N.png',
  },
  {
    id: 'latam_emocion_atres',
    name: 'Emoción Atres (Series Español · 1080p)',
    category: 'Series y Novelas · Plex FAST',
    type: 'hls',
    url: plexMx('65f0df2a926fdb0e3f8d68b6'),
    accent: '#38bdf8',
    logo: 'https://provider-static.plex.tv/epg/cms/production/f8a056a0-536e-4cb9-9a60-f7bd242819d7/EMOCIONATRES_COLORRDX.png',
  },
  {
    id: 'latam_bbc_drama',
    name: 'BBC Drama Español (Amagi · 1080p)',
    category: 'Series y Novelas · Amagi',
    type: 'hls',
    url: 'https://amg00793-amg00793c40-rakuten-es-5444.playouts.now.amagi.tv/playlist.m3u8',
    accent: '#a78bfa',
    logo: '',
  },
  {
    id: 'latam_misterios',
    name: 'Misterios sin Resolver (Español · 720p)',
    category: 'Series y Novelas · Plex FAST',
    type: 'hls',
    url: plexMx('64d79408e5f67b0fab47ff24'),
    accent: '#6366f1',
    logo: 'https://provider-static.plex.tv/epg/cms/production/f6a0825c-3f05-421a-a733-f5eb53c37f2a/Plex_FilmRise_MisteriosSinResolver_White_Logo.png',
  },
  {
    id: 'latam_13_teleseries',
    name: '13 Teleseries (Canal 13 · DPS)',
    category: 'Series y Novelas · DPS',
    type: 'hls',
    url: 'https://origin.dpsgo.com/ssai/event/f4TrySe8SoiGF8Lu3EIq1g/master.m3u8',
    accent: '#2dd4bf',
    logo: '',
  },

  // === 5. DOCUMENTALES, NATURALEZA Y ESTILO DE VIDA ===
  {
    id: 'latam_zenlife_stingray',
    name: 'ZenLIFE by Stingray (Relajante 24/7)',
    category: 'Documentales y Estilo de Vida · Plex FAST',
    type: 'hls',
    url: plexMx('66fd3e25216b603e031725fe'),
    accent: '#14b8a6',
    logo: 'https://provider-static.plex.tv/epg/cms/production/6e254786-1243-462b-bf6c-75d21b68582d/10423_ZL_Plex_Launch-assets_Channel-Logo_1500x1000_V01-White_-_Sacha_Portaria.png',
  },
  {
    id: 'latam_paisajes_stingray',
    name: 'Stingray Naturescape (Paisajes 24/7)',
    category: 'Documentales y Estilo de Vida · Plex FAST',
    type: 'hls',
    url: plexMx('62fbf52c1567211fdb82e922'),
    accent: '#06b6d4',
    logo: 'https://provider-static.plex.tv/epg/cms/production/ed9d822b-dc74-4d16-98e7-b562c341cfde/Stingray_Naturescape_logo_light.png',
  },
  {
    id: 'latam_plex_naturaleza',
    name: 'Naturaleza HD (Documentales · 720p)',
    category: 'Documentales y Estilo de Vida · Plex FAST',
    type: 'hls',
    url: plexMx('666e2178d91d13cb4c8cbb75'),
    accent: '#22c55e',
    logo: 'https://provider-static.plex.tv/epg/cms/production/b8f2b67e-a131-4b50-9864-dc0b13c3c6ed/channel_logo_1500x1000_light.png.png',
  },
  {
    id: 'latam_naturaleza_salvaje',
    name: 'Naturaleza Salvaje (Fauna Español)',
    category: 'Documentales y Estilo de Vida · Plex FAST',
    type: 'hls',
    url: plexMx('66ccb35278822c7edc4b6e01'),
    accent: '#10b981',
    logo: 'https://provider-static.plex.tv/epg/cms/production/80f7a8a5-199f-43a8-a4e7-c678df5efd7f/Plex_NatSalv_Logo_Light.png',
  },
  {
    id: 'latam_buen_viaje',
    name: 'Buen Viaje (Turismo Español · 720p)',
    category: 'Documentales y Estilo de Vida · Plex FAST',
    type: 'hls',
    url: plexMx('666e15a3ce73ed6023b55a0f'),
    accent: '#2dd4bf',
    logo: 'https://provider-static.plex.tv/epg/cms/production/d468b64b-c6a3-427f-a5c0-331bb6478407/channel_logo_1500x1000_light.png.png',
  },
  {
    id: 'latam_mi_casa',
    name: 'Mi Casa (Hogar y Diseño · 720p)',
    category: 'Documentales y Estilo de Vida · Plex FAST',
    type: 'hls',
    url: plexMx('666e1c83d91d13cb4c8cbb71'),
    accent: '#0ea5e9',
    logo: 'https://provider-static.plex.tv/epg/cms/production/fba2f51d-9bc8-418d-ae07-14e84f6e7fc8/channel_logo_1500x1000_light.png.png',
  },
  {
    id: 'latam_mx_travel',
    name: 'México Travel TV (Turismo · 720p)',
    category: 'Documentales y Estilo de Vida · HTTPS',
    type: 'hls',
    url: 'https://5ca9af4645e15.streamlock.net/mexicotravel/videomexicotravel/playlist.m3u8',
    accent: '#fbbf24',
    logo: '',
  },
  {
    id: 'latam_el_gourmet',
    name: 'El Gourmet (Cocina LATAM · 1080p)',
    category: 'Documentales y Estilo de Vida · HTTPS',
    type: 'hls',
    url: 'https://iptv.bitred.cl/ELGOURMET_HD/index.m3u8',
    accent: '#f97316',
    logo: '',
  },
  {
    id: 'latam_13c_cultura',
    name: '13C Cultura y Viajes (Canal 13 · DPS)',
    category: 'Documentales y Estilo de Vida · DPS',
    type: 'hls',
    url: 'https://origin.dpsgo.com/ssai/event/GI-9cp_bT8KcerLpZwkuhw/master.m3u8',
    accent: '#a78bfa',
    logo: '',
  },
  {
    id: 'latam_monstruos_rio',
    name: 'Monstruos de Río (Documentales · 1080p)',
    category: 'Documentales y Estilo de Vida · Plex FAST',
    type: 'hls',
    url: plexMx('68dcb497250f81dfec9091d7'),
    accent: '#38bdf8',
    logo: 'https://provider-static.plex.tv/epg/cms/production/3e935eb3-3c68-41ee-8e2e-5b8c37a1fbf1/023_FAST-RM-latam_LOGO_1500x100-DARK-Plex.png',
  },
  {
    id: 'latam_zona_investigacion',
    name: 'Zona Investigación (Docs · 1080p)',
    category: 'Documentales y Estilo de Vida · Plex FAST',
    type: 'hls',
    url: plexMx('65f0dbeb046e6131ecc31843'),
    accent: '#f43f5e',
    logo: 'https://provider-static.plex.tv/epg/cms/production/6f05b595-1f43-4399-896a-789ab42dce75/Zone_Investigacion_-_1500X1000_PNG_w_transparent_background_Logo_for_dark___white_backgrounds_-_JuanMa_Velasquez.png',
  },

  // === 6. MÚSICA EN VIVO 24/7 ===
  {
    id: 'latam_billboard_es',
    name: 'Billboard Español TV (1080p)',
    category: 'Música 24/7 · Plex FAST',
    type: 'hls',
    url: plexMx('6a3c2c8c14e447db7984cc3a'),
    accent: '#22d3ee',
    logo: 'https://provider-static.plex.tv/epg/cms/production/88e0bf85-8b11-4d7d-b67f-5ad11e972b06/Billboard-Espanol-TV_Logo_W.png',
  },
  {
    id: 'latam_trace_latina',
    name: 'TRACE Latina (Éxitos Latinos · 1080p)',
    category: 'Música 24/7 · Plex FAST',
    type: 'hls',
    url: plexMx('63226c03e67cf9cd9011fcdf'),
    accent: '#ec4899',
    logo: 'https://provider-static.plex.tv/epg/cms/production/04b0a12e-b393-4456-9927-a48b793b623a/trace_latina_light_-_Nathan_BECKER.png',
  },
  {
    id: 'latam_lamusica_tv',
    name: 'LaMúsica TV (Videos Latinos · 1080p)',
    category: 'Música 24/7 · Roku FAST',
    type: 'hls',
    url: 'https://aka-live1050.delivery.roku.com/5cb4e8c2-38a8-4fff-a8c7-ab19e49acbd0/t2-origin/out/v1/live.m3u8',
    fallbackUrl: 'https://jmp2.uk/rok-17ee6c346f0888dbb217971516686d56.m3u8',
    accent: '#f43f5e',
    logo: 'https://images.sr.roku.com/idType/roku-trc/context/trc/id/17ee6c346f0888dbb217971516686d56/https%3A%2F%2Fimage.roku.com%2Fbh-uploads%2Fproduction%2FinfoHUDLogo%2F1748293487350_center-logo-infoHUD-260x147.png',
  },
  {
    id: 'latam_freetv_banda',
    name: 'FreeTV Banda (Regional Mexicano)',
    category: 'Música 24/7 · Plex FAST',
    type: 'hls',
    url: plexMx('623954128ed2b3b15baecb2c'),
    accent: '#10b981',
    logo: 'https://provider-static.plex.tv/epg/cms/production/324a3313-3bf5-44dc-a17a-2374ea8b6b3b/FreeTV_Banda.png',
  },
  {
    id: 'latam_exitos_momento',
    name: 'Éxitos del Momento (Pop 24/7 · 1080p)',
    category: 'Música 24/7 · Plex FAST',
    type: 'hls',
    url: plexMx('62efba6588a16bb7d6b6fb58'),
    accent: '#38bdf8',
    logo: 'https://provider-static.plex.tv/epg/cms/production/db81c10a-93cb-4966-ae48-5e3f0f741110/Exitos_Del_momento.png',
  },
  {
    id: 'latam_remember_80s',
    name: "Remember the '80s (Clásicos · 1080p)",
    category: 'Música 24/7 · Plex FAST',
    type: 'hls',
    url: plexMx('61aa9f50784a2161d3caf7fb'),
    accent: '#fbbf24',
    logo: 'https://provider-static.plex.tv/epg/cms/production/b0655223-8876-4ca6-be40-7886947328d8/remember_the_80s.png',
  },
  {
    id: 'latam_nothin_90s',
    name: "Nothin' But 90s (Clásicos · 1080p)",
    category: 'Música 24/7 · Plex FAST',
    type: 'hls',
    url: plexMx('62f13eeded056a1db9ef3d54'),
    accent: '#a855f7',
    logo: 'https://provider-static.plex.tv/epg/cms/production/d5318898-f807-4c7f-b2b4-c4173aaae1ea/Nothin_But_90s.png',
  },
  {
    id: 'latam_smooth_jazz',
    name: 'Smooth Jazz Lounge (Ambiente · 1080p)',
    category: 'Música 24/7 · Plex FAST',
    type: 'hls',
    url: plexMx('62ee784852f7d73061eec493'),
    accent: '#14b8a6',
    logo: 'https://provider-static.plex.tv/epg/cms/production/42ab39da-78b9-443f-9ba6-d6767a4db372/smooth_jazz.png',
  },
  {
    id: 'latam_13_festival',
    name: '13 Festival (Música y Conciertos · DPS)',
    category: 'Música 24/7 · DPS',
    type: 'hls',
    url: 'https://origin.dpsgo.com/ssai/event/Nftd0fM2SXasfDlRphvUsg/master.m3u8',
    accent: '#f59e0b',
    logo: '',
  },
  {
    id: 'latam_cumbia_mix',
    name: 'Cumbia Mix TV (Música Tropical)',
    category: 'Música 24/7 · HTTPS',
    type: 'hls',
    url: 'https://cloud.tvomix.com/CUMBIAMIX/index.m3u8',
    accent: '#f97316',
    logo: '',
  },
  {
    id: 'mx_conecta_music',
    name: 'Conecta TV (Videos Musicales · 720p)',
    category: 'Música 24/7 · HTTPS',
    type: 'hls',
    url: 'https://stream8.mexiserver.com:19360/conectatvx/conectatvx.m3u8',
    accent: '#8b5cf6',
    logo: 'https://i.imgur.com/qEk0QGa.png',
  },
  {
    id: 'mx_yt_lofi',
    name: 'Lofi Girl · Música Ambiente 24/7',
    category: 'Música 24/7 · YouTube',
    type: 'youtube',
    url: 'https://www.youtube.com/embed/live_stream?channel=UCSJ4gkVC6NrvII8umztf0Ow',
    accent: '#c084fc',
    logo: '',
  },

  // === 7. DEPORTES EN ESPAÑOL ===
  {
    id: 'latam_azteca_deportes',
    name: 'Azteca Deportes Network (TV Azteca)',
    category: 'Deportes LATAM · Plex FAST',
    type: 'hls',
    url: plexMx('6a4af78195c72f33f18ad29f'),
    accent: '#10b981',
    logo: 'https://provider-static.plex.tv/epg/cms/production/cd600751-74ec-4aa1-a9c7-b0dabbf87677/Az_dep_blanco.png',
  },
  {
    id: 'latam_bein_xtra_es',
    name: 'beIN SPORTS XTRA en Español (1080p)',
    category: 'Deportes LATAM · CloudFront',
    type: 'hls',
    url: 'https://dc1644a9jazgj.cloudfront.net/beIN_Sports_Xtra_Espanol.m3u8',
    accent: '#a855f7',
    logo: 'https://i.imgur.com/fW8wD5Q.png',
  },
  {
    id: 'latam_vix_ligamx',
    name: 'ViX Lo Mejor de Liga MX (1080p)',
    category: 'Deportes LATAM · Roku FAST',
    type: 'hls',
    url: 'https://aka-live1050.delivery.roku.com/025088b2-d7e3-4803-9e66-a2a0eac3c39a/t2-origin/out/v1/live.m3u8',
    fallbackUrl: 'https://jmp2.uk/rok-35633f08c98857cb9e85c91eae17c0d5.m3u8',
    accent: '#22c55e',
    logo: 'https://images.sr.roku.com/idType/roku-trc/context/trc/id/35633f08c98857cb9e85c91eae17c0d5/https%3A%2F%2Fimage.roku.com%2Fbh-uploads%2Fproduction%2FinfoHUDLogo%2F1749856192932_LoMejorDeLigaMX_HUD_ChannelLogo_260x147px.png',
  },
  {
    id: 'latam_fifa_plus',
    name: 'FIFA+ (Fútbol Internacional · 1080p)',
    category: 'Deportes LATAM · Plex FAST',
    type: 'hls',
    url: plexMx('66633339ebeb02ee8bd1597c'),
    accent: '#3b82f6',
    logo: 'https://provider-static.plex.tv/epg/cms/production/754b914b-60f2-4349-89c6-9e744f91bf9f/FIFA__Logo_Rectangle_1500x1000_WHT.png',
  },
  {
    id: 'mx_yt_claro_sports',
    name: 'Claro Sports (YouTube Live 24/7)',
    category: 'Deportes LATAM · YouTube',
    type: 'youtube',
    url: 'https://www.youtube.com/embed/live_stream?channel=UCqfCJBfrFSO4tZM1LNZTBFQ',
    accent: '#ef4444',
    logo: '',
  },
  {
    id: 'latam_lucha_plus',
    name: 'Lucha Plus (Lucha y Combate · 1080p)',
    category: 'Deportes LATAM · Plex FAST',
    type: 'hls',
    url: plexMx('67a1a8ef2358ef4dd5c3018e'),
    accent: '#f97316',
    logo: 'https://provider-static.plex.tv/epg/cms/production/e8b87f4f-ebc1-4996-b732-b70118521f61/Plex_Channel_Logo_Color_-_Juan_Miguel_Bassalik_WHT_TEXT.png',
  },
  {
    id: 'latam_aym_sports',
    name: 'AYM Sports (Deportes México · 1080p)',
    category: 'Deportes LATAM · Plex FAST',
    type: 'hls',
    url: plexMx('63f0c8c6a9c2ebc9d406dda0'),
    accent: '#14b8a6',
    logo: 'https://provider-static.plex.tv/epg/cms/production/94b95e02-4cd5-4739-bb43-cd2a26158a85/aym_sports_logo_light_-_Jordan_Warkol.png',
  },
  {
    id: 'mx_itv_deportes',
    name: 'ITV Deportes (En Vivo · Ottera)',
    category: 'Deportes LATAM · Ottera',
    type: 'hls',
    url: 'https://thm-it-roku.otteravision.com/thm/it/it.m3u8',
    accent: '#10b981',
    logo: 'https://iili.io/J1kV1Bn.png',
  },
  {
    id: 'latam_ufc_channel',
    name: 'UFC Channel (Artes Marciales)',
    category: 'Deportes LATAM · Plex FAST',
    type: 'hls',
    url: plexMx('66ccac69fdf9cd3a568ef135'),
    accent: '#f43f5e',
    logo: 'https://provider-static.plex.tv/epg/cms/production/c2e95493-6f98-4a65-be46-d17200ea068a/UFC_logo_WHT_1500x1000.png',
  },

  // === 8. INFANTIL Y ANIME EN ESPAÑOL ===
  {
    id: 'latam_clan_rtve',
    name: 'Clan RTVE (Infantil Español · 1080p)',
    category: 'Infantil y Anime · Ottera',
    type: 'hls',
    url: 'https://lge-lgla2.otteravision.com/lge/lgcla/lgcla.m3u8',
    accent: '#38bdf8',
    logo: '',
  },
  {
    id: 'latam_pitufo_tv',
    name: 'Pitufo TV (Los Pitufos en Español)',
    category: 'Infantil y Anime · Plex FAST',
    type: 'hls',
    url: plexMx('639ba57d3f4612cc150a5723'),
    accent: '#0ea5e9',
    logo: 'https://provider-static.plex.tv/epg/cms/production/352d158b-9349-41a8-a273-af1eea090ce6/pitufotv_logo_dark_-_Jordan_Warkol.png',
  },
  {
    id: 'latam_toon_goggles_es',
    name: 'Toon Goggles en Español (Caricaturas)',
    category: 'Infantil y Anime · Plex FAST',
    type: 'hls',
    url: plexMx('6041643175c115002dc51259'),
    accent: '#34d399',
    logo: 'https://provider-static.plex.tv/epg/cms/production/24926664-9f0e-4df6-ad7d-d4b1d8be9dd1/Untitled_TG_corrrect_final.png',
  },
  {
    id: 'latam_13_kids',
    name: '13 Kids (Infantil · Canal 13 DPS)',
    category: 'Infantil y Anime · DPS',
    type: 'hls',
    url: 'https://origin.dpsgo.com/ssai/event/LhHrVtyeQkKZ-Ye_xEU75g/master.m3u8',
    accent: '#facc15',
    logo: '',
  },
  {
    id: 'latam_todo_familia',
    name: 'Todo Familia (Entretenimiento Familiar · 1080p)',
    category: 'Infantil y Anime · Roku FAST',
    type: 'hls',
    url: 'https://aka-live1050.delivery.roku.com/a508447f-c6cd-4db3-af77-8aebec5f8cc4/t2-origin/out/v1/live.m3u8',
    fallbackUrl: 'https://jmp2.uk/rok-85d65e049faebe10370660d3e1cab548.m3u8',
    accent: '#fb923c',
    logo: 'https://images.sr.roku.com/idType/roku-trc/context/trc/id/85d65e049faebe10370660d3e1cab548/https%3A%2F%2Fimage.roku.com%2Fbh-uploads%2Fproduction%2FinfoHUDLogo%2F1790371430420_Todo_Familia_HUD_Logo_260_147px.png',
  },
  {
    id: 'latam_baby_einstein',
    name: 'Baby Einstein (Preescolar · Plex)',
    category: 'Infantil y Anime · Plex FAST',
    type: 'hls',
    url: plexMx('69333216ac5b3f9f53442374'),
    accent: '#fbbf24',
    logo: 'https://provider-static.plex.tv/epg/cms/production/e757f7e3-f3de-46f5-b6e0-9aa42bdb61d1/BabyEinstein_logo_1500x1000_light.png.png',
  },
  {
    id: 'latam_anime_vision',
    name: 'Anime Visión (Anime Español · Samsung FAST)',
    category: 'Infantil y Anime · Samsung FAST',
    type: 'hls',
    url: 'https://jmp2.uk/stvp-ES300029LP',
    accent: '#f97316',
    logo: '',
  },
  {
    id: 'latam_baby_shark',
    name: 'Baby Shark TV (Infantil · Samsung FAST)',
    category: 'Infantil y Anime · Samsung FAST',
    type: 'hls',
    url: 'https://jmp2.uk/stvp-ES17000065P',
    accent: '#22d3ee',
    logo: '',
  },

  // === 9. TV ABIERTA LATAM Y NOTICIAS 24/7 ===
  {
    id: 'latam_eltrece_ar',
    name: 'El Trece (Argentina · 1080p)',
    category: 'TV Abierta LATAM · HTTPS',
    type: 'hls',
    url: 'https://livetrx01.vodgc.net/eltrecetv/index.m3u8',
    accent: '#f97316',
    logo: 'https://i.imgur.com/TrgBAdA.png',
  },
  {
    id: 'latam_america_ar',
    name: 'América TV (Argentina · 720p)',
    category: 'TV Abierta LATAM · HTTPS',
    type: 'hls',
    url: 'https://prepublish.f.qaotic.net/a07/americahls-100056/playlist_720p.m3u8',
    accent: '#38bdf8',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Am%C3%A9rica_TV_%28Nuevo_logo_Junio_2020%29.png/500px-Am%C3%A9rica_TV_%28Nuevo_logo_Junio_2020%29.png',
  },
  {
    id: 'latam_latina_pe',
    name: 'Latina Noticias 24/7 (Perú · Google DAI)',
    category: 'Noticias LATAM · HTTPS',
    type: 'hls',
    url: 'https://dai.google.com/linear/hls/event/oYQGDqEGTmGdHE_fz9oLlg/master.m3u8',
    accent: '#ef4444',
    logo: 'https://assets.rudo.video/assets/latina/live/logoApi_4b43aad719f5bbf7aa2813c2199e6e3e1755620584.png',
  },
  {
    id: 'latam_teleformula',
    name: 'TeleFórmula (Noticias México · Mediastream)',
    category: 'Noticias LATAM · HTTPS',
    type: 'hls',
    url: 'https://mdstrm.com/live-stream-playlist/62f2c855f7981b5a5a2d8763.m3u8',
    accent: '#3b82f6',
    logo: '',
  },
  {
    id: 'latam_euronews_es',
    name: 'Euronews Español (Internacional · 720p)',
    category: 'Noticias LATAM · Plex FAST',
    type: 'hls',
    url: plexMx('60089d97f682a3002c34829d'),
    accent: '#0ea5e9',
    logo: 'https://provider-static.plex.tv/epg/cms/production/eea28bcc-26ea-4266-81b4-2945f334c3d9/Plex-WURL_Euronews-Logos_ES_-_astrid_collomb.png',
  },
  {
    id: 'latam_telemundo_ahora',
    name: 'Noticias Telemundo AHORA (1080p)',
    category: 'Noticias LATAM · Roku FAST',
    type: 'hls',
    url: 'https://aka-live1050.delivery.roku.com/038ffd84-d8cf-4100-8529-d59257abcf78/t2-origin/out/v1/live.m3u8',
    fallbackUrl: 'https://jmp2.uk/rok-e6f5a623c45d5757a50e602eb0591f62.m3u8',
    accent: '#ef4444',
    logo: 'https://images.sr.roku.com/idType/roku-trc/context/trc/id/e6f5a623c45d5757a50e602eb0591f62/https%3A%2F%2Fimage.roku.com%2Fbh-uploads%2Fproduction%2FinfoHUDLogo%2F1718135290274_noticias-telemundo-ahora-fclogo-72-dpi-260-x-147-260-147-roku-hud-logo-center-align-efefef-w-trans-bkgd-1.png',
  },
  {
    id: 'latam_univision_nmas',
    name: 'N+ Univision 24/7 (Noticias · 1080p)',
    category: 'Noticias LATAM · Roku FAST',
    type: 'hls',
    url: 'https://aka-live1050.delivery.roku.com/10d99635-efe0-4a99-ab00-54cbc2d95cf6/t2-origin/out/v1/live.m3u8',
    fallbackUrl: 'https://jmp2.uk/rok-5a28fbf15c135b51b3638e8bd02d6577.m3u8',
    accent: '#2563eb',
    logo: 'https://images.sr.roku.com/idType/roku-trc/context/trc/id/5a28fbf15c135b51b3638e8bd02d6577/https%3A%2F%2Fimage.roku.com%2Fbh-uploads%2Fproduction%2FinfoHUDLogo%2F1772737218229_NMasUnivision247_RokuHUD_260x147_White.png',
  },
  {
    id: 'latam_rcn_noticias',
    name: 'RCN Noticias (Colombia · 1080p)',
    category: 'Noticias LATAM · Plex FAST',
    type: 'hls',
    url: plexMx('67e6979de1de65be88aeb39f'),
    accent: '#f59e0b',
    logo: 'https://provider-static.plex.tv/epg/cms/production/078ace21-2c9e-4b63-b222-1dd0a525ad3e/RCN_NOTICIAS_BG_COLOR_n_-_JuanMa_VelasquezRDX.png',
  },
  {
    id: 'latam_c4_alerta',
    name: 'C4 en Alerta (Noticias México)',
    category: 'Noticias LATAM · Plex FAST',
    type: 'hls',
    url: plexMx('65b1568052aa31b8f64da064'),
    accent: '#fb7185',
    logo: 'https://provider-static.plex.tv/epg/cms/production/51402fbd-48ad-4307-a1be-a60c692684f6/Logotipo_C4_En_Alerta_1500x1000_for_dark_backgrounds_-_James_Stowe.png',
  },
  {
    id: 'mx_yt_forotv',
    name: 'N+ Foro TV (En Vivo 24/7)',
    category: 'Noticias LATAM · YouTube',
    type: 'youtube',
    url: 'https://www.youtube.com/embed/live_stream?channel=UCUsm-fannqOY02PNN67C0KA',
    accent: '#3b82f6',
    logo: '',
  },
  {
    id: 'mx_yt_milenio',
    name: 'Milenio Televisión (En Vivo 24/7)',
    category: 'Noticias LATAM · YouTube',
    type: 'youtube',
    url: 'https://www.youtube.com/embed/live_stream?channel=UCFxHplbcoJK9m70c4VyTIxg',
    accent: '#ef4444',
    logo: '',
  },
  {
    id: 'mx_yt_dw',
    name: 'DW Español (Noticias 24/7)',
    category: 'Noticias LATAM · YouTube',
    type: 'youtube',
    url: 'https://www.youtube.com/embed/live_stream?channel=UCT4Jg8h03dD0iN3Pb5L0PMA',
    accent: '#0ea5e9',
    logo: '',
  },
];

// === EDICIÓN ESPECIAL NAVIDAD · CANALES EN YOUTUBE VERIFICADOS EN VIVO ===
export const CHRISTMAS_YOUTUBE_CHANNELS = [
  {
    id: 'xmas_yt_jazz_cafe_live',
    name: 'Jazz Navideño Cafetería (EN VIVO 24/7 · 4K)',
    category: 'Navidad · YouTube 24/7 y Música',
    type: 'youtube',
    url: 'https://www.youtube.com/watch?v=yPW39_DCITk',
    accent: '#f59e0b',
    logo: '',
    desc: 'Transmisión continua 24/7 de jazz navideño suave y cafetería invernal 4K',
    badge: 'EN VIVO 24/7',
  },
  {
    id: 'xmas_yt_lofi_live',
    name: 'Lo-Fi Navideño con Chimenea (EN VIVO 24/7)',
    category: 'Navidad · YouTube 24/7 y Música',
    type: 'youtube',
    url: 'https://www.youtube.com/watch?v=BHnNoslqmeQ',
    accent: '#f97316',
    logo: '',
    desc: 'Radio Lo-Fi festiva 24/7 con chimenea cálida para ambiente relajado',
    badge: 'EN VIVO 24/7',
  },
  {
    id: 'xmas_yt_villancicos_es',
    name: '50 Mejores Villancicos en Español (2 Horas)',
    category: 'Navidad · YouTube 24/7 y Música',
    type: 'youtube',
    url: 'https://www.youtube.com/watch?v=X3IeSYikUV0',
    accent: '#ef4444',
    logo: '',
    desc: 'Compilación continua de clásicos navideños cantados en español',
    badge: 'ESPAÑOL · 2H',
  },
  {
    id: 'xmas_yt_musica_es',
    name: 'Música Navideña Clásica en Español (2.5 Horas)',
    category: 'Navidad · YouTube 24/7 y Música',
    type: 'youtube',
    url: 'https://www.youtube.com/watch?v=fIenGS9xOlM',
    accent: '#dc2626',
    logo: '',
    desc: 'Cascabel, Noche de Paz y temas navideños tradicionales en español',
    badge: 'ESPAÑOL · 2.5H',
  },
  {
    id: 'xmas_yt_villancicos_fuentes',
    name: 'Villancicos Tradicionales LATAM (Discos Fuentes)',
    category: 'Navidad · YouTube 24/7 y Música',
    type: 'youtube',
    url: 'https://www.youtube.com/watch?v=ZHfeXMO-pUU',
    accent: '#16a34a',
    logo: '',
    desc: 'Selección tradicional latinoamericana ideal para posadas y diciembre',
    badge: 'LATAM',
  },
  {
    id: 'xmas_yt_canticuentos',
    name: 'Villancicos Familiares Animados (1 Hora)',
    category: 'Navidad · YouTube 24/7 y Música',
    type: 'youtube',
    url: 'https://www.youtube.com/watch?v=JhfrZByjU78',
    accent: '#22c55e',
    logo: '',
    desc: 'Mi Burrito Sabanero, Los Peces en el Río y clásicos animados en español',
    badge: 'FAMILIAR',
  },
  {
    id: 'xmas_yt_snowflake_cafe',
    name: 'The Snowflake Café · Jazz y Chimenea 4K',
    category: 'Navidad · YouTube 24/7 y Música',
    type: 'youtube',
    url: 'https://www.youtube.com/watch?v=Fq2gWRE4vi8',
    accent: '#fbbf24',
    logo: '',
    desc: 'Cafetería navideña en 4K con jazz instrumental y fuego de chimenea',
    badge: 'CAFÉ 4K',
  },
  {
    id: 'xmas_yt_sepia_cabin',
    name: 'Cabaña Nevada · Jazz y Fuego (Sepia Café)',
    category: 'Navidad · YouTube 24/7 y Música',
    type: 'youtube',
    url: 'https://www.youtube.com/watch?v=ptczS2TJs98',
    accent: '#d97706',
    logo: '',
    desc: 'Cabaña acogedora nevada con piano jazz suave y chimenea encendida',
    badge: 'JAZZ CAFÉ',
  },
  {
    id: 'xmas_yt_chimenea_3h',
    name: 'Chimenea Navideña 4K · Fuego, Nieve y Música (3h)',
    category: 'Navidad · YouTube 24/7 y Música',
    type: 'youtube',
    url: 'https://www.youtube.com/watch?v=P7ulGeiLvfc',
    accent: '#ea580c',
    logo: '',
    desc: '3 horas de chimenea navideña en 4K con música instrumental tranquila',
    badge: '4K · 3H',
  },
  {
    id: 'xmas_yt_chimenea_lena',
    name: 'Chimenea 4K Sonido Real de Leña (Sin Música)',
    category: 'Navidad · YouTube 24/7 y Música',
    type: 'youtube',
    url: 'https://www.youtube.com/watch?v=k7DcS4bj9FE',
    accent: '#f59e0b',
    logo: '',
    desc: 'Solo fuego crepitante en 4K, ideal si ya tienes música ambiental en tu local',
    badge: 'SOLO FUEGO',
  },
];

// === EDICIÓN ESPECIAL NAVIDAD · CANALES DE VIDEO NAVIDEÑO CON IA (4K VERIFICADOS) ===
export const CHRISTMAS_AI_CHANNELS = [
  {
    id: 'xmas_ai_cafe_fantasy',
    name: 'IA · Cafetería Navideña Fantástica 4K (AI Fantasy)',
    category: 'Navidad con IA · Videos 4K',
    type: 'youtube',
    url: 'https://www.youtube.com/watch?v=HDdfa9uRZzs',
    accent: '#f59e0b',
    logo: '',
    desc: 'Escena mágica generada con IA de cafetería invernal nevada en 4K',
    badge: 'IA · CAFÉ 4K',
  },
  {
    id: 'xmas_ai_cafe_8h',
    name: 'IA · Café Navideño Ventana Nevada y Fuego (8h · 4K)',
    category: 'Navidad con IA · Videos 4K',
    type: 'youtube',
    url: 'https://www.youtube.com/watch?v=3gLoi03XlBU',
    accent: '#eab308',
    logo: '',
    desc: '8 horas continuas de cafetería navideña visualizada con IA y sonido suave de café',
    badge: 'IA · 8 HORAS',
  },
  {
    id: 'xmas_ai_cafe_market',
    name: 'IA · Cafetería con Vista al Mercado Navideño 4K',
    category: 'Navidad con IA · Videos 4K',
    type: 'youtube',
    url: 'https://www.youtube.com/watch?v=rUYoAeZl9Xo',
    accent: '#fb923c',
    logo: '',
    desc: 'Ventanal de café con vista a un mercado navideño nevado europeo en 4K',
    badge: 'IA · MERCADO',
  },
  {
    id: 'xmas_ai_cafe_jazz',
    name: 'IA · Café Nevado con Jazz Suave Navideño 4K',
    category: 'Navidad con IA · Videos 4K',
    type: 'youtube',
    url: 'https://www.youtube.com/watch?v=CWoYGRG-1CY',
    accent: '#fbbf24',
    logo: '',
    desc: 'Estética IA cinematográfica de cafetería navideña acompañada de jazz instrumental',
    badge: 'IA · JAZZ 4K',
  },
  {
    id: 'xmas_ai_village_8h',
    name: 'IA · Villa Navideña Mágica Nevada (8h · Fondo 4K)',
    category: 'Navidad con IA · Videos 4K',
    type: 'youtube',
    url: 'https://www.youtube.com/watch?v=ACcB6kSIWHE',
    accent: '#38bdf8',
    logo: '',
    desc: 'Aldea navideña generada con IA con cabañas iluminadas y nevada continua de 8h',
    badge: 'IA · 8 HORAS',
  },
  {
    id: 'xmas_ai_village_3h',
    name: 'IA · Aldea Navideña con Luces y Nieve 4K (3h)',
    category: 'Navidad con IA · Videos 4K',
    type: 'youtube',
    url: 'https://www.youtube.com/watch?v=7LKm72E6YmQ',
    accent: '#60a5fa',
    logo: '',
    desc: 'Noche mágica en villa navideña iluminada generada con IA (3 horas 4K)',
    badge: 'IA · VILLA 4K',
  },
  {
    id: 'xmas_ai_wonderland',
    name: 'IA · Winter Wonderland Cinematográfico 4K',
    category: 'Navidad con IA · Videos 4K',
    type: 'youtube',
    url: 'https://www.youtube.com/watch?v=iEsPSlrtTz0',
    accent: '#a78bfa',
    logo: '',
    desc: 'Recorrido cinematográfico invernal hiperrealista creado con IA generativa',
    badge: 'IA · CINEMA',
  },
  {
    id: 'xmas_ai_cinema_marathon',
    name: 'IA · Maratón Cine Fantástico Navideño 4K (6 Cortos)',
    category: 'Navidad con IA · Videos 4K',
    type: 'youtube',
    url: 'https://www.youtube.com/watch?v=QiDfStoCW_0&playlist=QiDfStoCW_0,XaS-LH5Lz5c,ndxCOYj4G30,l75nt2ZcgL8,gf8ZEO2x018,mGnkGF-QZFY',
    accent: '#ec4899',
    logo: '',
    desc: 'Reproduce en bucle 6 cortometrajes navideños 4K creados con Midjourney, Veo e IA',
    badge: 'IA · 6 CORTOS',
  },
  {
    id: 'xmas_ai_wonderglass',
    name: 'IA · Wonderglass — Corto Navideño 4K (AIris)',
    category: 'Navidad con IA · Videos 4K',
    type: 'youtube',
    url: 'https://www.youtube.com/watch?v=QiDfStoCW_0',
    accent: '#c084fc',
    logo: '',
    desc: 'Cortometraje emotivo de fantasía navideña creado 100% con video IA en 4K',
    badge: 'IA · CORTO 4K',
  },
  {
    id: 'xmas_ai_santa_adventure',
    name: 'IA · Aventura Global de Santa Claus (Cine IA 4K)',
    category: 'Navidad con IA · Videos 4K',
    type: 'youtube',
    url: 'https://www.youtube.com/watch?v=gf8ZEO2x018',
    accent: '#ef4444',
    logo: '',
    desc: 'Corto cinematográfico IA 4K siguiendo a Santa Claus alrededor del mundo',
    badge: 'IA · SANTA 4K',
  },
  {
    id: 'xmas_ai_santa_kingdom',
    name: 'IA · Santa y el Reino de Juguetes (Película IA)',
    category: 'Navidad con IA · Videos 4K',
    type: 'youtube',
    url: 'https://www.youtube.com/watch?v=eP5zQJZpv2g',
    accent: '#22c55e',
    logo: '',
    desc: 'Película animada navideña hecha con IA ideal para familias y niños',
    badge: 'IA · PELÍCULA',
  },
  {
    id: 'xmas_ai_3d_wonderland',
    name: 'IA / 3D · Mundo Mágico Navideño 4K HDR',
    category: 'Navidad con IA · Videos 4K',
    type: 'youtube',
    url: 'https://www.youtube.com/watch?v=KyHK7jZF7lk',
    accent: '#f43f5e',
    logo: '',
    desc: 'Viaje visual 3D/IA en 4K HDR lleno de árboles iluminados y magia navideña',
    badge: 'IA · 4K HDR',
  },
];

export const CHRISTMAS_ALL_CHANNELS = [
  ...CHRISTMAS_AI_CHANNELS,
  ...CHRISTMAS_YOUTUBE_CHANNELS,
];

// Append all 22 live-verified Christmas YouTube & AI channels into the built-in pack
VERIFIED_MX_CHANNELS.push(...CHRISTMAS_ALL_CHANNELS);

export function mergeChristmasChannelsIntoList(currentChannels = []) {
  const existing = Array.isArray(currentChannels) ? [...currentChannels] : [];
  const seenIds = new Set(existing.map((c) => c?.id).filter(Boolean));
  const seenUrls = new Set(existing.map((c) => (c?.url || '').trim()).filter(Boolean));
  let addedCount = 0;
  for (const ch of CHRISTMAS_ALL_CHANNELS) {
    const cleanUrl = (ch.url || '').trim();
    if (seenIds.has(ch.id) || (cleanUrl && seenUrls.has(cleanUrl))) continue;
    existing.push(structuredClone(ch));
    seenIds.add(ch.id);
    if (cleanUrl) seenUrls.add(cleanUrl);
    addedCount += 1;
  }
  return { channels: existing, addedCount };
}

export const DEFAULT_CONFIG = {
  version: 6,
  businessName: 'NEXORA STUDIO',
  tagline: 'Tu pantalla, tu espacio',
  city: 'Ciudad de México',
  wifiName: 'WiFi_Clientes_5G',
  wifiPassword: 'Bienvenido2026',
  accent: 'navidad',
  wallpaperId: 'navidad-chimenea',
  customWallpaperMediaId: '',
  customWallpaperUrl: '',
  logoMediaId: '',
  logoUrl: '',

  // Special Christmas Edition (Edición Especial Navidad — toggleable anytime in 1 click!)
  christmasModeEnabled: true,
  christmasThemeStyle: 'cafe-navidad', // 'cafe-navidad' | 'clasico-rojo' | 'villa-nevada' | 'minimal-nieve'
  christmasSnowIntensity: 'soft', // 'off' | 'soft' | 'normal' | 'heavy'
  christmasShowLights: true,
  christmasShowGreeting: true,
  christmasGreetingText: '¡Feliz Navidad!',
  christmasShowCornerDecor: true,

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
  layout: 'tv-only',
  splitRatio: 68,
  pipCorner: 'bottom-right',
  showTopBar: true,
  topBarStyle: 'cafe-minimal', // 'cafe-minimal' (transparent modern café header) | 'studio-full' (classic full controls)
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

  // Ultra Modern Floating Gallery & Collage Widget with Samsung Smart Hub animations
  galleryWidgetEnabled: false,
  galleryWidgetLayout: 'samsung-dock', // 'single' | 'samsung-dock' | 'bento-hero' | 'mosaic-2x2' | 'polaroid-fan' | 'vertical-stack'
  galleryWidgetPosition: 'bottom-left', // 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center'
  galleryWidgetCenterOffset: 0, // 0% (corner) -> 100% (pulled progressively closer to center)
  galleryWidgetSizePx: 320, // 110px -> 880px (+520px beyond previous 360px cap!)
  galleryWidgetRadiusPx: 22, // 0px -> 56px rounded corners on cards & images
  galleryWidgetSamsungAnim: 'samsung-hub', // 'samsung-hub' | 'samsung-wave' | 'samsung-pop' | 'float-zen' | 'none'
  galleryWidgetImageFit: 'contain', // 'contain' (transparent PNGs full) | 'cover' (edge-to-edge collage photos)
  galleryWidgetOpacity: 88,
  galleryWidgetDurationSec: 6,
  galleryWidgetTransition: 'fade', // 'fade' | 'slide' | 'zoom' | 'flip'
  galleryWidgetTransparentBg: true,
  galleryUsbAutoSyncOnStart: true, // Auto-load new images from USB:/NexoraTV/galeria on app startup (zero duplicates!)
  galleryUsbFolder: 'NexoraTV/galeria',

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

// Broken stock Pluto TV URLs (blocked by Access-Control-Allow-Origin: http://pluto.tv)
// plus legacy Plex Cine en Español whose media segments lacked CORS headers.
const LEGACY_BROKEN_URLS = new Set([
  'https://epg.provider.plex.tv/library/parts/608049aefa2b8ae93c2c3a63-64e6e46f27a915f9b5184e9a/?X-Plex-Token=FKyDY_4y8XADDmkhxVvK',
]);

const PLUTO_REPLACEMENT_ACTIVE_MAP = {
  latam_comedy_central: 'latam_vix_jajaja',
  latam_cinepolis: 'latam_vix_cine_club',
  latam_pluto_cine_estelar: 'latam_freetv_estelar',
  latam_pluto_cine_accion: 'latam_runtime_accion',
  latam_pluto_cine_comedia: 'latam_runtime_comedia',
  latam_pluto_cine_familia: 'latam_runtime_familia',
  latam_pluto_mexicana: 'latam_pelimex',
  latam_plex_cine_espanol: 'latam_todo_cine',
  latam_shark_tank_mx: 'latam_survivor_mx',
  latam_la_ninera: 'latam_mr_bean',
  latam_mi_bella_genio: 'latam_13_humor',
  latam_csi_miami: 'latam_amc_es',
  latam_series_latinas: 'latam_emocion_atres',
  latam_novelas_mx: 'latam_corazon_azteca',
  latam_kdrama: 'latam_kanal_d',
  latam_pluto_naturaleza: 'latam_naturaleza_salvaje',
  latam_smithsonian: 'latam_zona_investigacion',
  latam_pluto_docs: 'latam_monstruos_rio',
  latam_hermanos_obra: 'latam_mi_casa',
  latam_tastemade_travel: 'latam_buen_viaje',
  latam_mtv_flow_latino: 'latam_trace_latina',
  latam_regional_mx: 'latam_freetv_banda',
  latam_pop_mx_80s: 'latam_remember_80s',
  latam_mtv_biggest_pop: 'latam_exitos_momento',
  latam_mtv_classic: 'latam_nothin_90s',
  latam_conciertos_stingray: 'latam_13_festival',
  latam_claro_sports_fast: 'mx_yt_claro_sports',
  latam_pluto_futbol: 'latam_vix_ligamx',
  latam_redbull_tv: 'latam_ufc_channel',
  latam_bob_esponja: 'latam_clan_rtve',
  latam_reino_infantil: 'latam_baby_shark',
  latam_nick_clasico: 'latam_pitufo_tv',
  latam_pokemon: 'latam_anime_vision',
  latam_naruto: 'latam_anime_vision',
};

export function isBlockedPlutoUrl(url = '') {
  const clean = (url || '').trim();
  if (!clean) return false;
  return /:\/\/jmp2\.uk\/plu-|pluto\.tv\//i.test(clean) || LEGACY_BROKEN_URLS.has(clean);
}

export function upgradeChannelsToVerifiedPack(currentChannels = [], currentActiveId = '') {
  const verifiedById = new Map(VERIFIED_MX_CHANNELS.map((c) => [c.id, c]));
  let removedBroken = 0;

  // 1. Keep every non-Pluto channel; if a stock channel ID now has an updated working source
  //    (e.g. latam_masterchef_mx moved from Pluto -> Plex, latam_teleformula -> Mediastream),
  //    upgrade it in place! Remove stock Pluto channels that no longer exist.
  const upgradedExisting = [];
  const seenIds = new Set();
  const seenUrls = new Set();

  for (const ch of currentChannels) {
    if (!ch) continue;
    const isBroken = isBlockedPlutoUrl(ch.url);
    const replacement = verifiedById.get(ch.id);

    if (isBroken) {
      removedBroken += 1;
      if (replacement && !seenIds.has(replacement.id)) {
        upgradedExisting.push(structuredClone(replacement));
        seenIds.add(replacement.id);
        seenUrls.add((replacement.url || '').trim());
      }
      continue;
    }

    // Also upgrade stock verified channels that gained a fallbackUrl or updated logo/category
    if (replacement && (ch.url || '').trim() === (replacement.url || '').trim()) {
      const merged = { ...structuredClone(replacement), ...ch, fallbackUrl: replacement.fallbackUrl || ch.fallbackUrl };
      upgradedExisting.push(merged);
      seenIds.add(merged.id);
      if (merged.url) seenUrls.add(merged.url.trim());
    } else {
      upgradedExisting.push(ch);
      if (ch.id) seenIds.add(ch.id);
      if (ch.url) seenUrls.add(ch.url.trim());
    }
  }

  // 2. Append any newly verified multi-provider channels not yet in the list
  let addedCount = 0;
  for (const ch of VERIFIED_MX_CHANNELS) {
    const cleanUrl = (ch.url || '').trim();
    if (seenIds.has(ch.id) || (cleanUrl && seenUrls.has(cleanUrl))) continue;
    upgradedExisting.push(structuredClone(ch));
    seenIds.add(ch.id);
    if (cleanUrl) seenUrls.add(cleanUrl);
    addedCount += 1;
  }

  // 3. Ensure activeChannelId points to a live, working channel
  let nextActiveId = currentActiveId;
  if (nextActiveId && !upgradedExisting.some((c) => c.id === nextActiveId)) {
    const mapped = PLUTO_REPLACEMENT_ACTIVE_MAP[nextActiveId];
    if (mapped && upgradedExisting.some((c) => c.id === mapped)) {
      nextActiveId = mapped;
    } else {
      nextActiveId = upgradedExisting[0]?.id || 'mx_imagen_tv';
    }
  }

  return {
    channels: upgradedExisting,
    activeChannelId: nextActiveId || upgradedExisting[0]?.id || 'mx_imagen_tv',
    removedBroken,
    addedCount,
  };
}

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
      const userCustom = nextChannels.filter(
        (c) => !LEGACY_STARTER_IDS.has(c.id) && !isBlockedPlutoUrl(c.url)
      );
      nextChannels = [...userCustom, ...structuredClone(VERIFIED_MX_CHANNELS)];
      if (!nextActiveChannelId || LEGACY_STARTER_IDS.has(nextActiveChannelId)) {
        nextActiveChannelId = 'mx_imagen_tv';
      }
    } else if (parsed.version < 4) {
      // Non-destructive v4 upgrade: automatically replaces CORS-blocked Pluto TV URLs
      // with live-verified multi-provider LATAM sources (Plex, Roku/ViX, Amagi, Wurl,
      // Mediastream, Ottera, CloudFront, DPS) while preserving 100% of custom channels!
      const upgraded = upgradeChannelsToVerifiedPack(nextChannels, nextActiveChannelId);
      nextChannels = upgraded.channels;
      nextActiveChannelId = upgraded.activeChannelId;
    }

    // v6 Special Christmas Edition: non-destructively append the 22 verified YouTube & AI Christmas channels
    // so existing installs & themes immediately see them without losing any custom channels!
    if (!parsed.version || parsed.version < 6) {
      const mergedXmas = mergeChristmasChannelsIntoList(nextChannels);
      nextChannels = mergedXmas.channels;
    }

    // v5 startup scene preference: upgrade legacy factory default 'l-bar' to 'tv-only' once;
    // users can still switch back to any layout afterwards and it persists cleanly.
    const nextLayout =
      (!parsed.version || parsed.version < 5) && (!parsed.layout || parsed.layout === 'l-bar')
        ? 'tv-only'
        : parsed.layout || DEFAULT_CONFIG.layout;

    return {
      ...structuredClone(DEFAULT_CONFIG),
      ...parsed,
      version: DEFAULT_CONFIG.version,
      layout: nextLayout,
      topBarStyle: parsed.topBarStyle || DEFAULT_CONFIG.topBarStyle,
      christmasModeEnabled:
        parsed.christmasModeEnabled !== undefined
          ? Boolean(parsed.christmasModeEnabled)
          : DEFAULT_CONFIG.christmasModeEnabled,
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
