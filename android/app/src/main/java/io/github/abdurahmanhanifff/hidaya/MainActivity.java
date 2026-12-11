package io.github.abdurahmanhanifff.hidaya;

import android.Manifest;
import android.annotation.SuppressLint;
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
import android.view.WindowInsetsController;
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
import android.text.TextUtils;
import android.view.Gravity;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.io.IOException;
import java.net.HttpURLConnection;
import java.net.URL;

public class MainActivity extends Activity {
    private static final java.util.Set<String> BUNDLED = new java.util.HashSet<>(java.util.Arrays.asList(
            "/index.html",
            "/manifest.webmanifest",
            "/icon-192.png",
            "/icon-512.png",
            "/quran-font-LICENSE.txt",
            "/tajweed-LICENSE.txt",
            "/fonts/LICENSE.txt",
            "/books/bukhari.js",
            "/books/muslim.js",
            "/books/abudawud.js",
            "/books/tirmidhi.js",
            "/books/nasai.js",
            "/books/ibnmajah.js",
            "/books/malik.js",
            "/quran.js",
            "/tajweed.js",
            "/faraid.js",
            "/hadith.js",
            "/js/adhkar.js",
            "/js/vault.js",
            "/js/history.js",
            "/riwayat/warsh.js",
            "/riwayat/UthmanicWarsh-v-3.0.woff2",
            "/riwayat/qalun.js",
            "/riwayat/UthmanicQaloun-v-3.0.woff2",
            "/riwayat/duri.js",
            "/riwayat/UthmanicDouri-V20.woff2",
            "/riwayat/shubah.js",
            "/riwayat/UthmanicShubah-v-3.0.woff2",
            "/riwayat/bazzi.js",
            "/riwayat/UthmanicBazzi-v-3.0.woff2",
            "/riwayat/susi.js",
            "/riwayat/UthmanicSousi-v-3.0.woff2",
            "/js/tajlearn.js",
            "/js/hajj.js",
            "/js/sources.js",
            "/js/ios-bridge.js",
            "/js/manzil.js",
            "/js/mosque.js",
            "/js/assistant.js",
            "/quran-font.woff2",
            "/fonts/amiri-arabic-400.woff2",
            "/fonts/amiri-arabic-700.woff2",
            "/fonts/amiri-latin-400.woff2",
            "/fonts/amiri-latin-700.woff2",
            "/fonts/source-400.woff2",
            "/fonts/source-600.woff2",
            "/fonts/source-700.woff2",
            "/sw.js"));
    // Reserved Android domain. The page is read from inside the app, not the internet.
    private static final String HOST = "appassets.androidplatform.net";
    private WebView web;
    private Updater updater;
    private String geoOrigin;
    private GeolocationPermissions.Callback geoCallback;
    private FrameLayout frame;
    private LinearLayout pagePanel;
    private WebView pageView;

    // Text another app (for example an AI assistant) shared with us. Only used to fill the search box.
    private String pendingShared = "";

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        try {
            Intent in = getIntent();
            if (in != null && Intent.ACTION_SEND.equals(in.getAction()) && "text/plain".equals(in.getType())) {
                CharSequence t = in.getCharSequenceExtra(Intent.EXTRA_TEXT);
                if (t != null) pendingShared = t.toString().substring(0, Math.min(t.length(), 2000));
            }
        } catch (Throwable ignored) { }
        try { scheduleDailyPrices(); } catch (Throwable ignored) { }

        // Start with the light page surface. The bundled page immediately synchronises
        // this to its actual saved/system theme through Bridge.systemBars().
        final int initialSurface = Color.rgb(247, 244, 236);
        if (Build.VERSION.SDK_INT >= 30) {
            // Explicitly opt into edge-to-edge on Android 11+; Android 15+ enforces this
            // for targetSdk 35+, but earlier versions need the opt-in.
            getWindow().setDecorFitsSystemWindows(false);
        }
        applySystemBars(initialSurface, true);

        web = new WebView(this);
        web.setBackgroundColor(initialSurface);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(initialSurface);
        root.setClipToPadding(false);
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
        frame = root;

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
                else if (path.endsWith(".png")) type = "image/png";
                else if (path.endsWith(".webmanifest")) type = "application/manifest+json";
                else if (path.endsWith(".txt")) type = "text/plain";
                else if (path.endsWith(".woff2")) type = "font/woff2";
                else return null;
                try {
                    return new WebResourceResponse(type, "utf-8", getAssets().open(path.substring(1)));
                } catch (IOException e) {
                    return null;
                }
            }

            /** Remove the duplicate web-page top safe-area gap on Android.
             * The native root view already applies the real status-bar inset. The
             * page's generic 20dp top padding was adding a second blank strip below it.
             */
            @Override
            public void onPageFinished(WebView v, String url) {
                super.onPageFinished(v, url);
                if (v == web && HOST.equals(Uri.parse(url).getHost())) {
                    v.evaluateJavascript(
                            "(function(){"
                            + "var s=document.getElementById('hidaya-android-insets');"
                            + "if(!s){s=document.createElement('style');s.id='hidaya-android-insets';"
                            + "document.head.appendChild(s);}"
                            + "s.textContent='html{padding-top:0!important}body{padding-top:0!important;margin-top:0!important}';"
                            + "})();",
                            null);
                }
            }

            /** If the page's renderer dies, reload instead of taking the whole app down. */
            @Override
            public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) {
                recreate();
                return true;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost())) return false;
                if ("https".equals(u.getScheme())) {
                    if (isMap(u)) openOutside(u);
                    else openPage(u);
                }
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback cb) {
                if (!HOST.equals(Uri.parse(origin).getHost())) {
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

    private static boolean isMap(Uri u) {
        String host = String.valueOf(u.getHost());
        return host.startsWith("maps.") || (host.endsWith("google.com") && String.valueOf(u.getPath()).startsWith("/maps"));
    }

    private void openOutside(Uri u) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, u));
        } catch (ActivityNotFoundException ignored) { }
    }

    /**
     * Shows a web page inside the app. This view deliberately gets no JavaScript bridge,
     * no file access and no location, so outside websites cannot use anything in the app.
     */
    @SuppressLint("SetJavaScriptEnabled")
    private void openPage(Uri first) {
        closePage();
        pagePanel = new LinearLayout(this);
        pagePanel.setOrientation(LinearLayout.VERTICAL);
        pagePanel.setBackgroundColor(Color.WHITE);
        pagePanel.setClickable(true);

        LinearLayout bar = new LinearLayout(this);
        bar.setBackgroundColor(Color.rgb(14, 107, 80));
        bar.setGravity(Gravity.CENTER_VERTICAL);
        TextView close = barButton("\u2715", "Close page");
        close.setOnClickListener(v -> closePage());
        TextView address = new TextView(this);
        address.setTextColor(Color.WHITE);
        address.setSingleLine(true);
        address.setEllipsize(TextUtils.TruncateAt.END);
        address.setText(first.getHost());
        TextView outside = barButton("Browser \u2197", "Open in your browser");
        bar.addView(close);
        bar.addView(address, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1));
        bar.addView(outside);

        final WebView page = new WebView(this);
        WebSettings s = page.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        s.setBuiltInZoomControls(true);
        s.setDisplayZoomControls(false);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        page.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                String scheme = String.valueOf(u.getScheme());
                if (HOST.equals(u.getHost())) return true;
                if (isMap(u) || "mailto".equals(scheme) || "tel".equals(scheme) || "geo".equals(scheme)) {
                    openOutside(u);
                    return true;
                }
                return !"https".equals(scheme);
            }

            @Override
            public void onPageStarted(WebView v, String url, Bitmap icon) {
                address.setText(Uri.parse(url).getHost());
            }
        });
        outside.setOnClickListener(v -> {
            String now = page.getUrl();
            openOutside(now == null ? first : Uri.parse(now));
        });

        pagePanel.addView(bar);
        pagePanel.addView(page, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1));
        frame.addView(pagePanel, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        pageView = page;
        page.loadUrl(first.toString());
    }

    private TextView barButton(String text, String label) {
        TextView t = new TextView(this);
        t.setText(text);
        t.setContentDescription(label);
        t.setTextColor(Color.WHITE);
        t.setTextSize(16);
        int pad = Math.round(16 * getResources().getDisplayMetrics().density);
        t.setPadding(pad, pad, pad, pad);
        return t;
    }

    private void closePage() {
        if (pagePanel == null) return;
        frame.removeView(pagePanel);
        pagePanel.removeView(pageView);
        pageView.destroy();
        pageView = null;
        pagePanel = null;
    }

    /** The phone's Back button goes back one screen, and leaves the app from the main menu. */
    private void handleBack() {
        if (pageView != null) {
            if (pageView.canGoBack()) pageView.goBack();
            else closePage();
            return;
        }
        web.evaluateJavascript("window.appBack ? appBack() : false", result -> {
            if (!"true".equals(result)) finish();
        });
    }

    // API 33+ uses OnBackInvokedDispatcher above; retain this fallback for API 26–32.
    @SuppressLint("GestureBackNavigation")
    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        handleBack();
    }

    /** Applies a theme-matched system-bar surface without relying on deprecated API 35 colours. */
    private void applySystemBars(int surface, boolean darkIcons) {
        android.view.Window window = getWindow();
        window.getDecorView().setBackgroundColor(surface);
        if (Build.VERSION.SDK_INT >= 30) {
            // Transparent bars reveal the decor/root background, which is kept in sync with --bg.
            window.setStatusBarColor(Color.TRANSPARENT);
            window.setNavigationBarColor(Color.TRANSPARENT);
            final int appearance = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                    | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            WindowInsetsController controller = window.getInsetsController();
            if (controller != null) controller.setSystemBarsAppearance(darkIcons ? appearance : 0, appearance);
        } else {
            window.setStatusBarColor(surface);
            window.setNavigationBarColor(surface);
            int flags = window.getDecorView().getSystemUiVisibility();
            flags &= ~(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
            if (darkIcons) flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            window.getDecorView().setSystemUiVisibility(flags);
        }
        if (Build.VERSION.SDK_INT >= 29) {
            window.setStatusBarContrastEnforced(false);
            window.setNavigationBarContrastEnforced(false);
        }
        if (frame != null) frame.setBackgroundColor(surface);
        if (web != null) web.setBackgroundColor(surface);
    }

    private class Bridge {
        /** Synchronises Android system-bar surfaces with the active web-app theme. */
        @JavascriptInterface
        public void systemBars(String color, boolean darkIcons) {
            if (color == null || !color.matches("#[0-9a-fA-F]{6}")) return;
            final int surface;
            try {
                surface = Color.parseColor(color);
            } catch (IllegalArgumentException ignored) {
                return;
            }
            runOnUiThread(() -> applySystemBars(surface, darkIcons));
        }

        /** The build number of this installed app. */
        @JavascriptInterface
        public int appBuild() {
            try {
                android.content.pm.PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
                return Build.VERSION.SDK_INT >= 28 ? (int) info.getLongVersionCode() : info.versionCode;
            } catch (Throwable e) {
                return 0;
            }
        }

        /** False in the Google Play build, which must update only through Google Play. */
        @JavascriptInterface
        public boolean canSelfUpdate() {
            return getResources().getBoolean(R.bool.self_update_enabled);
        }

        /** Downloads a newer APK from this project's releases and opens the installer. */
        @JavascriptInterface
        public String updateStart(String url) {
            try {
                if (!getResources().getBoolean(R.bool.self_update_enabled)) return "bad";
                if (updater == null) {
                    updater = new Updater(MainActivity.this, json -> runOnUiThread(() ->
                            web.evaluateJavascript("window.onUpdateEvent&&onUpdateEvent(" + json + ")", null)));
                }
                return updater.start(url);
            } catch (Throwable e) {
                return "bad";
            }
        }

        /** The latest prices saved by the daily background job, or an empty string. */
        @JavascriptInterface
        public String market() {
            try {
                return getSharedPreferences(PriceJob.PREFS, MODE_PRIVATE).getString("data", "");
            } catch (Throwable e) {
                return "";
            }
        }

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
        public String takeShared() {
            String t = pendingShared;
            pendingShared = "";
            return t == null ? "" : t;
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

    private void scheduleDailyPrices() {
        android.app.job.JobScheduler js = (android.app.job.JobScheduler) getSystemService(JOB_SCHEDULER_SERVICE);
        if (js == null || js.getPendingJob(7001) != null) return;
        js.schedule(new android.app.job.JobInfo.Builder(7001, new android.content.ComponentName(this, PriceJob.class))
                .setPeriodic(24L * 60 * 60 * 1000)
                .setRequiredNetworkType(android.app.job.JobInfo.NETWORK_TYPE_ANY)
                .build());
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
        closePage();
        web.destroy();
        super.onDestroy();
    }
}
