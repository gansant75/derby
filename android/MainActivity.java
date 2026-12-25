package io.github.gansant75.derby;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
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

public final class MainActivity extends Activity {
    private static final String HOME = "https://gansant75.github.io/derby/";
    private static final int DARK = Color.rgb(17, 20, 20);
    private WebView web;
    private LinearLayout message;
    private TextView status;
    private Button retry;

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
        settings.setUserAgentString(settings.getUserAgentString() + " DerbyGuestAndroid/1");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (!request.isForMainFrame()) return true;
                Uri url = request.getUrl();
                if (!"https".equals(url.getScheme())) return true;
                if ("gansant75.github.io".equals(url.getEncodedAuthority())
                    && ("/derby/".equals(url.getEncodedPath()) || "/derby/index.html".equals(url.getEncodedPath()))) return false;
                if ("www.kinopoisk.ru".equals(url.getEncodedAuthority()) && request.hasGesture()) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, url).addCategory(Intent.CATEGORY_BROWSABLE));
                    } catch (ActivityNotFoundException e) {
                        Toast.makeText(MainActivity.this,"Браузер недоступен",Toast.LENGTH_SHORT).show();
                    }
                }
                return true;
            }
            @Override public void onPageCommitVisible(WebView view, String url) {
                if (retry.getVisibility() != View.VISIBLE && url.startsWith(HOME)) message.setVisibility(View.GONE);
            }
            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) showError();
            }
            @Override public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse error) {
                if (request.isForMainFrame() && error.getStatusCode() >= 400) showError();
            }
        });
        open();
    }

    private void open() {
        status.setText("Открываем Derby…");
        retry.setVisibility(View.GONE);
        message.setVisibility(View.VISIBLE);
        web.loadUrl(HOME);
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
        ((FrameLayout)web.getParent()).removeView(web);
        web.destroy();
        super.onDestroy();
    }
}
