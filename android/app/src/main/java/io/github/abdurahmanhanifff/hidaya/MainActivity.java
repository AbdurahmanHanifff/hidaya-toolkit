package io.github.abdurahmanhanifff.hidaya;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.window.OnBackInvokedDispatcher;
import android.widget.FrameLayout;
import android.app.WallpaperManager;
import android.content.ContentValues;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import java.io.OutputStream;
import java.io.IOException;
import java.net.HttpURLConnection;
import java.net.URL;

public class MainActivity extends Activity {
    private static final java.util.Set<String> BUNDLED = new java.util.HashSet<>(java.util.Arrays.asList(
            "/index.html",
            "/quran.js",
            "/tajweed.js",
            "/faraid.js",
            "/hadith.js",
            "/quran-font.woff2",
            "/fonts/amiri-arabic-400.woff2",
            "/fonts/amiri-arabic-700.woff2",
            "/fonts/amiri-latin-400.woff2",
            "/fonts/amiri-latin-700.woff2",
            "/fonts/source-400.woff2",
            "/fonts/source-600.woff2",
            "/fonts/source-700.woff2"));
    // Reserved Android domain. The page is read from inside the app, not the internet.
    private static final String HOST = "appassets.androidplatform.net";
    private WebView web;
    private String geoOrigin;
    private GeolocationPermissions.Callback geoCallback;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(14, 107, 80));
        root.addView(web);
        if (Build.VERSION.SDK_INT >= 30) {
            // Keep the page clear of the status bar, navigation bar and keyboard.
            root.setOnApplyWindowInsetsListener((View v, WindowInsets in) -> {
                android.graphics.Insets b = in.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(b.left, b.top, b.right, b.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(root);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (!HOST.equals(u.getHost())) return null;
                String path = u.getPath();
                if (path != null && path.startsWith("/cdn-audio/")) return fetchAudio(path.substring(11));
                if (path == null || !BUNDLED.contains(path)) return null;
                String type;
                if (path.endsWith(".html")) type = "text/html";
                else if (path.endsWith(".js")) type = "text/javascript";
                else type = "font/woff2";
                try {
                    return new WebResourceResponse(type, "utf-8", getAssets().open(path.substring(1)));
                } catch (IOException e) {
                    return null;
                }
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost())) return false;
                if ("https".equals(u.getScheme())) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, u));
                    } catch (ActivityNotFoundException ignored) { }
                }
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback cb) {
                if (!Uri.parse(origin).getHost().equals(HOST)) {
                    cb.invoke(origin, false, false);
                } else if (hasLocation()) {
                    cb.invoke(origin, true, false);
                } else {
                    geoOrigin = origin;
                    geoCallback = cb;
                    requestPermissions(new String[] {Manifest.permission.ACCESS_FINE_LOCATION,
                            Manifest.permission.ACCESS_COARSE_LOCATION}, 1);
                }
            }
        });

        // Only the bundled page loads in this WebView; other links open in the browser.
        web.addJavascriptInterface(new Bridge(), "HidayaApp");

        web.getSettings().setMediaPlaybackRequiresUserGesture(false);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }

        web.loadUrl("https://" + HOST + "/index.html");
    }

    /** Downloads one recitation file for offline listening. Only this audio folder can be reached. */
    private static WebResourceResponse fetchAudio(String file) {
        if (!file.matches("quran/audio/128/ar\\.[a-z]+/[0-9]{1,4}\\.mp3")) return null;
        try {
            HttpURLConnection c = (HttpURLConnection) new URL("https://cdn.islamic.network/" + file).openConnection();
            c.setConnectTimeout(15000);
            c.setReadTimeout(30000);
            if (c.getResponseCode() == 200) {
                return new WebResourceResponse("audio/mpeg", null, c.getInputStream());
            }
            c.disconnect();
        } catch (IOException ignored) { }
        return new WebResourceResponse("text/plain", "utf-8", 502, "Download failed",
                java.util.Collections.emptyMap(), new java.io.ByteArrayInputStream(new byte[0]));
    }

    /** The phone's Back button goes back one screen, and leaves the app from the main menu. */
    private void handleBack() {
        web.evaluateJavascript("window.appBack ? appBack() : false", result -> {
            if (!"true".equals(result)) finish();
        });
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        handleBack();
    }

    private class Bridge {
        /** Sets or saves a wallpaper picture that the bundled page drew. Returns false if it fails. */
        @JavascriptInterface
        public boolean wallpaper(String base64Png, String where) {
            try {
                byte[] png = Base64.decode(base64Png, Base64.DEFAULT);
                if ("save".equals(where)) return savePicture(png);
                Bitmap picture = BitmapFactory.decodeByteArray(png, 0, png.length);
                if (picture == null) return false;
                int target = "lock".equals(where) ? WallpaperManager.FLAG_LOCK : WallpaperManager.FLAG_SYSTEM;
                return WallpaperManager.getInstance(getApplicationContext())
                        .setBitmap(picture, null, true, target) != 0;
            } catch (IOException | RuntimeException e) {
                return false;
            }
        }

        @JavascriptInterface
        public void share(String text) {
            Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
            runOnUiThread(() -> startActivity(Intent.createChooser(send, null)));
        }

        @JavascriptInterface
        public void schedule(String json) {
            Reminders.save(getApplicationContext(), json);
        }

        @JavascriptInterface
        public boolean canNotify() {
            return getSystemService(NotificationManager.class).areNotificationsEnabled();
        }

        @JavascriptInterface
        public void askPermission() {
            if (Build.VERSION.SDK_INT >= 33) {
                runOnUiThread(() -> requestPermissions(new String[] {Manifest.permission.POST_NOTIFICATIONS}, 2));
            }
        }
    }

    private boolean savePicture(byte[] png) throws IOException {
        if (Build.VERSION.SDK_INT < 29) return false; // would need a storage permission
        ContentValues info = new ContentValues();
        info.put(MediaStore.Images.Media.DISPLAY_NAME, "islam-wallpaper-" + System.currentTimeMillis() + ".png");
        info.put(MediaStore.Images.Media.MIME_TYPE, "image/png");
        info.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/IslamAllInOne");
        Uri target = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, info);
        if (target == null) return false;
        try (OutputStream out = getContentResolver().openOutputStream(target)) {
            if (out == null) return false;
            out.write(png);
        }
        return true;
    }

    private boolean hasLocation() {
        return checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                || checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        if (code == 2) {
            web.evaluateJavascript("lastSent=''; syncReminders();", null);
        }
        if (code == 1 && geoCallback != null) {
            geoCallback.invoke(geoOrigin, hasLocation(), false);
            geoCallback = null;
        }
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
