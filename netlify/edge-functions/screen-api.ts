import type { Config, Context } from "@netlify/edge-functions";

const CORS_HEADERS: Record<string, string> = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, OPTIONS",
  "access-control-allow-headers": "content-type",
};

function parseOptionalRemoteConfig(): Record<string, unknown> | null {
  const raw = Netlify.env.get("NEXORA_REMOTE_CONFIG_JSON");
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export default async (request: Request, context: Context) => {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const url = new URL(request.url);
  const mode = url.searchParams.get("mode") ?? "status";
  const remoteOverride = parseOptionalRemoteConfig();

  const payload = {
    ok: true,
    service: "nexora-studio-tv",
    version: "1.0.0",
    mode,
    timestamp: new Date().toISOString(),
    geo: {
      city: context.geo.city ?? null,
      country: context.geo.country?.name ?? null,
      countryCode: context.geo.country?.code ?? null,
      subdivision: context.geo.subdivision?.name ?? null,
      timezone: context.geo.timezone ?? null,
      latitude: context.geo.latitude ?? null,
      longitude: context.geo.longitude ?? null,
    },
    edge: {
      region: context.server.region ?? null,
      requestId: context.requestId ?? null,
      deployContext: context.deploy.context ?? null,
    },
    viewer: context.user ? { authenticated: true, id: context.user.id } : { authenticated: false },
    defaults: {
      businessName: Netlify.env.get("NEXORA_BUSINESS_NAME") ?? "NEXORA STUDIO",
      city: context.geo.city ?? "Ciudad de México",
      layout: "l-bar",
      tickerMessages: [
        "¡Bienvenidos! Conéctate gratis a nuestra red Wi-Fi de clientes",
        "Promoción del día activa · Consulta nuestras ofertas en pantalla",
        "Escanea el código QR para ver el menú y promociones actualizadas",
      ],
    },
    ...(remoteOverride ? { remoteConfig: remoteOverride } : {}),
  };

  return new Response(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      ...CORS_HEADERS,
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
};

export const config: Config = {
  path: "/api/screen",
  method: ["GET", "OPTIONS"],
};
