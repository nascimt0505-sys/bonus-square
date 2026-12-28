package app.tilenight.friends;

import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import java.util.ArrayList;
import java.util.List;

/**
 * The app's icon. Android has no way to change an icon, so the manifest has one way into the app for each logo, and
 * exactly one of them is switched on. tools/make-logos.mjs writes those entries and the list in res/values/logos.xml.
 */
class Logo {
  private static final String KEY = "logo";
  private static final int ON = PackageManager.COMPONENT_ENABLED_STATE_ENABLED, OFF = PackageManager.COMPONENT_ENABLED_STATE_DISABLED;

  private static SharedPreferences prefs(Context c) { return c.getSharedPreferences("logo", Context.MODE_PRIVATE); }
  private static String[] ids(Context c) { return c.getResources().getStringArray(R.array.logo_ids); }

  /** The first logo keeps the name the app's only entry always had, so icons already on Home Screens stay put. */
  private static ComponentName entry(Context c, String id) {
    return new ComponentName(c, "app.tilenight.friends." + (id.equals(ids(c)[0]) ? "MainActivity" : "Logo_" + id));
  }

  static String chosen(Context c) {
    String want = prefs(c).getString(KEY, "");
    for (String id : ids(c)) if (id.equals(want)) return id;
    return ids(c)[0];
  }

  static void choose(Context c, String id) { prefs(c).edit().putString(KEY, id).apply(); }

  /** Switches the icon to the chosen one, if it isn't already. */
  static void apply(Context c) {
    PackageManager pm = c.getPackageManager();
    String want = chosen(c), first = ids(c)[0];
    List<ComponentName> change = new ArrayList<>();
    try {
      // The new one goes first, so there is always a way into the app.
      if (!isOn(pm, entry(c, want), want.equals(first))) change.add(entry(c, want));
      for (String id : ids(c)) if (!id.equals(want) && isOn(pm, entry(c, id), id.equals(first))) change.add(entry(c, id));
      if (change.isEmpty()) return;
      if (Build.VERSION.SDK_INT >= 33) {
        List<PackageManager.ComponentEnabledSetting> all = new ArrayList<>();
        for (ComponentName n : change) all.add(new PackageManager.ComponentEnabledSetting(n, n.equals(entry(c, want)) ? ON : OFF, PackageManager.DONT_KILL_APP));
        pm.setComponentEnabledSettings(all);
      } else for (ComponentName n : change) pm.setComponentEnabledSetting(n, n.equals(entry(c, want)) ? ON : OFF, PackageManager.DONT_KILL_APP);
    } catch (RuntimeException e) { /* the old icon stays */ }
  }

  private static boolean isOn(PackageManager pm, ComponentName n, boolean normally) {
    int s = pm.getComponentEnabledSetting(n);
    return s == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT ? normally : s == ON;
  }
}
