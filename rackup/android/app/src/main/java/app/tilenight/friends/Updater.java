package app.tilenight.friends;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Updates the app from its own website: reads version.json, downloads the APK, checks its
 * SHA-256, then hands it to Android's installer, which asks the person and only accepts an APK
 * signed with the same key. Progress goes to the page as JSON through the listener.
 */
class Updater {
  interface Listener { void onUpdate(JSONObject state); }

  private static final int MAX_BYTES = 60 * 1024 * 1024;
  private final Activity activity;
  private final Listener listener;
  private final String base;
  private final String action;
  private final ExecutorService worker = Executors.newSingleThreadExecutor();
  private final BroadcastReceiver receiver = new BroadcastReceiver() {
    @Override public void onReceive(Context c, Intent i) { onInstallStatus(i); }
  };
  private volatile JSONObject latest;
  private volatile boolean busy;

  Updater(Activity activity, Listener listener) {
    this.activity = activity;
    this.listener = listener;
    base = activity.getString(R.string.update_base);
    action = activity.getPackageName() + ".INSTALL_STATUS";
    IntentFilter f = new IntentFilter(action);
    if (Build.VERSION.SDK_INT >= 33) activity.registerReceiver(receiver, f, Context.RECEIVER_NOT_EXPORTED);
    else activity.registerReceiver(receiver, f, activity.getPackageName() + ".INSTALL_STATUS_PERMISSION", null);
  }

  void close() {
    activity.unregisterReceiver(receiver);
    worker.shutdownNow();
  }

  /** Android 8 and later ask the person to allow installs from each app, once. */
  boolean allowed() {
    return Build.VERSION.SDK_INT < 26 || activity.getPackageManager().canRequestPackageInstalls();
  }

  void openPermission() {
    if (Build.VERSION.SDK_INT < 26) return;
    try {
      activity.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + activity.getPackageName())));
    } catch (RuntimeException e) { send("error", "why", "settings"); }
  }

  void check() {
    run(() -> {
      HttpURLConnection c = open("version.json");
      try (InputStream in = c.getInputStream()) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        copy(in, out, 64 * 1024, null);
        JSONObject v = new JSONObject(out.toString("UTF-8"));
        v.getString("sha256");
        latest = v;
        listener.onUpdate(new JSONObject(v.toString()).put("state", v.getInt("code") > currentCode() ? "available" : "current"));
      } finally { c.disconnect(); }
    });
  }

  void install() {
    run(() -> {
      JSONObject v = latest;
      if (v == null || v.getInt("code") <= currentCode()) { send("error", "why", "check"); return; }
      File apk = new File(activity.getCacheDir(), "update.apk");
      try {
        download(v, apk);
        send("installing", null, null);
        commit(apk);
      } finally { apk.delete(); }
    });
  }

  private interface Job { void run() throws Exception; }

  private void run(Job job) {
    if (busy) return;
    busy = true;
    worker.execute(() -> {
      try { job.run(); }
      catch (BadDownload e) { send("error", "why", "file"); }
      catch (IOException | JSONException e) { send("error", "why", "network"); }
      catch (Exception e) { send("error", "why", "install"); }
      finally { busy = false; }
    });
  }

  private static class BadDownload extends IOException { }

  private void download(JSONObject v, File to) throws Exception {
    MessageDigest sha = MessageDigest.getInstance("SHA-256");
    HttpURLConnection c = open("Scrabbler.apk?v=" + v.getInt("code"));
    try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(to)) {
      long total = v.optLong("size", 0);
      int[] shown = {-1};
      copy(in, new OutputStream() {
        @Override public void write(int b) throws IOException { write(new byte[] {(byte) b}, 0, 1); }
        @Override public void write(byte[] b, int o, int n) throws IOException { out.write(b, o, n); sha.update(b, o, n); }
      }, MAX_BYTES, done -> {
        int pc = total > 0 ? (int) Math.min(100, done * 100 / total) : 0;
        if (pc != shown[0]) { shown[0] = pc; send("downloading", "percent", pc); }
      });
    } finally { c.disconnect(); }
    StringBuilder hex = new StringBuilder();
    for (byte b : sha.digest()) hex.append(String.format("%02x", b));
    if (!hex.toString().equalsIgnoreCase(v.getString("sha256"))) throw new BadDownload();
  }

  private void commit(File apk) throws IOException {
    PackageInstaller pi = activity.getPackageManager().getPackageInstaller();
    // Clear anything left over from an update that was started and never finished.
    for (PackageInstaller.SessionInfo old : pi.getMySessions()) {
      try { pi.abandonSession(old.getSessionId()); } catch (RuntimeException e) { /* already gone */ }
    }
    PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
    p.setAppPackageName(activity.getPackageName());
    p.setSize(apk.length());
    int id = pi.createSession(p);
    try (PackageInstaller.Session s = pi.openSession(id)) {
      try (InputStream in = new FileInputStream(apk); OutputStream out = s.openWrite("app", 0, apk.length())) {
        copy(in, out, MAX_BYTES, null);
        s.fsync(out);
      }
      Intent i = new Intent(action).setPackage(activity.getPackageName());
      // The installer adds its answer to this intent, so it has to be mutable.
      int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
      s.commit(PendingIntent.getBroadcast(activity, id, i, flags).getIntentSender());
    }
  }

  @SuppressWarnings("deprecation")
  private void onInstallStatus(Intent i) {
    int st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
    if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
      Intent ask = i.getParcelableExtra(Intent.EXTRA_INTENT);
      try { activity.startActivity(ask); send("confirm", null, null); }
      catch (RuntimeException e) { send("error", "why", "install"); }
    } else if (st == PackageInstaller.STATUS_FAILURE_ABORTED) send("cancelled", null, null);
    else if (st != PackageInstaller.STATUS_SUCCESS) send("error", "why", st == PackageInstaller.STATUS_FAILURE_STORAGE ? "storage" : "install");
  }

  private HttpURLConnection open(String path) throws IOException {
    HttpURLConnection c = (HttpURLConnection) new URL(base + path).openConnection();
    c.setConnectTimeout(15000);
    c.setReadTimeout(30000);
    c.setUseCaches(false);
    if (c.getResponseCode() != 200) { c.disconnect(); throw new IOException("HTTP error"); }
    return c;
  }

  private interface Progress { void at(long done); }

  private static void copy(InputStream in, OutputStream out, long max, Progress p) throws IOException {
    byte[] buf = new byte[64 * 1024];
    long done = 0;
    for (int n; (n = in.read(buf)) > 0; ) {
      done += n;
      if (done > max) throw new BadDownload();
      out.write(buf, 0, n);
      if (p != null) p.at(done);
    }
  }

  @SuppressWarnings("deprecation")
  private int currentCode() throws Exception {
    PackageInfo i = activity.getPackageManager().getPackageInfo(activity.getPackageName(), 0);
    return i.versionCode;
  }

  private void send(String state, String key, Object value) {
    try {
      JSONObject o = new JSONObject().put("state", state);
      if (key != null) o.put(key, value);
      listener.onUpdate(o);
    } catch (JSONException e) { throw new IllegalStateException(e); }
  }
}
