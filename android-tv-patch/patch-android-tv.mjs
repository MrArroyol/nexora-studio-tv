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
    <uses-feature android:name="android.software.leanback" android:required="false" />
    <uses-feature android:name="android.hardware.touchscreen" android:required="false" />
`;

if (!xml.includes('android.software.leanback')) {
  xml = xml.replace('<application', `${tvDeclarations}\n    <application`);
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
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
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
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

public class MainActivity extends BridgeActivity {
    private boolean bridgeAttached = false;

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
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_EXTERNAL_STORAGE)
                != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(
                    this,
                    new String[] { Manifest.permission.READ_EXTERNAL_STORAGE },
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
            if (!bridgeAttached) {
                webView.addJavascriptInterface(new NexoraNativeBridge(), "NexoraNative");
                bridgeAttached = true;
            }
        }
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
        public String listLocalThemes() {
            JSONArray arr = new JSONArray();
            Set<String> seen = new HashSet<>();
            List<File> dirs = new ArrayList<>();

            dirs.add(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS));
            dirs.add(Environment.getExternalStorageDirectory());
            dirs.add(new File("/sdcard/Download"));

            // Also scan mounted USB drives under /storage/
            File storageRoot = new File("/storage");
            File[] volumes = storageRoot.listFiles();
            if (volumes != null) {
                for (File vol : volumes) {
                    if (vol.isDirectory() && !"self".equals(vol.getName())) {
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

        @JavascriptInterface
        public String cacheRemoteMedia(String rawUrl) {
            JSONObject out = new JSONObject();
            HttpURLConnection conn = null;
            try {
                if (rawUrl == null || (!rawUrl.startsWith("http://") && !rawUrl.startsWith("https://"))) {
                    throw new Exception("URL inválida para caché local.");
                }
                MessageDigest md = MessageDigest.getInstance("SHA-1");
                byte[] digest = md.digest(rawUrl.getBytes(StandardCharsets.UTF_8));
                StringBuilder hex = new StringBuilder();
                for (byte b : digest) {
                    hex.append(String.format("%02x", b));
                }

                String ext = ".mp4";
                String lower = rawUrl.toLowerCase();
                if (lower.contains(".webm")) ext = ".webm";
                else if (lower.contains(".png")) ext = ".png";
                else if (lower.contains(".jpg") || lower.contains(".jpeg")) ext = ".jpg";
                else if (lower.contains(".webp")) ext = ".webp";

                File cacheDir = new File(getCacheDir(), "nexora_media");
                if (!cacheDir.exists()) cacheDir.mkdirs();
                File target = new File(cacheDir, hex.toString() + ext);

                if (target.exists() && target.length() > 1024) {
                    out.put("ok", true);
                    out.put("path", target.getAbsolutePath());
                    out.put("cached", true);
                    return out.toString();
                }

                String currentUrl = rawUrl;
                int redirects = 0;
                while (redirects < 7) {
                    URL url = new URL(currentUrl);
                    conn = (HttpURLConnection) url.openConnection();
                    conn.setInstanceFollowRedirects(false);
                    conn.setConnectTimeout(15000);
                    conn.setReadTimeout(60000);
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
                        throw new Exception("HTTP " + code);
                    }

                    File tmp = new File(cacheDir, hex.toString() + ext + ".tmp");
                    InputStream in = new BufferedInputStream(conn.getInputStream());
                    FileOutputStream fos = new FileOutputStream(tmp);
                    byte[] buf = new byte[16384];
                    int read;
                    long total = 0;
                    long maxBytes = 60L * 1024L * 1024L;
                    while ((read = in.read(buf)) != -1) {
                        total += read;
                        if (total > maxBytes) {
                            fos.close();
                            in.close();
                            tmp.delete();
                            conn.disconnect();
                            throw new Exception("Archivo supera 60 MB para caché.");
                        }
                        fos.write(buf, 0, read);
                    }
                    fos.flush();
                    fos.close();
                    in.close();
                    conn.disconnect();

                    if (target.exists()) target.delete();
                    tmp.renameTo(target);

                    out.put("ok", true);
                    out.put("path", target.getAbsolutePath());
                    out.put("cached", false);
                    return out.toString();
                }
                throw new Exception("Demasiadas redirecciones.");
            } catch (Exception e) {
                if (conn != null) conn.disconnect();
                try {
                    out.put("ok", false);
                    out.put("error", e.getMessage() != null ? e.getMessage() : "Error de caché");
                } catch (Exception ignored) {}
                return out.toString();
            }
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
    }
}
`;

fs.mkdirSync(path.dirname(mainActivityPath), { recursive: true });
fs.writeFileSync(mainActivityPath, mainActivityJava, 'utf8');

console.log('Patched AndroidManifest.xml, tv_banner.xml, and MainActivity.java (with NexoraNative HTTP + USB bridge) successfully.');
