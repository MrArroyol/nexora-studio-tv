-- Seed default commercial screen profile ("principal") with starter multi-source channels and QR promos

INSERT INTO screens (
  slug,
  business_name,
  tagline,
  city,
  wifi_name,
  wifi_password,
  layout,
  ticker_messages,
  active_channel_key
)
VALUES (
  'principal',
  'NEXORA STUDIO',
  'Tu pantalla, tu espacio',
  'Ciudad de México',
  'WiFi_Clientes_5G',
  'Bienvenido2026',
  'l-bar',
  '[
    "¡Bienvenidos! Conéctate gratis a nuestra red Wi-Fi_Clientes_5G",
    "Promoción del día: pregunta por nuestros combos especiales",
    "Escanea el código QR en pantalla para ver promociones y menú actualizado"
  ]'::jsonb,
  'ch_hls_demo'
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO channels (screen_id, channel_key, name, category, source_type, url, accent, sort_order)
SELECT s.id, v.channel_key, v.name, v.category, v.source_type, v.url, v.accent, v.sort_order
FROM screens s
CROSS JOIN (
  VALUES
    ('ch_hls_demo', 'Señal HD en Vivo (Demo HLS)', 'TV Abierta / HLS', 'hls', 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', '#22d3ee', 0),
    ('ch_yt_dw', 'DW Español · Noticias 24/7', 'TV Abierta / Noticias', 'youtube', 'https://www.youtube.com/watch?v=r65_fA7A7oI', '#38bdf8', 1),
    ('ch_yt_lofi', 'Música Ambiente · Lo-Fi 24/7', 'Música / Ambiente', 'youtube', 'https://www.youtube.com/watch?v=jfKfPfyJRdk', '#a78bfa', 2),
    ('ch_video_sample', 'Video Promocional / Cine Demo', 'Video Directo MP4', 'video', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', '#f472b6', 3),
    ('ch_radio_demo', 'Radio Chill · Modo Ambiente', 'Radio / Audio', 'audio', 'https://ice1.somafm.com/groovesalad-128-mp3', '#fbbf24', 4)
) AS v(channel_key, name, category, source_type, url, accent, sort_order)
WHERE s.slug = 'principal'
ON CONFLICT (screen_id, channel_key) DO NOTHING;

INSERT INTO promos (
  screen_id, promo_key, kind, title, badge, highlight, subtitle,
  qr_mode, qr_text, qr_label, gradient, duration_sec, enabled, sort_order
)
SELECT s.id, v.promo_key, v.kind, v.title, v.badge, v.highlight, v.subtitle,
       v.qr_mode, v.qr_text, v.qr_label, v.gradient, v.duration_sec, TRUE, v.sort_order
FROM screens s
CROSS JOIN (
  VALUES
    (
      'promo_card_offer', 'card', 'OFERTA ESPECIAL DE HOY', 'PROMOCIÓN ACTIVA', '2 × 1',
      'Válido hoy en productos seleccionados. ¡Pregunta en barra o escanea el QR!',
      '', 'https://nexoratv.app', 'Escanea nuestro catálogo',
      'linear-gradient(155deg, #0c2340 0%, #0b3a4a 48%, #071322 100%)', 12, 0
    ),
    (
      'promo_card_wifi', 'card', 'WI-FI GRATIS', 'CONEXIÓN CLIENTES', '5G',
      'Escanea el código QR con la cámara de tu celular para conectarte automáticamente.',
      'wifi', '', 'Conexión automática Wi-Fi',
      'linear-gradient(155deg, #0b2b26 0%, #0f3b3e 50%, #07121b 100%)', 10, 1
    )
) AS v(promo_key, kind, title, badge, highlight, subtitle, qr_mode, qr_text, qr_label, gradient, duration_sec, sort_order)
WHERE s.slug = 'principal'
ON CONFLICT (screen_id, promo_key) DO NOTHING;
