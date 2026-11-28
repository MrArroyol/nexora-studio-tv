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
        SELECT p.*
        FROM promos p
        INNER JOIN screens s ON s.id = p.screen_id
        WHERE s.slug = ${slug}
        ORDER BY p.sort_order ASC, p.id ASC
      `;
      return Response.json({ ok: true, slug, promos: rows });
    }

    if (req.method === "POST") {
      const body = await req.json();
      const slug = sanitizeSlug(body?.slug);
      const kind = String(body?.kind || "card");

      if (!["card", "video", "image"].includes(kind)) {
        return Response.json(
          { ok: false, error: "El campo 'kind' debe ser 'card', 'video' o 'image'." },
          { status: 400 }
        );
      }

      if (kind !== "card" && !String(body?.url ?? "").trim()) {
        return Response.json(
          { ok: false, error: "Los promocionales de tipo video o imagen requieren 'url'." },
          { status: 400 }
        );
      }

      const [screen] = await db.sql<{ id: number }>`
        INSERT INTO screens (slug)
        VALUES (${slug})
        ON CONFLICT (slug) DO UPDATE SET updated_at = NOW()
        RETURNING id
      `;

      const promoKey = String(body?.promoKey || `promo_${Date.now()}`);
      const title = String(body?.title || "");
      const badge = String(body?.badge || "");
      const highlight = String(body?.highlight || "");
      const subtitle = String(body?.subtitle || "");
      const mediaUrl = String(body?.url || "");
      const qrMode = String(body?.qrMode || "");
      const qrText = String(body?.qrText || "");
      const qrLabel = String(body?.qrLabel || "");
      const gradient = String(body?.gradient || "");
      const fit = String(body?.fit || "cover");
      const durationSec = Math.max(4, Number(body?.durationSec) || 12);
      const enabled = body?.enabled !== false;

      const [created] = await db.sql`
        INSERT INTO promos (
          screen_id, promo_key, kind, title, badge, highlight, subtitle,
          url, qr_mode, qr_text, qr_label, gradient, fit, duration_sec, enabled, sort_order
        )
        VALUES (
          ${screen.id}, ${promoKey}, ${kind}, ${title}, ${badge}, ${highlight}, ${subtitle},
          ${mediaUrl}, ${qrMode}, ${qrText}, ${qrLabel}, ${gradient}, ${fit}, ${durationSec}, ${enabled},
          (SELECT COALESCE(MAX(sort_order) + 1, 0) FROM promos WHERE screen_id = ${screen.id})
        )
        RETURNING *
      `;

      return Response.json({ ok: true, promo: created }, { status: 201 });
    }

    if (req.method === "PATCH") {
      const body = await req.json();
      const idParam = Number(body?.id);
      if (!Number.isInteger(idParam) || idParam <= 0) {
        return Response.json({ ok: false, error: "Campo 'id' inválido." }, { status: 400 });
      }

      const enabled = typeof body?.enabled === "boolean" ? body.enabled : null;
      const title = typeof body?.title === "string" ? body.title : null;
      const durationSec =
        typeof body?.durationSec === "number" ? Math.max(4, body.durationSec) : null;

      const [updated] = await db.sql`
        UPDATE promos
        SET
          enabled = COALESCE(${enabled}, enabled),
          title = COALESCE(${title}, title),
          duration_sec = COALESCE(${durationSec}, duration_sec)
        WHERE id = ${idParam}
        RETURNING *
      `;

      if (!updated) {
        return Response.json({ ok: false, error: "Promocional no encontrado." }, { status: 404 });
      }
      return Response.json({ ok: true, promo: updated });
    }

    if (req.method === "DELETE") {
      const idParam = Number(url.searchParams.get("id"));
      if (!Number.isInteger(idParam) || idParam <= 0) {
        return Response.json({ ok: false, error: "Parámetro 'id' inválido." }, { status: 400 });
      }
      const [deleted] = await db.sql`
        DELETE FROM promos WHERE id = ${idParam} RETURNING id, title
      `;
      if (!deleted) {
        return Response.json({ ok: false, error: "Promocional no encontrado." }, { status: 404 });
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
  path: "/api/db/promos",
  method: ["GET", "POST", "PATCH", "DELETE"],
};
