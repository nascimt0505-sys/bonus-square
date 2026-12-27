package app.tilenight.friends;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.View;
import android.view.WindowInsetsController;
import android.widget.FrameLayout;
import android.graphics.Color;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

public class MainActivity extends Activity {
  private WebView web;
  private FrameLayout root;
  private Updater updater;
  private Photos photos;
  private Voice voice;
  private volatile String signIn = "";  // what came back from a browser sign-in, until the page takes it

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    if (b == null) keepSignIn(getIntent());
    web = new WebView(this);
    web.setBackgroundColor(Color.parseColor("#08080A"));
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(true);
    updater = new Updater(this, state -> runOnUiThread(() -> web.evaluateJavascript("window.onAppUpdate&&window.onAppUpdate(" + state + ")", null)));
    web.addJavascriptInterface(new Bridge(), "Android");
    photos = new Photos(this);
    voice = new Voice(this, () -> runOnUiThread(() -> web.evaluateJavascript("window.onNoVoice&&window.onNoVoice()", null)));
    // "Take photo" and "Choose photo" on the page.
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> answer, FileChooserParams p) {
        return photos.ask(answer, p.isCaptureEnabled());
      }
    });
    web.setWebViewClient(new WebViewClient() {
      // Open web links (privacy policy, licences) in the browser, not inside the app.
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if ("file".equals(u.getScheme())) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { }
        return true;
      }
    });
    // Android 15+ draws edge to edge. A WebView ignores its own padding, so it sits inside a
    // FrameLayout that is padded by the status bar, nav bar, cutout and on-screen keyboard.
    // This keeps the top buttons clear of the status bar and text fields above the keyboard.
    root = new FrameLayout(this);
    root.setBackgroundColor(Color.parseColor("#08080A"));
    root.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
    root.setOnApplyWindowInsetsListener((View v, WindowInsets in) -> {
      int l, t, r, bt;
      if (Build.VERSION.SDK_INT >= 30) {
        android.graphics.Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
        l = i.left; t = i.top; r = i.right; bt = i.bottom;
      } else { l = in.getSystemWindowInsetLeft(); t = in.getSystemWindowInsetTop(); r = in.getSystemWindowInsetRight(); bt = in.getSystemWindowInsetBottom(); }
      v.setPadding(l, t, r, bt);
      return Build.VERSION.SDK_INT >= 30 ? WindowInsets.CONSUMED : in.consumeSystemWindowInsets();
    });
    setContentView(root);
    if (Build.VERSION.SDK_INT >= 33) {
      getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT,
        (OnBackInvokedCallback) this::handleBack);
    }
    web.loadUrl("file:///android_asset/index.html");
  }

  // Runs before onResume, which tells the page to look.
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); keepSignIn(i); }

  // The code in the link only works together with a secret the page kept, so a made-up link does nothing.
  private void keepSignIn(Intent i) {
    Uri u = i == null ? null : i.getData();
    if (u != null && "scrabbler".equals(u.getScheme()) && u.getEncodedQuery() != null) signIn = u.getEncodedQuery();
  }

  @Override protected void onDestroy() { updater.close(); voice.close(); super.onDestroy(); }

  @SuppressWarnings("deprecation")
  @Override protected void onActivityResult(int request, int result, Intent data) {
    super.onActivityResult(request, result, data);
    photos.onResult(request, result, data);
  }

  // Coming back from Android's "allow installs" screen: the page carries on with the update.
  @Override protected void onResume() {
    super.onResume();
    web.evaluateJavascript("window.onAppResume&&window.onAppResume()", null);
  }

  private void handleBack() {
    web.evaluateJavascript("window.backPress?window.backPress():0", v -> { if ("0".equals(v)) finish(); });
  }

  @SuppressWarnings("deprecation")
  @Override public void onBackPressed() { handleBack(); }

  class Bridge {
    @JavascriptInterface public String signInResult() { String s = signIn; signIn = ""; return s; }
    // In-app updates. Answers come back through window.onAppUpdate.
    @JavascriptInterface public void checkUpdate() { updater.check(); }
    @JavascriptInterface public void installUpdate() { updater.install(); }
    @JavascriptInterface public boolean canInstall() { return updater.allowed(); }
    @JavascriptInterface public void allowInstalls() { runOnUiThread(updater::openPermission); }
    // Colours the strips behind the status bar and nav bar to match the app's theme.
    // For gradient backgrounds: the strip behind the status bar gets the top colour and the one behind the navigation bar the bottom colour.
    @JavascriptInterface public void setPage(String top, String bottom) {
      runOnUiThread(() -> {
        try { root.setBackground(new android.graphics.drawable.GradientDrawable(android.graphics.drawable.GradientDrawable.Orientation.TOP_BOTTOM, new int[]{Color.parseColor(top), Color.parseColor(top), Color.parseColor(bottom), Color.parseColor(bottom)})); } catch (Exception e) { }
      });
    }
    @JavascriptInterface public void setBars(String colour, boolean dark) {
      runOnUiThread(() -> {
        try { root.setBackgroundColor(Color.parseColor(colour)); } catch (Exception e) { }
        if (Build.VERSION.SDK_INT >= 30) {
          WindowInsetsController c = getWindow().getInsetsController();
          if (c != null) { int m = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS; c.setSystemBarsAppearance(dark ? 0 : m, m); }
        } else {
          View d = getWindow().getDecorView();
          int f = d.getSystemUiVisibility();
          f = dark ? (f & ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR) : (f | View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
          d.setSystemUiVisibility(f);
        }
      });
    }
    // A vibration. Single taps use the phone's own crisp effects where it has them; ms is "on,off,on…".
    @JavascriptInterface public void haptic(String effect, String ms) {
      Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
      if (v == null || !v.hasVibrator()) return;
      try {
        if (Build.VERSION.SDK_INT >= 29 && !effect.isEmpty()) {
          v.vibrate(VibrationEffect.createPredefined("heavy".equals(effect) ? VibrationEffect.EFFECT_HEAVY_CLICK : "click".equals(effect) ? VibrationEffect.EFFECT_CLICK : VibrationEffect.EFFECT_TICK));
          return;
        }
        String[] parts = ms.split(",");
        long[] wave = new long[parts.length + 1];  // Android's patterns start with a wait
        for (int i = 0; i < parts.length; i++) wave[i + 1] = Math.min(1000, Math.max(0, Long.parseLong(parts[i])));
        if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createWaveform(wave, -1)); else v.vibrate(wave, -1);
      } catch (RuntimeException e) { }  // never let a bump break the app
    }
    // The sideways scoreboard: holds the screen sideways even when the phone's rotation lock is on.
    @JavascriptInterface public void sideways(boolean on) {
      runOnUiThread(() -> setRequestedOrientation(on ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED));
    }
    // Lets the page turn "Keep screen on" off and on.
    @JavascriptInterface public void keepOn(boolean on) {
      runOnUiThread(() -> { if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); });
    }
    // A photo that arrived after Android had closed the app to make room for the camera.
    @JavascriptInterface public String lostPhoto() { return photos.takeLost(); }
    @JavascriptInterface public void sharePhoto(String base64) { photos.share(base64); }
    // Says a word out loud in Word check.
    @JavascriptInterface public void say(String text, float rate) { runOnUiThread(() -> voice.say(text, rate)); }
    // Lets the page open Android's share sheet for "Share results".
    @JavascriptInterface public void share(String text) {
      Intent i = new Intent(Intent.ACTION_SEND);
      i.setType("text/plain");
      i.putExtra(Intent.EXTRA_TEXT, text);
      runOnUiThread(() -> startActivity(Intent.createChooser(i, null)));
    }
  }
}
