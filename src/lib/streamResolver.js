/**
 * Stream Redirect & Cross-Origin M3U Playlist Resolver
 *
 * - On Android TV APK: uses window.NexoraNative.resolveRedirectUrl / fetchText
 *   so redirecting FAST streams (e.g. Pluto TV MX jmp2.uk -> ipv4.pluto.tv) and
 *   external/unknown M3U repositories work with ZERO CORS restrictions.
 * - On PC Local Preview (Vite dev server): transparently uses /__nexora_proxy/*
 *   when needed, falling back cleanly to direct browser fetch.
 */

const REDIRECT_CACHE_MS = 18 * 60 * 1000;
const redirectCache = new Map();

function needsRedirectResolution(url) {
  if (!url || !/^https?:\/\//i.test(url)) return false;
  return /:\/\/(jmp2\.uk|i\.mjh\.nz|bit\.ly|tinyurl\.com|is\.gd)\//i.test(url);
}

export async function resolvePlayableStreamUrl(rawUrl, { forceRefresh = false } = {}) {
  const url = (rawUrl || '').trim();
  if (!needsRedirectResolution(url)) return url;

  const cached = redirectCache.get(url);
  if (!forceRefresh && cached && Date.now() - cached.ts < REDIRECT_CACHE_MS) {
    return cached.url;
  }

  // 1. Native Android TV APK bridge (follows 302 in Java -> returns CORS-enabled final HLS URL!)
  if (
    typeof window !== 'undefined' &&
    window.NexoraNative &&
    typeof window.NexoraNative.resolveRedirectUrl === 'function'
  ) {
    try {
      const raw = window.NexoraNative.resolveRedirectUrl(url);
      const parsed = JSON.parse(raw || '{}');
      if (parsed?.ok && parsed.url && /^https?:\/\//i.test(parsed.url)) {
        redirectCache.set(url, { url: parsed.url, ts: Date.now() });
        return parsed.url;
      }
    } catch {
      // fall through
    }
  }

  // 2. Local PC Vite dev proxy (only on http://localhost or local LAN preview)
  if (typeof window !== 'undefined' && window.location.protocol === 'http:') {
    try {
      const res = await fetch(`/__nexora_proxy/resolve?url=${encodeURIComponent(url)}`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.ok && data.url && /^https?:\/\//i.test(data.url)) {
          redirectCache.set(url, { url: data.url, ts: Date.now() });
          return data.url;
        }
      }
    } catch {
      // fall through
    }
  }

  return url;
}

export async function fetchExternalPlaylistText(rawUrl) {
  const url = (rawUrl || '').trim();
  if (!/^https?:\/\//i.test(url)) {
    throw new Error('Ingresa una URL válida que empiece con https:// o http://');
  }

  // 1. Inside Android TV APK: ALWAYS use native Java fetchText (ZERO CORS blocks on ANY repo!)
  if (
    typeof window !== 'undefined' &&
    window.NexoraNative &&
    typeof window.NexoraNative.fetchText === 'function'
  ) {
    const raw = window.NexoraNative.fetchText(url);
    const parsed = JSON.parse(raw || '{}');
    if (parsed?.ok && typeof parsed.body === 'string') {
      return parsed.body;
    }
    throw new Error(parsed?.error || 'No se pudo descargar la lista M3U desde ese repositorio.');
  }

  // 2. Browser direct fetch (works for GitHub Raw, IPTV-Org, BuddyChewChew, etc.)
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (res.ok) {
      return await res.text();
    }
  } catch {
    // Likely CORS restriction on third-party repo; try local dev proxy below
  }

  // 3. Local PC Vite dev proxy fallback (unlocks TDTChannels, M3U.CL, and unknown external repos!)
  if (typeof window !== 'undefined' && window.location.protocol === 'http:') {
    const res = await fetch(`/__nexora_proxy/text?url=${encodeURIComponent(url)}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      return await res.text();
    }
  }

  throw new Error(
    'El servidor remoto bloqueó la descarga desde navegador (CORS). En tu APK de Android TV se descargará automáticamente sin bloqueo, o puedes pegar el texto #EXTM3U.'
  );
}
