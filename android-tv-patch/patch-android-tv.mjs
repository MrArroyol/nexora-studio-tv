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

if (!xml.includes('android:banner=')) {
  xml = xml.replace('<application', '<application android:banner="@drawable/tv_banner"');
}

if (!xml.includes('android:screenOrientation')) {
  xml = xml.replace(
    'android:launchMode="singleTask"',
    'android:launchMode="singleTask"\n            android:screenOrientation="landscape"'
  );
}

if (!xml.includes('android.intent.category.LEANBACK_LAUNCHER')) {
  xml = xml.replace(
    '<category android:name="android.intent.category.LAUNCHER" />',
    `<category android:name="android.intent.category.LAUNCHER" />\n                <category android:name="android.intent.category.LEANBACK_LAUNCHER" />`
  );
}

fs.writeFileSync(manifestPath, xml, 'utf8');

// 3. Patch MainActivity.java: Keep Screen On, Immersive Fullscreen, Autoplay without gesture, Mixed Content (Azteca 7 / Canal 5 HTTP streams!)
const mainActivityJava = `package com.nexorastudio.tv;

import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebSettings;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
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

    private void configureTvWebView() {
        if (getBridge() != null && getBridge().getWebView() != null) {
            WebView webView = getBridge().getWebView();
            WebSettings settings = webView.getSettings();
            settings.setMediaPlaybackRequiresUserGesture(false);
            settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
            settings.setDomStorageEnabled(true);
            settings.setDatabaseEnabled(true);
            settings.setAllowFileAccess(true);
            settings.setAllowContentAccess(true);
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
}
`;

fs.mkdirSync(path.dirname(mainActivityPath), { recursive: true });
fs.writeFileSync(mainActivityPath, mainActivityJava, 'utf8');

console.log('Patched AndroidManifest.xml, tv_banner.xml, and MainActivity.java for Android TV (Mi Box 3) successfully.');
