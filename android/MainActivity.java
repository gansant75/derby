package io.github.gansant75.derby;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.DownloadListener;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Collections;

public final class MainActivity extends Activity {
    private static final String HOME = "https://gansant75.github.io/derby/";
    private static final String BUNDLE = HOME + "index.html?bundled=1";
    private static final String APK = HOME + "Derby.apk";
    private static final int DARK = Color.rgb(17, 20, 20);
    private WebView web;
    private LinearLayout message;
    private TextView status;
    private Button retry;
    // shouldInterceptRequest runs off the UI thread.
    private volatile boolean bundled;
    private final Runnable networkTimeout = new Runnable() {
        @Override public void run() {
            if (!bundled) openBundle();
        }
    };

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(DARK);
        if (Build.VERSION.SDK_INT >= 35) {
            root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
                @Override public WindowInsets onApplyWindowInsets(View view, WindowInsets insets) {
                    android.graphics.Insets edges = insets.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                    view.setPadding(edges.left, edges.top, edges.right, edges.bottom);
                    return insets;
                }
            });
        }
        web = new WebView(this);
        web.setBackgroundColor(DARK);
        root.addView(web);
        message = new LinearLayout(this);
        message.setOrientation(LinearLayout.VERTICAL);
        message.setGravity(Gravity.CENTER);
        message.setBackgroundColor(DARK);
        message.setPadding(40,40,40,40);
        status = new TextView(this);
        status.setTextColor(Color.rgb(248,223,170));
        status.setTextSize(20);
        status.setGravity(Gravity.CENTER);
        message.addView(status);
        retry = new Button(this);
        retry.setText("Попробовать ещё раз");
        retry.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { open(); }
        });
        message.addView(retry);
        root.addView(message);
        setContentView(root);

        WebSettings settings = web.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        settings.setUserAgentString(settings.getUserAgentString() + " DerbyGuestAndroid/2 DerbyVersion/1.1");
        web.setDownloadListener(new DownloadListener() {
            @Override public void onDownloadStart(String url, String agent, String disposition,
                                                    String mimeType, long length) {
                if (isUpdate(url) && isGuestPage(web.getUrl())) openBrowser(Uri.parse(url));
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (!request.isForMainFrame()) return true;
                Uri url = request.getUrl();
                if (!"https".equals(url.getScheme())) return true;
                if (isGuestPage(url.toString())) return false;
                if (isUpdate(url.toString())) {
                    if (request.hasGesture() && !request.isRedirect() && "GET".equals(request.getMethod())
                        && isGuestPage(view.getUrl())) openBrowser(url);
                    return true;
                }
                if ("www.kinopoisk.ru".equals(url.getEncodedAuthority()) && request.hasGesture()) {
                    openBrowser(url);
                }
                return true;
            }
            @Override public void onPageStarted(WebView view, String url, Bitmap icon) {
                if (!isGuestPage(url)) return;
                bundled = isBundlePage(url);
                view.removeCallbacks(networkTimeout);
                if (!bundled) view.postDelayed(networkTimeout, 10000);
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return bundledAsset(request);
            }
            @Override public void onPageCommitVisible(WebView view, String url) {
                if (isGuestPage(url) && bundled == isBundlePage(url)) {
                    view.removeCallbacks(networkTimeout);
                    if (retry.getVisibility() != View.VISIBLE) message.setVisibility(View.GONE);
                }
            }
            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) loadFailed(request.getUrl().toString());
            }
            @Override public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse error) {
                if (request.isForMainFrame() && error.getStatusCode() >= 400) loadFailed(request.getUrl().toString());
            }
        });
        open();
    }

    private static boolean isGuestPage(String address) {
        if (address == null) return false;
        Uri uri = Uri.parse(address);
        return "https".equals(uri.getScheme()) && "gansant75.github.io".equals(uri.getEncodedAuthority())
            && ("/derby/".equals(uri.getEncodedPath()) || "/derby/index.html".equals(uri.getEncodedPath()));
    }

    private static boolean isBundlePage(String url) {
        return BUNDLE.equals(url) || (url != null && url.startsWith(BUNDLE + "#"));
    }

    private static boolean isUpdate(String url) {
        if (APK.equals(url)) return true;
        String prefix = APK + "?build=";
        return url != null && url.startsWith(prefix) && url.substring(prefix.length()).matches("[1-9][0-9]{0,9}");
    }

    private void openBrowser(Uri url) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, url).addCategory(Intent.CATEGORY_BROWSABLE));
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "Браузер недоступен", Toast.LENGTH_SHORT).show();
        }
    }

    private WebResourceResponse bundledAsset(WebResourceRequest request) {
        if (!"GET".equals(request.getMethod())) return null;
        Uri uri = request.getUrl();
        if (!"https".equals(uri.getScheme()) || !"gansant75.github.io".equals(uri.getEncodedAuthority())) return null;
        String path = uri.getEncodedPath();
        if (path == null || !path.startsWith("/derby/")) return null;
        String name = path.substring("/derby/".length());
        String mime;
        if (request.isForMainFrame()) {
            if (!isBundlePage(uri.toString())) return null;
            mime = "text/html";
        } else {
            if (!bundled) return null;
            // Only exact, encoded path matches. API, artwork and version checks stay online.
            switch (name) {
                case "derby.js": case "pwa.js": case "updates.js": mime = "application/javascript"; break;
                case "derby.css": case "pwa.css": case "updates.css": mime = "text/css"; break;
                case "icon-180.png": case "icon-192.png": mime = "image/png"; break;
                case "manifest.webmanifest": mime = "application/manifest+json"; break;
                case "schedule.json": mime = "application/json"; break;
                default: return null;
            }
        }
        try {
            InputStream data = getAssets().open("www/" + name);
            return new WebResourceResponse(mime, "image/png".equals(mime) ? null : "UTF-8", 200, "OK",
                Collections.singletonMap("Cache-Control", "no-store"), data);
        } catch (IOException e) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    if (bundled && !isDestroyed() && !isFinishing()) showError();
                }
            });
            return new WebResourceResponse("text/plain", "UTF-8", 503, "Bundle unavailable",
                Collections.singletonMap("Cache-Control", "no-store"), new ByteArrayInputStream(new byte[0]));
        }
    }

    private void open() {
        status.setText("Открываем Derby…");
        retry.setVisibility(View.GONE);
        message.setVisibility(View.VISIBLE);
        bundled = false;
        web.removeCallbacks(networkTimeout);
        web.postDelayed(networkTimeout, 10000);
        web.loadUrl(HOME);
    }

    private void loadFailed(String url) {
        if (bundled != isBundlePage(url)) return; // A cancelled online load can still report an error.
        if (bundled) showError();
        else openBundle();
    }

    private void openBundle() {
        web.removeCallbacks(networkTimeout);
        bundled = true;
        web.stopLoading();
        web.loadUrl(BUNDLE);
    }

    private void showError() {
        status.setText("Не удалось открыть Derby. Проверьте подключение к интернету.");
        message.setVisibility(View.VISIBLE);
        retry.setVisibility(View.VISIBLE);
    }
    @Override public void onBackPressed() {
        if (message.getVisibility() != View.VISIBLE && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }
    @Override public void onPause() { web.onPause(); super.onPause(); }
    @Override public void onResume() { super.onResume(); web.onResume(); }
    @Override public void onDestroy() {
        web.removeCallbacks(networkTimeout);
        ((FrameLayout)web.getParent()).removeView(web);
        web.destroy();
        super.onDestroy();
    }
}
