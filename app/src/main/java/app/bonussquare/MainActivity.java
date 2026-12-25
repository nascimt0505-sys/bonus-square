package app.bonussquare;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

public class MainActivity extends Activity {
  private WebView web;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    web = new WebView(this);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(true);
    web.addJavascriptInterface(new Bridge(), "Android");
    web.setWebViewClient(new WebViewClient() {
      // Open web links (privacy policy, licences) in the browser, not inside the app.
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if ("file".equals(u.getScheme())) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { }
        return true;
      }
    });
    // Android 15+ draws edge to edge: keep content clear of the status bar, nav bar and cutouts.
    web.setOnApplyWindowInsetsListener((View v, WindowInsets in) -> {
      int l, t, r, bt;
      if (Build.VERSION.SDK_INT >= 30) {
        android.graphics.Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
        l = i.left; t = i.top; r = i.right; bt = i.bottom;
      } else { l = in.getSystemWindowInsetLeft(); t = in.getSystemWindowInsetTop(); r = in.getSystemWindowInsetRight(); bt = in.getSystemWindowInsetBottom(); }
      v.setPadding(l, t, r, bt);
      return in;
    });
    setContentView(web);
    if (Build.VERSION.SDK_INT >= 33) {
      getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT,
        (OnBackInvokedCallback) this::handleBack);
    }
    web.loadUrl("file:///android_asset/index.html");
  }

  private void handleBack() {
    web.evaluateJavascript("window.backPress?window.backPress():0", v -> { if ("0".equals(v)) finish(); });
  }

  @SuppressWarnings("deprecation")
  @Override public void onBackPressed() { handleBack(); }

  class Bridge {
    // Lets the page turn "Keep screen on" off and on.
    @JavascriptInterface public void keepOn(boolean on) {
      runOnUiThread(() -> { if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); });
    }
    // Lets the page open Android's share sheet for "Share results".
    @JavascriptInterface public void share(String text) {
      Intent i = new Intent(Intent.ACTION_SEND);
      i.setType("text/plain");
      i.putExtra(Intent.EXTRA_TEXT, text);
      runOnUiThread(() -> startActivity(Intent.createChooser(i, null)));
    }
  }
}
