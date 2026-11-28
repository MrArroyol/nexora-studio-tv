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

export default async (req: Request) => {
  try {
    const url = new URL(req.url);

    if (req.method === "GET") {
      const slug = sanitizeSlug(url.searchParams.get("slug"));
      const rows = await db.sql`
        SELECT c.*
        FROM channels c
        INNER JOIN screens s ON s.id = c.screen_id
        WHERE s.slug = ${slug}
        ORDER BY c.sort_order ASC, c.id ASC
      `;
      return Response.json({ ok: true, slug, channels: rows });
    }

    if (req.method === "POST") {
      const body = await req.json();
      const slug = sanitizeSlug(body?.slug);
      const name = String(body?.name ?? "").trim();
      const sourceUrl = String(body?.url ?? "").trim();

      if (!name || !sourceUrl) {
        return Response.json(
          { ok: false, error: "Los campos 'name' y 'url' son obligatorios." },
          { status: 400 }
        );
      }

      const [screen] = await db.sql<{ id: number }>`
        INSERT INTO screens (slug)
        VALUES (${slug})
        ON CONFLICT (slug) DO UPDATE SET updated_at = NOW()
        RETURNING id
      `;

      const channelKey = String(body?.channelKey || `ch_${Date.now()}`);
      const category = String(body?.category || "TV Abierta");
      const sourceType = String(body?.type || "hls");
      const logo = String(body?.logo || "");
      const accent = String(body?.accent || "#22d3ee");

      const [created] = await db.sql`
        INSERT INTO channels (
          screen_id, channel_key, name, category, source_type, url, logo, accent, sort_order
        )
        VALUES (
          ${screen.id},
          ${channelKey},
          ${name},
          ${category},
          ${sourceType},
          ${sourceUrl},
          ${logo},
          ${accent},
          (SELECT COALESCE(MAX(sort_order) + 1, 0) FROM channels WHERE screen_id = ${screen.id})
        )
        RETURNING *
      `;

      return Response.json({ ok: true, channel: created }, { status: 201 });
    }

    if (req.method === "DELETE") {
      const idParam = Number(url.searchParams.get("id"));
      if (!Number.isInteger(idParam) || idParam <= 0) {
        return Response.json({ ok: false, error: "Parámetro 'id' inválido." }, { status: 400 });
      }
      const [deleted] = await db.sql`
        DELETE FROM channels WHERE id = ${idParam} RETURNING id, name
      `;
      if (!deleted) {
        return Response.json({ ok: false, error: "Canal no encontrado." }, { status: 404 });
      }
      return Response.json({ ok: true, deleted });
    }

    return new Response("Method not allowed", { status: 405 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Database error";
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
};

export const config: Config = {
  path: "/api/db/channels",
  method: ["GET", "POST", "DELETE"],
};
