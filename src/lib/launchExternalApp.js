/**
 * Launches official streaming apps (Netflix, YouTube TV, TV Azteca En Vivo, ViX, Pluto TV, Prime Video)
 * on Android / Android TV APK via Android intent:// URIs, or falls back cleanly to web URLs on desktop.
 */
export function launchExternalApp(app) {
  if (!app) return;
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  const isAndroid = /android/i.test(ua);

  if (isAndroid && app.intentUrl) {
    // Trigger Android Intent directly (handled natively by Capacitor WebView / Android TV)
    window.location.href = app.intentUrl;
    return;
  }

  if (app.webUrl) {
    window.open(app.webUrl, '_blank', 'noopener,noreferrer');
  }
}
