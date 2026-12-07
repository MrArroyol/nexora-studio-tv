import fs from 'node:fs';
import path from 'node:path';

const manifestPath = path.resolve('android/app/src/main/AndroidManifest.xml');
const resDrawableDir = path.resolve('android/app/src/main/res/drawable');
const mainActivityPath = path.resolve(
  'android/app/src/main/java/com/nexorastudio/tv/MainActivity.java'
);

if (!fs.existsSync(manifestPath)) {
  console.error('AndroidManifest.xml not found at:', manifestPath);
  process.exit(1);
}

// 1. Create clean 320x180 Android TV Leanback XML vector banner (tv_banner.xml)
fs.mkdirSync(resDrawableDir, { recursive: true });
const bannerXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="320dp"
    android:height="180dp"
    android:viewportWidth="320"
    android:viewportHeight="180">
    <path
        android:fillColor="#070B14"
        android:pathData="M0,0h320v180h-320z" />
    <path
        android:fillColor="#0E2238"
        android:pathData="M16,16h288a12,12 0 0 1 12,12v124a12,12 0 0 1 -12,12h-288a12,12 0 0 1 -12,-12v-124a12,12 0 0 1 12,-12z" />
    <path
        android:fillColor="#164E63"
        android:strokeColor="#22D3EE"
        android:strokeWidth="4"
        android:pathData="M34,42h150a10,10 0 0 1 10,10v76a10,10 0 0 1 -10,10h-150a10,10 0 0 1 -10,-10v-76a10,10 0 0 1 10,-10z" />
    <path
        android:fillColor="#E0F2FE"
        android:pathData="M96,68 L96,112 L134,90 Z" />
    <path
        android:fillColor="#22D3EE"
        android:pathData="M210,42h76a10,10 0 0 1 10,10v44a10,10 0 0 1 -10,10h-76a10,10 0 0 1 -10,-10v-44a10,10 0 0 1 10,-10z" />
    <path
        android:fillColor="#34D399"
        android:pathData="M210,114h76a8,8 0 0 1 8,8v8a8,8 0 0 1 -8,8h-76a8,8 0 0 1 -8,-8v-8a8,8 0 0 1 8,-8z" />
</vector>
`;
fs.writeFileSync(path.join(resDrawableDir, 'tv_banner.xml'), bannerXml, 'utf8');

// 2. Patch AndroidManifest.xml for Android TV 9 (Xiaomi Mi Box 3)
let xml = fs.readFileSync(manifestPath, 'utf8');

const tvDeclarations = `
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="29" />
    <uses-feature android:name="android.software.leanback" android:required="false" />
    <uses-feature android:name="android.hardware.touchscreen" android:required="false" />
`;

if (!xml.includes('android.software.leanback')) {
  xml = xml.replace('<application', `${tvDeclarations}\n    <application`);
}

if (!xml.includes('android:requestLegacyExternalStorage')) {
  xml = xml.replace('<application', '<application android:requestLegacyExternalStorage="true"');
}

if (!xml.includes('android:usesCleartextTraffic')) {
  xml = xml.replace('<application', '<application android:usesCleartextTraffic="true"');
}

if (!xml.includes('android:hardwareAccelerated')) {
  xml = xml.replace('<application', '<application android:hardwareAccelerated="true"');
}

if (!xml.includes('android:largeHeap')) {
  xml = xml.replace('<application', '<application android:largeHeap="true"');
}

if (!xml.includes('android:banner=')) {
  xml = xml.replace('<application', '<application android:banner="@drawable/tv_banner"');
}

if (!xml.includes('android:screenOrientation')) {
  xml = xml.replace(
    'android:launchMode="singleTask"',
    'android:launchMode="singleTask"\n            android:hardwareAccelerated="true"\n            android:screenOrientation="landscape"'
  );
}

if (!xml.includes('android.intent.category.LEANBACK_LAUNCHER')) {
  xml = xml.replace(
    '<category android:name="android.intent.category.LAUNCHER" />',
    `<category android:name="android.intent.category.LAUNCHER" />\n                <category android:name="android.intent.category.LEANBACK_LAUNCHER" />`
  );
}

fs.writeFileSync(manifestPath, xml, 'utf8');

// 3. Patch MainActivity.java:
//    - Keep Screen On + Immersive Fullscreen
//    - Autoplay without gesture + Mixed Content Allow (Azteca 7 / Canal 5 HTTP streams)
//    - NexoraNative JS Bridge:
//      * fetchText(url): CORS-free native HTTP(S) download with full redirect following (GitHub Releases, Google Drive, Dropbox, short links)
//      * listLocalThemes(): Scans Download/ & USB drives directly on Android TV 9 (no broken DocumentsUI needed!)
//      * readLocalFile(path): Reads selected .nexora.json directly from Download/ or USB
const mainActivityJava = `package com.nexorastudio.tv;

import android.Manifest;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.pm.PackageManager;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;
import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONObject;

public class MainActivity extends BridgeActivity {
    private boolean bridgeAttached = false;
    private volatile boolean modalOpen = false;
    private final ExecutorService downloadExecutor = Executors.newSingleThreadExecutor();
    private final ConcurrentHashMap<String, JSONObject> downloadJobs = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, File> exportTmpFiles = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, String> exportFileNames = new ConcurrentHashMap<>();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        requestStoragePermissionIfNeeded();
        configureTvWebView();
        enterImmersiveMode();
    }

    @Override
    public void onStart() {
        super.onStart();
        configureTvWebView();
        enterImmersiveMode();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            enterImmersiveMode();
        }
    }

    private void requestStoragePermissionIfNeeded() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && Build.VERSION.SDK_INT <= 32) {
            List<String> needed = new ArrayList<>();
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_EXTERNAL_STORAGE)
                != PackageManager.PERMISSION_GRANTED) {
                needed.add(Manifest.permission.READ_EXTERNAL_STORAGE);
            }
            if (Build.VERSION.SDK_INT <= Build.VERSION_CODES.P &&
                ContextCompat.checkSelfPermission(this, Manifest.permission.WRITE_EXTERNAL_STORAGE)
                    != PackageManager.PERMISSION_GRANTED) {
                needed.add(Manifest.permission.WRITE_EXTERNAL_STORAGE);
            }
            if (!needed.isEmpty()) {
                ActivityCompat.requestPermissions(
                    this,
                    needed.toArray(new String[0]),
                    1001
                );
            }
        }
    }

    private void configureTvWebView() {
        if (getBridge() != null && getBridge().getWebView() != null) {
            WebView webView = getBridge().getWebView();
            // IMPORTANT: Keep default LAYER_TYPE_NONE with manifest hardwareAccelerated="true".
            // Forcing LAYER_TYPE_HARDWARE causes offscreen FBO double-compositing on Mali-450
            // (Xiaomi Mi Box 3) which drops video frames and skips audio!
            WebSettings settings = webView.getSettings();
            settings.setMediaPlaybackRequiresUserGesture(false);
            settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
            settings.setCacheMode(WebSettings.LOAD_DEFAULT);
            settings.setDomStorageEnabled(true);
            settings.setDatabaseEnabled(true);
            settings.setAllowFileAccess(true);
            settings.setAllowContentAccess(true);
            webView.setFocusable(true);
            webView.setFocusableInTouchMode(true);
            webView.requestFocus();
            if (!bridgeAttached) {
                webView.addJavascriptInterface(new NexoraNativeBridge(), "NexoraNative");
                bridgeAttached = true;
            }
        }
    }

    @Override
    public void onBackPressed() {
        if (modalOpen && getBridge() != null && getBridge().getWebView() != null) {
            final WebView webView = getBridge().getWebView();
            webView.post(new Runnable() {
                @Override
                public void run() {
                    webView.evaluateJavascript("window.__nexoraCloseTopModal && window.__nexoraCloseTopModal()", null);
                }
            });
            return;
        }
        super.onBackPressed();
    }

    private void enterImmersiveMode() {
        View decorView = getWindow().getDecorView();
        decorView.setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_FULLSCREEN
        );
    }

    public class NexoraNativeBridge {
        @JavascriptInterface
        public void setModalOpen(boolean open) {
            modalOpen = open;
        }

        @JavascriptInterface
        public String fetchText(String rawUrl) {
            JSONObject out = new JSONObject();
            HttpURLConnection conn = null;
            try {
                String currentUrl = rawUrl;
                int redirects = 0;
                while (redirects < 7) {
                    URL url = new URL(currentUrl);
                    conn = (HttpURLConnection) url.openConnection();
                    conn.setInstanceFollowRedirects(false);
                    conn.setConnectTimeout(15000);
                    conn.setReadTimeout(45000);
                    conn.setRequestProperty("User-Agent", "NexoraStudioTV/1.0 (AndroidTV)");
                    conn.setRequestProperty("Accept", "application/json, text/plain, */*");

                    int code = conn.getResponseCode();
                    if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
                        String loc = conn.getHeaderField("Location");
                        conn.disconnect();
                        if (loc == null || loc.isEmpty()) {
                            throw new Exception("Redirección sin destino (HTTP " + code + ")");
                        }
                        URL next = new URL(url, loc);
                        currentUrl = next.toExternalForm();
                        redirects++;
                        continue;
                    }

                    if (code < 200 || code >= 300) {
                        throw new Exception("El servidor respondió HTTP " + code);
                    }

                    InputStream in = new BufferedInputStream(conn.getInputStream());
                    ByteArrayOutputStream baos = new ByteArrayOutputStream();
                    byte[] buf = new byte[16384];
                    int read;
                    while ((read = in.read(buf)) != -1) {
                        baos.write(buf, 0, read);
                    }
                    in.close();
                    conn.disconnect();

                    out.put("ok", true);
                    out.put("body", baos.toString(StandardCharsets.UTF_8.name()));
                    return out.toString();
                }
                throw new Exception("Demasiadas redirecciones al descargar el archivo.");
            } catch (Exception e) {
                if (conn != null) conn.disconnect();
                try {
                    out.put("ok", false);
                    out.put("error", e.getMessage() != null ? e.getMessage() : "Error de descarga");
                } catch (Exception ignored) {}
                return out.toString();
            }
        }

        @JavascriptInterface
        public String resolveRedirectUrl(String rawUrl) {
            JSONObject out = new JSONObject();
            HttpURLConnection conn = null;
            try {
                String currentUrl = rawUrl;
                int redirects = 0;
                while (redirects < 7) {
                    URL url = new URL(currentUrl);
                    conn = (HttpURLConnection) url.openConnection();
                    conn.setInstanceFollowRedirects(false);
                    conn.setConnectTimeout(10000);
                    conn.setReadTimeout(10000);
                    conn.setRequestMethod("GET");
                    conn.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 9; MIBOX3) AppleWebKit/537.36 Chrome/110.0 Safari/537.36");
                    int code = conn.getResponseCode();
                    if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
                        String loc = conn.getHeaderField("Location");
                        conn.disconnect();
                        if (loc == null || loc.isEmpty()) break;
                        URL next = new URL(url, loc);
                        currentUrl = next.toExternalForm();
                        redirects++;
                        continue;
                    }
                    conn.disconnect();
                    break;
                }
                out.put("ok", true);
                out.put("url", currentUrl);
                return out.toString();
            } catch (Exception e) {
                if (conn != null) conn.disconnect();
                try {
                    out.put("ok", false);
                    out.put("url", rawUrl);
                    out.put("error", e.getMessage() != null ? e.getMessage() : "Error resolviendo redirección");
                } catch (Exception ignored) {}
                return out.toString();
            }
        }

        @JavascriptInterface
        public String listLocalThemes() {
            JSONArray arr = new JSONArray();
            Set<String> seen = new HashSet<>();
            List<File> dirs = new ArrayList<>();

            dirs.add(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS));
            File appDownloadsDir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
            if (appDownloadsDir != null) dirs.add(appDownloadsDir);
            dirs.add(Environment.getExternalStorageDirectory());
            dirs.add(new File(Environment.getExternalStorageDirectory(), "NexoraTV"));
            dirs.add(new File(Environment.getExternalStorageDirectory(), "NexoraTV/temas"));
            dirs.add(new File("/sdcard/Download"));

            // Also scan mounted USB drives under /storage/
            File storageRoot = new File("/storage");
            File[] volumes = storageRoot.listFiles();
            if (volumes != null) {
                for (File vol : volumes) {
                    if (vol.isDirectory() && !"self".equals(vol.getName())) {
                        dirs.add(new File(vol, "NexoraTV/temas"));
                        dirs.add(new File(vol, "NexoraTV"));
                        dirs.add(vol);
                        dirs.add(new File(vol, "Download"));
                        dirs.add(new File(vol, "Downloads"));
                    }
                }
            }

            for (File dir : dirs) {
                if (dir == null || !dir.exists() || !dir.isDirectory()) continue;
                File[] files = dir.listFiles();
                if (files == null) continue;
                for (File f : files) {
                    if (!f.isFile()) continue;
                    String lower = f.getName().toLowerCase();
                    if (!lower.endsWith(".json") && !lower.endsWith(".nexora")) continue;
                    String abs = f.getAbsolutePath();
                    if (seen.contains(abs)) continue;
                    seen.add(abs);
                    try {
                        JSONObject item = new JSONObject();
                        item.put("name", f.getName());
                        item.put("path", abs);
                        item.put("size", f.length());
                        arr.put(item);
                    } catch (Exception ignored) {}
                }
            }
            return arr.toString();
        }

        private File getPermanentMediaDir() {
            File dir = new File(getFilesDir(), "nexora_media");
            if (!dir.exists()) dir.mkdirs();
            return dir;
        }

        private String computeSha1(String text) throws Exception {
            MessageDigest md = MessageDigest.getInstance("SHA-1");
            byte[] digest = md.digest(text.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder();
            for (byte b : digest) {
                hex.append(String.format("%02x", b));
            }
            return hex.toString();
        }

        private String guessExt(String urlStr, String contentType) {
            String ct = contentType != null ? contentType.toLowerCase() : "";
            if (ct.contains("webm")) return ".webm";
            if (ct.contains("svg")) return ".svg";
            if (ct.contains("gif")) return ".gif";
            if (ct.contains("png")) return ".png";
            if (ct.contains("jpeg") || ct.contains("jpg")) return ".jpg";
            if (ct.contains("webp")) return ".webp";
            if (ct.contains("mp4") || ct.contains("quicktime")) return ".mp4";
            String lower = urlStr != null ? urlStr.toLowerCase() : "";
            if (lower.contains(".webm")) return ".webm";
            if (lower.contains(".svg")) return ".svg";
            if (lower.contains(".gif")) return ".gif";
            if (lower.contains(".png")) return ".png";
            if (lower.contains(".jpg") || lower.contains(".jpeg")) return ".jpg";
            if (lower.contains(".webp")) return ".webp";
            return ".mp4";
        }

        private String guessMimeFromExt(String ext) {
            String e = ext != null ? ext.toLowerCase() : "";
            if (e.equals(".png")) return "image/png";
            if (e.equals(".webp")) return "image/webp";
            if (e.equals(".svg")) return "image/svg+xml";
            if (e.equals(".gif")) return "image/gif";
            if (e.equals(".jpg") || e.equals(".jpeg")) return "image/jpeg";
            if (e.equals(".webm")) return "video/webm";
            if (e.equals(".mov")) return "video/quicktime";
            return "video/mp4";
        }

        private File findExistingDownloadedFile(String hash) {
            File dir = getPermanentMediaDir();
            String[] exts = new String[] { ".mp4", ".webm", ".png", ".webp", ".svg", ".gif", ".jpg" };
            for (String ext : exts) {
                File f = new File(dir, hash + ext);
                if (f.exists() && f.length() > 64) return f;
            }
            return null;
        }

        private void updateJobState(String jobId, String status, int progress, long downloaded, long total, String path, String error) {
            try {
                JSONObject st = new JSONObject();
                st.put("status", status);
                st.put("progress", progress);
                st.put("downloadedBytes", downloaded);
                st.put("totalBytes", total);
                if (path != null) st.put("path", path);
                if (error != null) st.put("error", error);
                downloadJobs.put(jobId, st);
            } catch (Exception ignored) {}
        }

        /**
         * Non-blocking permanent media downloader!
         * Returns immediately (<2ms) so WebView JS & live video/audio streams NEVER freeze.
         * Streams via 32KB buffer directly into permanent getFilesDir()/nexora_media/.
         */
        @JavascriptInterface
        public String startMediaDownload(final String jobId, final String rawUrl) {
            JSONObject out = new JSONObject();
            try {
                if (rawUrl == null || (!rawUrl.startsWith("http://") && !rawUrl.startsWith("https://"))) {
                    throw new Exception("URL inválida para descargar al sistema.");
                }
                final String id = (jobId != null && !jobId.isEmpty()) ? jobId : String.valueOf(System.currentTimeMillis());
                final String hash = computeSha1(rawUrl);
                File existing = findExistingDownloadedFile(hash);
                if (existing != null) {
                    updateJobState(id, "done", 100, existing.length(), existing.length(), existing.getAbsolutePath(), null);
                    out.put("ok", true);
                    out.put("status", "done");
                    out.put("path", existing.getAbsolutePath());
                    out.put("size", existing.length());
                    out.put("cached", true);
                    return out.toString();
                }

                updateJobState(id, "downloading", 0, 0, 0, null, null);
                downloadExecutor.execute(new Runnable() {
                    @Override
                    public void run() {
                        HttpURLConnection conn = null;
                        File tmp = null;
                        try {
                            String currentUrl = rawUrl;
                            int redirects = 0;
                            while (redirects < 8) {
                                URL url = new URL(currentUrl);
                                conn = (HttpURLConnection) url.openConnection();
                                conn.setInstanceFollowRedirects(false);
                                conn.setConnectTimeout(18000);
                                conn.setReadTimeout(90000);
                                conn.setRequestProperty("User-Agent", "NexoraStudioTV/1.0 (AndroidTV)");

                                int code = conn.getResponseCode();
                                if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
                                    String loc = conn.getHeaderField("Location");
                                    conn.disconnect();
                                    if (loc == null || loc.isEmpty()) {
                                        throw new Exception("Redirección vacía (HTTP " + code + ")");
                                    }
                                    URL next = new URL(url, loc);
                                    currentUrl = next.toExternalForm();
                                    redirects++;
                                    continue;
                                }
                                if (code < 200 || code >= 300) {
                                    throw new Exception("El servidor respondió HTTP " + code);
                                }

                                String contentType = conn.getContentType();
                                if (contentType != null && contentType.toLowerCase().contains("text/html")) {
                                    throw new Exception("El enlace devolvió una página web HTML en vez de un archivo de video/imagen directo.");
                                }

                                long contentLength = conn.getContentLengthLong();
                                String ext = guessExt(currentUrl, contentType);
                                File dir = getPermanentMediaDir();
                                File target = new File(dir, hash + ext);
                                tmp = new File(dir, hash + ext + ".tmp");

                                InputStream in = new BufferedInputStream(conn.getInputStream());
                                FileOutputStream fos = new FileOutputStream(tmp);
                                byte[] buf = new byte[32768];
                                int read;
                                long total = 0;
                                long maxBytes = 250L * 1024L * 1024L;
                                long lastReport = 0;
                                while ((read = in.read(buf)) != -1) {
                                    total += read;
                                    if (total > maxBytes) {
                                        fos.close();
                                        in.close();
                                        tmp.delete();
                                        conn.disconnect();
                                        throw new Exception("El archivo supera el límite de 250 MB.");
                                    }
                                    fos.write(buf, 0, read);
                                    long now = System.currentTimeMillis();
                                    if (now - lastReport > 220) {
                                        lastReport = now;
                                        int pct = contentLength > 0 ? (int) Math.min(99, (total * 100L) / contentLength) : 0;
                                        updateJobState(id, "downloading", pct, total, contentLength, null, null);
                                    }
                                }
                                fos.flush();
                                fos.close();
                                in.close();
                                conn.disconnect();

                                if (total < 64) {
                                    tmp.delete();
                                    throw new Exception("Archivo descargado vacío o inválido.");
                                }
                                if (target.exists()) target.delete();
                                tmp.renameTo(target);

                                updateJobState(id, "done", 100, total, total, target.getAbsolutePath(), null);
                                return;
                            }
                            throw new Exception("Demasiadas redirecciones.");
                        } catch (Exception e) {
                            if (conn != null) conn.disconnect();
                            if (tmp != null && tmp.exists()) tmp.delete();
                            updateJobState(
                                id,
                                "error",
                                0,
                                0,
                                0,
                                null,
                                e.getMessage() != null ? e.getMessage() : "Error al descargar archivo"
                            );
                        }
                    }
                });

                out.put("ok", true);
                out.put("status", "downloading");
                out.put("jobId", id);
                return out.toString();
            } catch (Exception e) {
                try {
                    out.put("ok", false);
                    out.put("error", e.getMessage() != null ? e.getMessage() : "Error iniciando descarga");
                } catch (Exception ignored) {}
                return out.toString();
            }
        }

        @JavascriptInterface
        public String getMediaDownloadStatus(String jobId) {
            JSONObject st = jobId != null ? downloadJobs.get(jobId) : null;
            if (st == null) {
                JSONObject unknown = new JSONObject();
                try {
                    unknown.put("status", "unknown");
                    unknown.put("progress", 0);
                } catch (Exception ignored) {}
                return unknown.toString();
            }
            return st.toString();
        }

        @JavascriptInterface
        public boolean localMediaExists(String filePath) {
            try {
                if (filePath == null || filePath.isEmpty()) return false;
                File f = new File(filePath);
                return f.exists() && f.isFile() && f.length() > 64;
            } catch (Exception e) {
                return false;
            }
        }

        /**
         * Scans mounted USB drives + internal storage for a specific subfolder
         * (e.g. "NexoraTV/capa-frontal", "NexoraTV/galeria", "NexoraTV/promos", "NexoraTV/logo")
         * and returns matching transparent images (PNG/WebP/SVG/GIF) and/or videos!
         */
        @JavascriptInterface
        public String listUsbMedia(String customSubfolder, String mediaFilter) {
            JSONObject result = new JSONObject();
            JSONArray filesArr = new JSONArray();
            JSONArray rootsArr = new JSONArray();
            Set<String> seen = new HashSet<>();

            String cleanSub = customSubfolder != null ? customSubfolder.trim() : "";
            while (cleanSub.startsWith("/")) cleanSub = cleanSub.substring(1);
            while (cleanSub.endsWith("/")) cleanSub = cleanSub.substring(0, cleanSub.length() - 1);
            String filter = mediaFilter != null ? mediaFilter.toLowerCase() : "all";

            List<File> scanDirs = new ArrayList<>();
            List<String> scanSources = new ArrayList<>();
            List<Boolean> scanExact = new ArrayList<>();

            // Helper: resolve subfolder case-insensitively on FAT32/exFAT/ext4 USB volumes
            // (so "NexoraTV/galeria", "NEXORATV/Galeria", or "galeria" all match reliably!)
            // 1. Mounted USB drives under /storage/ and /mnt/media_rw/ (priority!)
            List<File> usbVolumes = new ArrayList<>();
            File[] storageVols = new File("/storage").listFiles();
            if (storageVols != null) {
                for (File vol : storageVols) {
                    String vName = vol.getName();
                    if (vol.isDirectory() && !"self".equals(vName) && !"emulated".equals(vName)) {
                        usbVolumes.add(vol);
                    }
                }
            }
            File[] mediaRwVols = new File("/mnt/media_rw").listFiles();
            if (mediaRwVols != null) {
                for (File vol : mediaRwVols) {
                    if (vol.isDirectory() && vol.canRead()) {
                        usbVolumes.add(vol);
                    }
                }
            }
            for (File vol : usbVolumes) {
                String vName = vol.getName();
                rootsArr.put("USB:" + vol.getAbsolutePath());
                if (!cleanSub.isEmpty()) {
                    File resolvedSub = resolveCaseInsensitiveDir(vol, cleanSub);
                    if (resolvedSub != null) {
                        scanDirs.add(resolvedSub);
                        scanSources.add("USB (" + vName + ")");
                        scanExact.add(true);
                    }
                    // Also check direct leaf folder at USB root (e.g. USB:/galeria or USB:/Galeria)
                    int lastSlash = cleanSub.lastIndexOf('/');
                    String leaf = lastSlash >= 0 ? cleanSub.substring(lastSlash + 1) : cleanSub;
                    if (!leaf.isEmpty() && !leaf.equalsIgnoreCase(cleanSub)) {
                        File leafDir = resolveCaseInsensitiveDir(vol, leaf);
                        if (leafDir != null) {
                            scanDirs.add(leafDir);
                            scanSources.add("USB (" + vName + ")");
                            scanExact.add(true);
                        }
                    }
                    if ("galeria".equalsIgnoreCase(leaf)) {
                        File altEn = resolveCaseInsensitiveDir(vol, "gallery");
                        if (altEn != null) {
                            scanDirs.add(altEn);
                            scanSources.add("USB (" + vName + ")");
                            scanExact.add(true);
                        }
                    }
                }
                File nexoraDir = resolveCaseInsensitiveDir(vol, "NexoraTV");
                if (nexoraDir != null) {
                    scanDirs.add(nexoraDir);
                    scanSources.add("USB (" + vName + ")");
                    scanExact.add(cleanSub.isEmpty());
                }
                scanDirs.add(vol);
                scanSources.add("USB (" + vName + ")");
                scanExact.add(false);
            }

            // 2. Internal storage (/sdcard/) specific folder + Download
            File internal = Environment.getExternalStorageDirectory();
            if (internal != null && internal.exists()) {
                rootsArr.put("Interno:" + internal.getAbsolutePath());
                if (!cleanSub.isEmpty()) {
                    File intSub = resolveCaseInsensitiveDir(internal, cleanSub);
                    if (intSub != null) {
                        scanDirs.add(intSub);
                        scanSources.add("Memoria Interna");
                        scanExact.add(true);
                    }
                }
                File intNexora = resolveCaseInsensitiveDir(internal, "NexoraTV");
                if (intNexora != null) {
                    scanDirs.add(intNexora);
                    scanSources.add("Memoria Interna");
                    scanExact.add(false);
                }
                scanDirs.add(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS));
                scanSources.add("Descargas");
                scanExact.add(false);
            }

            for (int i = 0; i < scanDirs.size(); i++) {
                File dir = scanDirs.get(i);
                if (dir == null || !dir.exists() || !dir.isDirectory()) continue;
                File[] list = dir.listFiles();
                if (list == null) continue;
                for (File f : list) {
                    if (!f.isFile() || f.length() < 64) continue;
                    String name = f.getName();
                    if (name.startsWith(".")) continue;
                    String lower = name.toLowerCase();
                    int dot = lower.lastIndexOf('.');
                    String ext = dot >= 0 ? lower.substring(dot) : "";

                    boolean isAlpha = ext.equals(".png") || ext.equals(".webp") || ext.equals(".svg") || ext.equals(".gif");
                    boolean isImg = isAlpha || ext.equals(".jpg") || ext.equals(".jpeg");
                    boolean isVid = ext.equals(".mp4") || ext.equals(".webm") || ext.equals(".mov") || ext.equals(".m4v");

                    if ("image".equals(filter) && !isImg) continue;
                    if ("transparent".equals(filter) && !isImg) continue;
                    if ("video".equals(filter) && !isVid) continue;
                    if (!isImg && !isVid) continue;

                    String abs = f.getAbsolutePath();
                    if (seen.contains(abs)) continue;
                    seen.add(abs);

                    try {
                        JSONObject item = new JSONObject();
                        item.put("name", name);
                        item.put("path", abs);
                        item.put("folder", dir.getName());
                        item.put("source", scanSources.get(i));
                        item.put("size", f.length());
                        item.put("ext", ext);
                        item.put("isAlpha", isAlpha);
                        item.put("isVideo", isVid);
                        item.put("matchedExact", scanExact.get(i));
                        filesArr.put(item);
                    } catch (Exception ignored) {}
                }
            }

            try {
                result.put("ok", true);
                result.put("subfolder", cleanSub);
                result.put("scannedRoots", rootsArr);
                result.put("files", filesArr);
            } catch (Exception ignored) {}
            return result.toString();
        }

        private File resolveCaseInsensitiveDir(File root, String relPath) {
            if (root == null || !root.exists() || !root.isDirectory()) return null;
            if (relPath == null || relPath.isEmpty()) return root;
            File direct = new File(root, relPath);
            if (direct.exists() && direct.isDirectory()) return direct;
            String[] parts = relPath.split("/");
            File cur = root;
            for (String part : parts) {
                if (part == null || part.isEmpty()) continue;
                File nextDirect = new File(cur, part);
                if (nextDirect.exists() && nextDirect.isDirectory()) {
                    cur = nextDirect;
                    continue;
                }
                File[] children = cur.listFiles();
                File matched = null;
                if (children != null) {
                    for (File c : children) {
                        if (c.isDirectory() && c.getName().equalsIgnoreCase(part)) {
                            matched = c;
                            break;
                        }
                    }
                }
                if (matched == null) return null;
                cur = matched;
            }
            return cur;
        }

        private String computeFastFileFingerprint(File src) throws Exception {
            MessageDigest md = MessageDigest.getInstance("SHA-1");
            long len = src.length();
            md.update(String.valueOf(len).getBytes(StandardCharsets.UTF_8));
            int sampleSize = 65536;
            byte[] buf = new byte[sampleSize];
            java.io.RandomAccessFile raf = new java.io.RandomAccessFile(src, "r");
            try {
                int headRead = raf.read(buf, 0, (int) Math.min(sampleSize, len));
                if (headRead > 0) md.update(buf, 0, headRead);
                if (len > sampleSize) {
                    raf.seek(Math.max(0, len - sampleSize));
                    int tailRead = raf.read(buf, 0, sampleSize);
                    if (tailRead > 0) md.update(buf, 0, tailRead);
                }
            } finally {
                raf.close();
            }
            byte[] digest = md.digest();
            StringBuilder hex = new StringBuilder();
            for (byte b : digest) {
                hex.append(String.format("%02x", b));
            }
            return hex.toString();
        }

        /**
         * Copies a file from USB / internal folder permanently into getFilesDir()/nexora_media/
         * preserving exact lossless binary bytes (100% transparent PNG/WebP/SVG/GIF alpha channel).
         * Uses content-based fast fingerprint (size + head/tail 64KB SHA-1) so identical files are
         * NEVER duplicated across reboots or different USB mount points!
         */
        @JavascriptInterface
        public String importUsbFileToSystem(String sourcePath) {
            JSONObject out = new JSONObject();
            try {
                if (sourcePath == null || (!sourcePath.startsWith("/storage/") && !sourcePath.startsWith("/sdcard/") && !sourcePath.startsWith("/mnt/"))) {
                    throw new Exception("Ruta de archivo no permitida.");
                }
                File src = new File(sourcePath).getCanonicalFile();
                if (!src.exists() || !src.isFile() || src.length() < 64) {
                    throw new Exception("El archivo ya no está disponible (¿se desconectó la USB?).");
                }
                long maxBytes = 250L * 1024L * 1024L;
                if (src.length() > maxBytes) {
                    throw new Exception("El archivo supera 250 MB.");
                }

                String name = src.getName();
                String lower = name.toLowerCase();
                int dot = lower.lastIndexOf('.');
                String ext = dot >= 0 ? lower.substring(dot) : ".png";
                String contentHash = computeFastFileFingerprint(src);

                File dir = getPermanentMediaDir();
                File target = new File(dir, "usb_" + contentHash + ext);
                File tmp = new File(dir, "usb_" + contentHash + ext + ".tmp");

                boolean alreadyCached = target.exists() && target.length() == src.length();
                if (!alreadyCached) {
                    FileInputStream fis = new FileInputStream(src);
                    FileOutputStream fos = new FileOutputStream(tmp);
                    byte[] buf = new byte[32768];
                    int read;
                    while ((read = fis.read(buf)) != -1) {
                        fos.write(buf, 0, read);
                    }
                    fos.flush();
                    fos.close();
                    fis.close();
                    if (target.exists()) target.delete();
                    tmp.renameTo(target);
                }

                boolean isVid = ext.equals(".mp4") || ext.equals(".webm") || ext.equals(".mov") || ext.equals(".m4v");
                boolean isAlpha = ext.equals(".png") || ext.equals(".webp") || ext.equals(".svg") || ext.equals(".gif");

                out.put("ok", true);
                out.put("path", target.getAbsolutePath());
                out.put("contentHash", contentHash);
                out.put("alreadyCached", alreadyCached);
                out.put("name", name);
                out.put("size", target.length());
                out.put("mime", guessMimeFromExt(ext));
                out.put("isVideo", isVid);
                out.put("isAlpha", isAlpha);
            } catch (Exception e) {
                try {
                    out.put("ok", false);
                    out.put("error", e.getMessage() != null ? e.getMessage() : "Error copiando desde USB");
                } catch (Exception ignored) {}
            }
            return out.toString();
        }

        /**
         * Reads a permanent local media file as a data URL so USB-imported files
         * can be bundled into portable .nexora.json themes!
         */
        @JavascriptInterface
        public String readLocalMediaDataUrl(String filePath) {
            JSONObject out = new JSONObject();
            try {
                if (filePath == null || filePath.isEmpty()) {
                    throw new Exception("Ruta vacía.");
                }
                File allowedDir = getPermanentMediaDir().getCanonicalFile();
                File target = new File(filePath).getCanonicalFile();
                if (!target.getPath().startsWith(allowedDir.getPath()) || !target.exists()) {
                    throw new Exception("Archivo local no encontrado.");
                }
                long maxBundleBytes = 18L * 1024L * 1024L;
                if (target.length() > maxBundleBytes) {
                    throw new Exception("Archivo supera 18 MB para incrustar en tema JSON.");
                }
                FileInputStream fis = new FileInputStream(target);
                ByteArrayOutputStream baos = new ByteArrayOutputStream();
                byte[] buf = new byte[32768];
                int read;
                while ((read = fis.read(buf)) != -1) {
                    baos.write(buf, 0, read);
                }
                fis.close();
                String lower = target.getName().toLowerCase();
                int dot = lower.lastIndexOf('.');
                String ext = dot >= 0 ? lower.substring(dot) : ".png";
                String mime = guessMimeFromExt(ext);
                String b64 = Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP);
                out.put("ok", true);
                out.put("name", target.getName());
                out.put("mime", mime);
                out.put("size", target.length());
                out.put("dataUrl", "data:" + mime + ";base64," + b64);
            } catch (Exception e) {
                try {
                    out.put("ok", false);
                    out.put("error", e.getMessage() != null ? e.getMessage() : "Error leyendo media local");
                } catch (Exception ignored) {}
            }
            return out.toString();
        }

        @JavascriptInterface
        public boolean deleteLocalMedia(String filePath) {
            try {
                if (filePath == null || filePath.isEmpty()) return false;
                File allowedDir = getPermanentMediaDir().getCanonicalFile();
                File target = new File(filePath).getCanonicalFile();
                if (!target.getPath().startsWith(allowedDir.getPath())) return false;
                return target.exists() && target.delete();
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public String getNativeMediaStorageInfo() {
            JSONObject out = new JSONObject();
            try {
                File dir = getPermanentMediaDir();
                File[] files = dir.listFiles();
                long total = 0;
                int count = 0;
                if (files != null) {
                    for (File f : files) {
                        if (f.isFile() && !f.getName().endsWith(".tmp")) {
                            total += f.length();
                            count++;
                        }
                    }
                }
                out.put("fileCount", count);
                out.put("usedBytes", total);
            } catch (Exception ignored) {}
            return out.toString();
        }

        @JavascriptInterface
        public String cacheRemoteMedia(String rawUrl) {
            return startMediaDownload("legacy_" + System.currentTimeMillis(), rawUrl);
        }

        @JavascriptInterface
        public String readLocalFile(String filePath) {
            JSONObject out = new JSONObject();
            try {
                if (filePath == null || (!filePath.startsWith("/storage/") && !filePath.startsWith("/sdcard/") && !filePath.startsWith("/mnt/"))) {
                    throw new Exception("Ruta no permitida.");
                }
                File f = new File(filePath);
                if (!f.exists() || !f.isFile()) {
                    throw new Exception("El archivo ya no existe en el almacenamiento.");
                }
                FileInputStream fis = new FileInputStream(f);
                ByteArrayOutputStream baos = new ByteArrayOutputStream();
                byte[] buf = new byte[16384];
                int read;
                while ((read = fis.read(buf)) != -1) {
                    baos.write(buf, 0, read);
                }
                fis.close();
                out.put("ok", true);
                out.put("body", baos.toString(StandardCharsets.UTF_8.name()));
            } catch (Exception e) {
                try {
                    out.put("ok", false);
                    out.put("error", e.getMessage() != null ? e.getMessage() : "Error al leer archivo");
                } catch (Exception ignored) {}
            }
            return out.toString();
        }

        private String sanitizeExportFilename(String rawName) {
            String base = rawName != null ? rawName.trim() : "";
            int slash = Math.max(base.lastIndexOf('/'), base.lastIndexOf('\\\\'));
            if (slash >= 0) base = base.substring(slash + 1);
            base = base.replaceAll("[^a-zA-Z0-9._-]", "_");
            if (base.isEmpty() || base.startsWith(".")) {
                base = "tema-nexora-" + System.currentTimeMillis() + ".nexora.json";
            }
            return base;
        }

        private File pickUniqueFile(File dir, String filename) {
            File target = new File(dir, filename);
            if (!target.exists()) return target;
            String stem = filename;
            String ext = "";
            if (filename.toLowerCase().endsWith(".nexora.json")) {
                stem = filename.substring(0, filename.length() - ".nexora.json".length());
                ext = ".nexora.json";
            } else {
                int dot = filename.lastIndexOf('.');
                if (dot > 0) {
                    stem = filename.substring(0, dot);
                    ext = filename.substring(dot);
                }
            }
            for (int n = 2; n <= 99; n++) {
                File candidate = new File(dir, stem + "-" + n + ext);
                if (!candidate.exists()) return candidate;
            }
            return new File(dir, stem + "-" + System.currentTimeMillis() + ext);
        }

        private void streamFileToOutput(File src, OutputStream dst) throws Exception {
            FileInputStream fis = new FileInputStream(src);
            try {
                byte[] buf = new byte[32768];
                int read;
                while ((read = fis.read(buf)) != -1) {
                    dst.write(buf, 0, read);
                }
                dst.flush();
            } finally {
                fis.close();
            }
        }

        /**
         * Chunked crash-proof exporter directly into the Android device's public Downloads folder:
         * - Android 10+ (API 29+): MediaStore.Downloads.EXTERNAL_CONTENT_URI (no storage prompt needed!)
         * - Android 6-9 (Mi Box 3): /storage/emulated/0/Download/ + MediaScannerConnection refresh
         *   (with safe fallback to app-scoped external Download/ if storage permission was denied).
         */
        @JavascriptInterface
        public String beginDownloadFile(String rawFilename) {
            JSONObject out = new JSONObject();
            try {
                String safeName = sanitizeExportFilename(rawFilename);
                String handle = "exp_" + UUID.randomUUID().toString().replace("-", "");
                File tmp = new File(getCacheDir(), handle + ".tmp");
                if (tmp.exists()) tmp.delete();
                tmp.createNewFile();
                exportTmpFiles.put(handle, tmp);
                exportFileNames.put(handle, safeName);
                out.put("ok", true);
                out.put("handle", handle);
                out.put("filename", safeName);
            } catch (Exception e) {
                try {
                    out.put("ok", false);
                    out.put("error", e.getMessage() != null ? e.getMessage() : "No se pudo iniciar el guardado en Descargas.");
                } catch (Exception ignored) {}
            }
            return out.toString();
        }

        @JavascriptInterface
        public String appendDownloadFileChunk(String handle, String chunkText) {
            JSONObject out = new JSONObject();
            try {
                File tmp = handle != null ? exportTmpFiles.get(handle) : null;
                if (tmp == null) throw new Exception("Sesión de exportación no encontrada.");
                if (chunkText != null && !chunkText.isEmpty()) {
                    FileOutputStream fos = new FileOutputStream(tmp, true);
                    try {
                        fos.write(chunkText.getBytes(StandardCharsets.UTF_8));
                        fos.flush();
                    } finally {
                        fos.close();
                    }
                }
                out.put("ok", true);
                out.put("bytesWritten", tmp.length());
            } catch (Exception e) {
                try {
                    out.put("ok", false);
                    out.put("error", e.getMessage() != null ? e.getMessage() : "Error escribiendo bloque del archivo.");
                } catch (Exception ignored) {}
            }
            return out.toString();
        }

        @JavascriptInterface
        public void abortDownloadFile(String handle) {
            if (handle == null) return;
            File tmp = exportTmpFiles.remove(handle);
            exportFileNames.remove(handle);
            if (tmp != null && tmp.exists()) {
                tmp.delete();
            }
        }

        @JavascriptInterface
        public String finishDownloadFile(String handle, String mimeType) {
            JSONObject out = new JSONObject();
            File tmp = handle != null ? exportTmpFiles.remove(handle) : null;
            String safeName = handle != null ? exportFileNames.remove(handle) : null;
            try {
                if (tmp == null || !tmp.exists()) {
                    throw new Exception("No se encontró el archivo temporal del tema.");
                }
                if (safeName == null || safeName.isEmpty()) {
                    safeName = "tema-nexora-" + System.currentTimeMillis() + ".nexora.json";
                }
                String safeMime = (mimeType != null && !mimeType.isEmpty()) ? mimeType : "application/json";
                long finalBytes = tmp.length();

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
                    values.put(MediaStore.Downloads.MIME_TYPE, safeMime);
                    values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                    values.put(MediaStore.Downloads.IS_PENDING, 1);

                    ContentResolver resolver = getContentResolver();
                    Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                    if (uri == null) {
                        throw new Exception("Android no permitió crear el archivo en Descargas.");
                    }
                    try {
                        OutputStream os = resolver.openOutputStream(uri);
                        if (os == null) throw new Exception("No se pudo abrir la escritura en Descargas.");
                        try {
                            streamFileToOutput(tmp, os);
                        } finally {
                            os.close();
                        }
                        ContentValues doneVals = new ContentValues();
                        doneVals.put(MediaStore.Downloads.IS_PENDING, 0);
                        resolver.update(uri, doneVals, null, null);
                    } catch (Exception writeErr) {
                        resolver.delete(uri, null, null);
                        throw writeErr;
                    }

                    out.put("ok", true);
                    out.put("filename", safeName);
                    out.put("savedPath", "Download/" + safeName);
                    out.put("bytes", finalBytes);
                    out.put("method", "MediaStore.Downloads");
                    out.put("fallback", false);
                    return out.toString();
                }

                // Android 9 & below (Mi Box 3): write directly to /storage/emulated/0/Download/
                File publicDownloads = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                boolean canWritePublic =
                    ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.WRITE_EXTERNAL_STORAGE)
                        == PackageManager.PERMISSION_GRANTED;

                if (!canWritePublic && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    runOnUiThread(new Runnable() {
                        @Override
                        public void run() {
                            requestStoragePermissionIfNeeded();
                        }
                    });
                }

                File target = null;
                boolean usedFallback = false;

                if (publicDownloads != null) {
                    if (!publicDownloads.exists()) publicDownloads.mkdirs();
                    if (publicDownloads.exists() && publicDownloads.canWrite()) {
                        target = pickUniqueFile(publicDownloads, safeName);
                    }
                }

                if (target == null) {
                    File appDownloads = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                    if (appDownloads != null) {
                        if (!appDownloads.exists()) appDownloads.mkdirs();
                        target = pickUniqueFile(appDownloads, safeName);
                        usedFallback = true;
                    }
                }

                if (target == null) {
                    throw new Exception("Concede el permiso de almacenamiento en Android y vuelve a exportar.");
                }

                FileOutputStream fos = new FileOutputStream(target);
                try {
                    streamFileToOutput(tmp, fos);
                } finally {
                    fos.close();
                }

                try {
                    MediaScannerConnection.scanFile(
                        MainActivity.this,
                        new String[] { target.getAbsolutePath() },
                        new String[] { safeMime },
                        null
                    );
                } catch (Exception ignored) {}

                out.put("ok", true);
                out.put("filename", target.getName());
                out.put("savedPath", target.getAbsolutePath());
                out.put("bytes", target.length());
                out.put("method", usedFallback ? "AppExternalDownloads" : "PublicDownloads");
                out.put("fallback", usedFallback);
                return out.toString();
            } catch (Exception e) {
                try {
                    out.put("ok", false);
                    out.put("error", e.getMessage() != null ? e.getMessage() : "Error guardando el tema en Descargas.");
                } catch (Exception ignored) {}
                return out.toString();
            } finally {
                if (tmp != null && tmp.exists()) {
                    tmp.delete();
                }
            }
        }
    }
}
`;

fs.mkdirSync(path.dirname(mainActivityPath), { recursive: true });
fs.writeFileSync(mainActivityPath, mainActivityJava, 'utf8');

console.log('Patched AndroidManifest.xml, tv_banner.xml, and MainActivity.java (with NexoraNative HTTP + USB bridge) successfully.');
