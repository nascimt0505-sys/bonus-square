package app.tilenight.friends;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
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

/** The app itself. The launcher opens it through one of the logo entries in the manifest, see Logo. */
public class AppActivity extends Activity {
  private WebView web;
  private FrameLayout root;
  private Updater updater;
  private Photos photos;
  private Voice voice;
  private final Push.Page page = js -> runOnUiThread(() -> web.evaluateJavascript(js, null));
  private boolean full;  // a game fills the whole screen, see immersive
  private int cutout;    // the window's own cutout mode, to go back to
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
    s.setMediaPlaybackRequiresUserGesture(false);  // so the opening can be heard
    updater = new Updater(this, state -> runOnUiThread(() -> web.evaluateJavascript("window.onAppUpdate&&window.onAppUpdate(" + state + ")", null)));
    web.addJavascriptInterface(new Bridge(), "Android");
    Push.attach(page);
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
        int bars = WindowInsets.Type.systemBars() | WindowInsets.Type.ime(), cut = WindowInsets.Type.displayCutout();
        // In full screen the page draws behind the camera hole too, and is told where it is.
        android.graphics.Insets i = in.getInsets(full ? bars : bars | cut), c = full ? in.getInsets(cut) : android.graphics.Insets.NONE;
        float d = getResources().getDisplayMetrics().density;
        web.evaluateJavascript("window.onEdges&&window.onEdges(" + c.left / d + "," + c.top / d + "," + c.right / d + "," + c.bottom / d + ")", null);
        l = i.left; t = i.top; r = i.right; bt = i.bottom;
        if (full && in.isVisible(WindowInsets.Type.statusBars()) && !in.isVisible(WindowInsets.Type.ime())) { v.removeCallbacks(hide); v.postDelayed(hide, 300); }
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

  @Override protected void onDestroy() { Push.detach(page); updater.close(); voice.close(); super.onDestroy(); }

  @SuppressWarnings("deprecation")
  @Override protected void onActivityResult(int request, int result, Intent data) {
    super.onActivityResult(request, result, data);
    photos.onResult(request, result, data);
  }

  // Swapped once the app is out of sight, because some phones close an app whose icon changes.
  @Override protected void onStop() { super.onStop(); Logo.apply(this); }

  // Coming back from Android's "allow installs" screen: the page carries on with the update.
  @Override protected void onResume() {
    super.onResume();
    web.evaluateJavascript("window.onAppResume&&window.onAppResume()", null);
  }

  @SuppressWarnings("deprecation")
  private static final int BARE = View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY;

  // Android brings the bars back by itself after a notification, the keyboard, a dialog or another app. While a game
  // fills the screen they go away again: when the window gets the focus back, and when the insets say that they are there.
  @SuppressWarnings("deprecation")
  private void hideBars() {
    if (!full) return;
    if (Build.VERSION.SDK_INT >= 30) {
      WindowInsetsController c = getWindow().getInsetsController();
      if (c == null) return;
      c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
      c.hide(WindowInsets.Type.systemBars());
    } else {
      View d = getWindow().getDecorView();
      d.setSystemUiVisibility(d.getSystemUiVisibility() | BARE);
    }
  }
  private final Runnable hide = this::hideBars;

  @Override public void onWindowFocusChanged(boolean has) {
    super.onWindowFocusChanged(has);
    if (has && full) { hideBars(); root.removeCallbacks(hide); root.postDelayed(hide, 400); }
  }

  private void handleBack() {
    web.evaluateJavascript("window.backPress?window.backPress():0", v -> { if ("0".equals(v)) finish(); });
  }

  @SuppressWarnings("deprecation")
  @Override public void onBackPressed() { handleBack(); }

  class Bridge {
    @JavascriptInterface public String signInResult() { String s = signIn; signIn = ""; return s; }
    // Notifications, see web/push.js. Answers come back through window.onPush.
    @JavascriptInterface public void pushOn(String appId, boolean ask) { Push.on(AppActivity.this, appId, ask); }
    @JavascriptInterface public void pushOff() { Push.off(); }
    @JavascriptInterface public void pushTag(String key, String value) { Push.tag(key, value); }
    @JavascriptInterface public String pushOpened() { return Push.takeOpened(); }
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
    // Hides the status and navigation bars while a game fills the screen. A swipe from the edge shows them for a moment.
    @SuppressWarnings("deprecation")
    @JavascriptInterface public void immersive(boolean on) {
      runOnUiThread(() -> {
        if (on == full) { if (on) hideBars(); return; }
        full = on;
        if (Build.VERSION.SDK_INT >= 30) {
          WindowManager.LayoutParams p = getWindow().getAttributes();
          if (on) cutout = p.layoutInDisplayCutoutMode;
          p.layoutInDisplayCutoutMode = on ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS : cutout;
          getWindow().setAttributes(p);
        }
        if (on) hideBars();
        else if (Build.VERSION.SDK_INT >= 30) {
          WindowInsetsController c = getWindow().getInsetsController();
          if (c != null) c.show(WindowInsets.Type.systemBars());
        } else {
          View d = getWindow().getDecorView();
          d.setSystemUiVisibility(d.getSystemUiVisibility() & ~BARE);
        }
        root.requestApplyInsets();
      });
    }
    // The app's icon on the phone, by the ids in web/logos.js.
    @JavascriptInterface public String logo() { return Logo.chosen(AppActivity.this); }
    @JavascriptInterface public void setLogo(String id) { Logo.choose(AppActivity.this, id); }
    // A vibration, as "kind:when:strength,...", see Buzz.
    @JavascriptInterface public void buzz(String bumps) { Buzz.play(AppActivity.this, bumps); }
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
