-- Initial schema for Nexora Studio TV (Screens, Entertainment Channels, and Commercial Promos)

CREATE TABLE screens (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  business_name TEXT NOT NULL DEFAULT 'NEXORA STUDIO',
  tagline TEXT NOT NULL DEFAULT 'Tu pantalla, tu espacio',
  city TEXT NOT NULL DEFAULT 'Ciudad de México',
  wifi_name TEXT NOT NULL DEFAULT 'WiFi_Clientes_5G',
  wifi_password TEXT NOT NULL DEFAULT '',
  accent TEXT NOT NULL DEFAULT 'cyan',
  wallpaper_id TEXT NOT NULL DEFAULT 'alpine-dusk',
  custom_wallpaper_url TEXT NOT NULL DEFAULT '',
  logo_url TEXT NOT NULL DEFAULT '',
  clock_24h BOOLEAN NOT NULL DEFAULT FALSE,
  performance_mode BOOLEAN NOT NULL DEFAULT FALSE,
  layout TEXT NOT NULL DEFAULT 'l-bar',
  split_ratio INTEGER NOT NULL DEFAULT 68,
  pip_corner TEXT NOT NULL DEFAULT 'bottom-right',
  show_top_bar BOOLEAN NOT NULL DEFAULT TRUE,
  show_ticker BOOLEAN NOT NULL DEFAULT TRUE,
  ticker_speed INTEGER NOT NULL DEFAULT 34,
  ticker_messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  audio_mode TEXT NOT NULL DEFAULT 'tv',
  takeover_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  takeover_interval_min INTEGER NOT NULL DEFAULT 10,
  takeover_duration_sec INTEGER NOT NULL DEFAULT 25,
  active_channel_key TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE channels (
  id SERIAL PRIMARY KEY,
  screen_id INTEGER NOT NULL REFERENCES screens(id) ON DELETE CASCADE,
  channel_key TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'TV Abierta',
  source_type TEXT NOT NULL DEFAULT 'hls',
  url TEXT NOT NULL,
  logo TEXT NOT NULL DEFAULT '',
  accent TEXT NOT NULL DEFAULT '#22d3ee',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (screen_id, channel_key)
);

CREATE TABLE promos (
  id SERIAL PRIMARY KEY,
  screen_id INTEGER NOT NULL REFERENCES screens(id) ON DELETE CASCADE,
  promo_key TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'card',
  title TEXT NOT NULL DEFAULT '',
  badge TEXT NOT NULL DEFAULT '',
  highlight TEXT NOT NULL DEFAULT '',
  subtitle TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL DEFAULT '',
  qr_mode TEXT NOT NULL DEFAULT '',
  qr_text TEXT NOT NULL DEFAULT '',
  qr_label TEXT NOT NULL DEFAULT '',
  gradient TEXT NOT NULL DEFAULT '',
  fit TEXT NOT NULL DEFAULT 'cover',
  duration_sec INTEGER NOT NULL DEFAULT 12,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (screen_id, promo_key)
);

CREATE INDEX idx_channels_screen_order ON channels (screen_id, sort_order, id);
CREATE INDEX idx_promos_screen_order ON promos (screen_id, sort_order, id);
