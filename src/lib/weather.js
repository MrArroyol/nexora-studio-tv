/**
 * Free real-time weather powered by Open-Meteo (no API key needed).
 */

const CACHE_KEY = 'nexora_weather_cache_v1';
const CACHE_TTL_MS = 20 * 60 * 1000;

const WMO_LABELS = {
  0: { label: 'Despejado', icon: 'sun' },
  1: { label: 'Mayormente despejado', icon: 'sun' },
  2: { label: 'Parcialmente nublado', icon: 'cloud-sun' },
  3: { label: 'Nublado', icon: 'cloud' },
  45: { label: 'Neblina', icon: 'cloud' },
  48: { label: 'Niebla', icon: 'cloud' },
  51: { label: 'Llovizna ligera', icon: 'rain' },
  53: { label: 'Llovizna', icon: 'rain' },
  55: { label: 'Llovizna densa', icon: 'rain' },
  61: { label: 'Lluvia ligera', icon: 'rain' },
  63: { label: 'Lluvia moderada', icon: 'rain' },
  65: { label: 'Lluvia intensa', icon: 'rain' },
  71: { label: 'Nieve ligera', icon: 'snow' },
  73: { label: 'Nieve', icon: 'snow' },
  75: { label: 'Nieve intensa', icon: 'snow' },
  80: { label: 'Chubascos', icon: 'rain' },
  81: { label: 'Chubascos moderados', icon: 'rain' },
  82: { label: 'Chubascos fuertes', icon: 'rain' },
  95: { label: 'Tormenta eléctrica', icon: 'storm' },
  96: { label: 'Tormenta con granizo', icon: 'storm' },
  99: { label: 'Tormenta fuerte', icon: 'storm' },
};

export async function fetchCityWeather(cityName) {
  const cleanCity = (cityName || '').trim();
  if (!cleanCity) return null;

  try {
    const rawCache = localStorage.getItem(CACHE_KEY);
    if (rawCache) {
      const cached = JSON.parse(rawCache);
      if (
        cached &&
        cached.query?.toLowerCase() === cleanCity.toLowerCase() &&
        Date.now() - cached.fetchedAt < CACHE_TTL_MS
      ) {
        return cached.data;
      }
    }
  } catch {
    // ignore cache parse errors
  }

  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cleanCity)}&count=1&language=es&format=json`
    );
    if (!geoRes.ok) return null;
    const geoJson = await geoRes.json();
    const place = geoJson?.results?.[0];
    if (!place) return null;

    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`
    );
    if (!weatherRes.ok) return null;
    const wJson = await weatherRes.json();

    const code = wJson?.current?.weather_code ?? 0;
    const desc = WMO_LABELS[code] || { label: 'Despejado', icon: 'sun' };

    const data = {
      city: place.name,
      temp: Math.round(wJson?.current?.temperature_2m ?? 22),
      max: Math.round(wJson?.daily?.temperature_2m_max?.[0] ?? 26),
      min: Math.round(wJson?.daily?.temperature_2m_min?.[0] ?? 16),
      condition: desc.label,
      icon: desc.icon,
    };

    try {
      localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ query: cleanCity, fetchedAt: Date.now(), data })
      );
    } catch {
      // ignore quota error
    }

    return data;
  } catch {
    return null;
  }
}
