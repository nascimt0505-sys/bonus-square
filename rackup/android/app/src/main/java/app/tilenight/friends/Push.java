package app.tilenight.friends;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;
import com.onesignal.Continue;
import com.onesignal.OneSignal;
import com.onesignal.notifications.INotificationClickEvent;
import com.onesignal.notifications.INotificationClickListener;
import com.onesignal.notifications.INotificationLifecycleListener;
import com.onesignal.notifications.INotificationWillDisplayEvent;
import com.onesignal.user.subscriptions.IPushSubscriptionObserver;
import com.onesignal.user.subscriptions.PushSubscriptionChangedState;
import org.json.JSONObject;

/**
 * Phone notifications, sent through OneSignal. web/push.js decides everything. OneSignal is not started until someone turns
 * notifications on, so it knows nothing about the phones of people who don't use them.
 */
final class Push {
  private Push() { }

  /** What the page hears about: this phone's id and permission, a notification that came in while the app is open, or a tap on one. */
  interface Page { void run(String js); }

  private static final String ID = "app_id";
  private static volatile Page page;
  private static volatile String opened = "";  // what a tapped notification opens, until the page takes it
  private static boolean started;

  private static SharedPreferences prefs(Context c) { return c.getSharedPreferences("push", Context.MODE_PRIVATE); }

  static void attach(Page p) { page = p; }
  static void detach(Page p) { if (page == p) page = null; }
  static String takeOpened() { String s = opened; opened = ""; return s; }
  private static void tell(String js) { Page p = page; if (p != null) p.run(js); }

  /** Someone turned notifications on before, so be ready for them. */
  static void wake(Context c) {
    String id = prefs(c).getString(ID, "");
    if (!id.isEmpty()) start(c, id);
  }

  private static synchronized void start(Context c, String id) {
    if (started) return;
    started = true;
    channels(c);
    OneSignal.initWithContext(c.getApplicationContext(), id);
    OneSignal.getNotifications().addClickListener(new INotificationClickListener() {
      @Override public void onClick(INotificationClickEvent e) {
        JSONObject d = e.getNotification().getAdditionalData();
        opened = d == null ? "" : d.optString("open", "");
        tell("window.onPushOpened&&window.onPushOpened()");
      }
    });
    // The app is on screen, so it shows the news itself.
    OneSignal.getNotifications().addForegroundLifecycleListener(new INotificationLifecycleListener() {
      @Override public void onWillDisplay(INotificationWillDisplayEvent e) {
        e.preventDefault();
        tell("window.onPushNews&&window.onPushNews()");
      }
    });
    OneSignal.getUser().getPushSubscription().addObserver(new IPushSubscriptionObserver() {
      @Override public void onPushSubscriptionChange(PushSubscriptionChangedState s) { report(false); }
    });
  }

  /** The kinds, so each can be changed in Android's own settings too. The ids are the kinds in server/push.js. */
  private static void channels(Context c) {
    if (Build.VERSION.SDK_INT < 26) return;
    NotificationManager m = c.getSystemService(NotificationManager.class);
    add(m, "turn", "Your turn", NotificationManager.IMPORTANCE_HIGH);
    add(m, "friend", "Friends", NotificationManager.IMPORTANCE_DEFAULT);
    add(m, "nudge", "Nudges", NotificationManager.IMPORTANCE_HIGH);
    add(m, "daily", "Daily puzzles", NotificationManager.IMPORTANCE_DEFAULT);
    add(m, "update", "New versions", NotificationManager.IMPORTANCE_LOW);
  }
  @android.annotation.TargetApi(26)
  private static void add(NotificationManager m, String id, String name, int how) {
    NotificationChannel n = new NotificationChannel(id, name, how);
    n.enableVibration(true);
    m.createNotificationChannel(n);
  }

  /** ask: show Android's question, or the way to its settings if the answer was no before. */
  static void on(Context c, String id, boolean ask) {
    prefs(c).edit().putString(ID, id).apply();
    start(c, id);
    if (!ask) {
      if (OneSignal.getNotifications().getPermission()) optIn();
      report(false);
      return;
    }
    OneSignal.getNotifications().requestPermission(true, Continue.with(r -> {
      if (OneSignal.getNotifications().getPermission()) optIn();
      report(true);
    }));
  }

  private static void optIn() { if (!OneSignal.getUser().getPushSubscription().getOptedIn()) OneSignal.getUser().getPushSubscription().optIn(); }

  static void off() { if (started) OneSignal.getUser().getPushSubscription().optOut(); }

  static void tag(String key, String value) {
    if (!started) return;
    if (value.isEmpty()) OneSignal.getUser().removeTag(key); else OneSignal.getUser().addTag(key, value);
  }

  private static void report(boolean asked) {
    String id = OneSignal.getUser().getPushSubscription().getId();
    if (id == null || id.startsWith("local-")) id = "";
    tell("window.onPush&&window.onPush({id:" + JSONObject.quote(id) + ",allowed:" + OneSignal.getNotifications().getPermission() + ",asked:" + asked + "})");
  }
}
