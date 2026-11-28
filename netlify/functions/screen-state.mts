import type { Config } from "@netlify/functions";
import { getDatabase } from "@netlify/database";

const db = getDatabase();

function sanitizeSlug(raw: string | null | undefined): string {
  const clean = (raw ?? "principal")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "");
  return clean || "principal";
}

function mapScreenRowToConfig(screen: any, channels: any[], promos: any[]) {
  return {
    businessName: screen.business_name,
    tagline: screen.tagline,
    city: screen.city,
    wifiName: screen.wifi_name,
    wifiPassword: screen.wifi_password,
    accent: screen.accent,
    wallpaperId: screen.wallpaper_id,
    customWallpaperUrl: screen.custom_wallpaper_url || "",
    logoUrl: screen.logo_url || "",
    clock24h: Boolean(screen.clock_24h),
    performanceMode: Boolean(screen.performance_mode),
    layout: screen.layout,
    splitRatio: Number(screen.split_ratio) || 68,
    pipCorner: screen.pip_corner,
    showTopBar: Boolean(screen.show_top_bar),
    showTicker: Boolean(screen.show_ticker),
    tickerSpeed: Number(screen.ticker_speed) || 34,
    tickerMessages: Array.isArray(screen.ticker_messages) ? screen.ticker_messages : [],
    audioMode: screen.audio_mode,
    takeoverEnabled: Boolean(screen.takeover_enabled),
    takeoverIntervalMin: Number(screen.takeover_interval_min) || 10,
    takeoverDurationSec: Number(screen.takeover_duration_sec) || 25,
    activeChannelId: screen.active_channel_key || channels[0]?.channel_key || "",
    channels: channels.map((ch) => ({
      id: ch.channel_key,
      dbId: ch.id,
      name: ch.name,
      category: ch.category,
      type: ch.source_type,
      url: ch.url,
      logo: ch.logo || "",
      accent: ch.accent || "#22d3ee",
    })),
    promos: promos.map((p) => ({
      id: p.promo_key,
      dbId: p.id,
      kind: p.kind,
      title: p.title || "",
      badge: p.badge || "",
      highlight: p.highlight || "",
      subtitle: p.subtitle || "",
      url: p.url || "",
      qrMode: p.qr_mode || undefined,
      qrText: p.qr_text || "",
      qrLabel: p.qr_label || "",
      gradient: p.gradient || "",
      fit: p.fit || "cover",
      durationSec: Number(p.duration_sec) || 12,
      enabled: Boolean(p.enabled),
    })),
  };
}

export default async (req: Request) => {
  try {
    if (req.method === "GET") {
      const url = new URL(req.url);
      const slug = sanitizeSlug(url.searchParams.get("slug"));

      const [screen] = await db.sql`
        SELECT * FROM screens WHERE slug = ${slug} LIMIT 1
      `;
      const allScreens = await db.sql<{ slug: string; business_name: string; updated_at: string }>`
        SELECT slug, business_name, updated_at FROM screens ORDER BY updated_at DESC
      `;

      if (!screen) {
        return Response.json(
          { ok: false, found: false, slug, availableScreens: allScreens },
          { status: 404, headers: { "cache-control": "no-store" } }
        );
      }

      const channels = await db.sql`
        SELECT * FROM channels
        WHERE screen_id = ${screen.id}
        ORDER BY sort_order ASC, id ASC
      `;

      const promos = await db.sql`
        SELECT * FROM promos
        WHERE screen_id = ${screen.id}
        ORDER BY sort_order ASC, id ASC
      `;

      return Response.json(
        {
          ok: true,
          found: true,
          slug,
          updatedAt: screen.updated_at,
          availableScreens: allScreens,
          config: mapScreenRowToConfig(screen, channels, promos),
        },
        { headers: { "cache-control": "no-store" } }
      );
    }

    if (req.method === "PUT") {
      const body = await req.json();
      const slug = sanitizeSlug(body?.slug);
      const cfg = body?.config;

      if (!cfg || typeof cfg !== "object") {
        return Response.json(
          { ok: false, error: "Falta el objeto config en el cuerpo de la solicitud." },
          { status: 400 }
        );
      }

      const rawChannels = Array.isArray(cfg.channels) ? cfg.channels : [];
      const rawPromos = Array.isArray(cfg.promos) ? cfg.promos : [];

      const syncableChannels = rawChannels.filter(
        (c: any) => c && typeof c.url === "string" && c.url.trim().length > 0
      );
      const syncablePromos = rawPromos.filter(
        (p: any) => p && (p.kind === "card" || (typeof p.url === "string" && p.url.trim().length > 0))
      );
      const skippedLocalMedia =
        (rawChannels.length - syncableChannels.length) +
        (rawPromos.length - syncablePromos.length);

      const tickerMessages = Array.isArray(cfg.tickerMessages)
        ? cfg.tickerMessages.map((m: unknown) => String(m ?? ""))
        : [];

      const client = await db.pool.connect();
      try {
        await client.query("BEGIN");

        const screenRes = await client.query(
          `INSERT INTO screens (
            slug, business_name, tagline, city, wifi_name, wifi_password,
            accent, wallpaper_id, custom_wallpaper_url, logo_url,
            clock_24h, performance_mode, layout, split_ratio, pip_corner,
            show_top_bar, show_ticker, ticker_speed, ticker_messages,
            audio_mode, takeover_enabled, takeover_interval_min,
            takeover_duration_sec, active_channel_key, updated_at
          ) VALUES (
            $1, $2, $3, $4, $5, $6,
            $7, $8, $9, $10,
            $11, $12, $13, $14, $15,
            $16, $17, $18, $19::jsonb,
            $20, $21, $22,
            $23, $24, NOW()
          )
          ON CONFLICT (slug) DO UPDATE SET
            business_name = EXCLUDED.business_name,
            tagline = EXCLUDED.tagline,
            city = EXCLUDED.city,
            wifi_name = EXCLUDED.wifi_name,
            wifi_password = EXCLUDED.wifi_password,
            accent = EXCLUDED.accent,
            wallpaper_id = EXCLUDED.wallpaper_id,
            custom_wallpaper_url = EXCLUDED.custom_wallpaper_url,
            logo_url = EXCLUDED.logo_url,
            clock_24h = EXCLUDED.clock_24h,
            performance_mode = EXCLUDED.performance_mode,
            layout = EXCLUDED.layout,
            split_ratio = EXCLUDED.split_ratio,
            pip_corner = EXCLUDED.pip_corner,
            show_top_bar = EXCLUDED.show_top_bar,
            show_ticker = EXCLUDED.show_ticker,
            ticker_speed = EXCLUDED.ticker_speed,
            ticker_messages = EXCLUDED.ticker_messages,
            audio_mode = EXCLUDED.audio_mode,
            takeover_enabled = EXCLUDED.takeover_enabled,
            takeover_interval_min = EXCLUDED.takeover_interval_min,
            takeover_duration_sec = EXCLUDED.takeover_duration_sec,
            active_channel_key = EXCLUDED.active_channel_key,
            updated_at = NOW()
          RETURNING id, updated_at`,
          [
            slug,
            String(cfg.businessName ?? "NEXORA STUDIO"),
            String(cfg.tagline ?? "Tu pantalla, tu espacio"),
            String(cfg.city ?? "Ciudad de México"),
            String(cfg.wifiName ?? ""),
            String(cfg.wifiPassword ?? ""),
            String(cfg.accent ?? "cyan"),
            String(cfg.wallpaperId ?? "alpine-dusk"),
            String(cfg.customWallpaperUrl ?? ""),
            String(cfg.logoUrl ?? ""),
            Boolean(cfg.clock24h),
            Boolean(cfg.performanceMode),
            String(cfg.layout ?? "l-bar"),
            Math.min(78, Math.max(55, Number(cfg.splitRatio) || 68)),
            String(cfg.pipCorner ?? "bottom-right"),
            cfg.showTopBar !== false,
            cfg.showTicker !== false,
            Math.max(12, Number(cfg.tickerSpeed) || 34),
            JSON.stringify(tickerMessages),
            String(cfg.audioMode ?? "tv"),
            Boolean(cfg.takeoverEnabled),
            Math.max(1, Number(cfg.takeoverIntervalMin) || 10),
            Math.max(5, Number(cfg.takeoverDurationSec) || 25),
            String(cfg.activeChannelId ?? ""),
          ]
        );

        const screenId = screenRes.rows[0].id;
        const updatedAt = screenRes.rows[0].updated_at;

        await client.query("DELETE FROM channels WHERE screen_id = $1", [screenId]);
        for (let i = 0; i < syncableChannels.length; i += 1) {
          const ch = syncableChannels[i];
          await client.query(
            `INSERT INTO channels (
              screen_id, channel_key, name, category, source_type, url, logo, accent, sort_order
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
            [
              screenId,
              String(ch.id || `ch_${i}`),
              String(ch.name || `Canal ${i + 1}`),
              String(ch.category || "TV Abierta"),
              String(ch.type || "hls"),
              String(ch.url).trim(),
              String(ch.logo || ""),
              String(ch.accent || "#22d3ee"),
              i,
            ]
          );
        }

        await client.query("DELETE FROM promos WHERE screen_id = $1", [screenId]);
        for (let i = 0; i < syncablePromos.length; i += 1) {
          const p = syncablePromos[i];
          await client.query(
            `INSERT INTO promos (
              screen_id, promo_key, kind, title, badge, highlight, subtitle,
              url, qr_mode, qr_text, qr_label, gradient, fit, duration_sec, enabled, sort_order
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
            [
              screenId,
              String(p.id || `promo_${i}`),
              String(p.kind || "card"),
              String(p.title || ""),
              String(p.badge || ""),
              String(p.highlight || ""),
              String(p.subtitle || ""),
              String(p.url || ""),
              String(p.qrMode || ""),
              String(p.qrText || ""),
              String(p.qrLabel || ""),
              String(p.gradient || ""),
              String(p.fit || "cover"),
              Math.max(4, Number(p.durationSec) || 12),
              p.enabled !== false,
              i,
            ]
          );
        }

        await client.query("COMMIT");

        return Response.json(
          {
            ok: true,
            slug,
            updatedAt,
            savedChannels: syncableChannels.length,
            savedPromos: syncablePromos.length,
            skippedLocalMedia,
          },
          { status: 200, headers: { "cache-control": "no-store" } }
        );
      } catch (txErr) {
        await client.query("ROLLBACK");
        throw txErr;
      } finally {
        client.release();
      }
    }

    return new Response("Method not allowed", { status: 405 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Database error";
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
};

export const config: Config = {
  path: "/api/db/screen",
  method: ["GET", "PUT"],
};
