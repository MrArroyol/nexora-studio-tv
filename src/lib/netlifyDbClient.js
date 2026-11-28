/**
 * Client helper for storing & querying Nexora Studio TV state in Netlify Database
 * via Netlify Functions (/api/db/screen).
 */

export async function loadScreenFromDb(slug = 'principal') {
  const cleanSlug = encodeURIComponent((slug || 'principal').trim().toLowerCase());
  const res = await fetch(`/api/db/screen?slug=${cleanSlug}`, {
    method: 'GET',
    cache: 'no-store',
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `No se encontró la pantalla "${slug}" en Netlify Database.`);
  }
  return data;
}

export async function saveScreenToDb(slug = 'principal', config) {
  const res = await fetch('/api/db/screen', {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ slug, config }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || 'Error guardando en Netlify Database.');
  }
  return data;
}
