package app.tilenight.friends;

import android.content.Context;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;

/**
 * Plays the vibrations that web/feel.js describes: bumps of a kind (tick, low, click, thud), at a time in ms, with a strength from 0 to 100.
 * Phones differ a lot, so this uses the best thing each one can do.
 */
final class Buzz {
  private Buzz() { }

  private static final String[] KINDS = {"tick", "low", "click", "thud"};
  private static final int[] MS = {9, 13, 16, 42};        // how long each lasts on a plain motor
  private static final int[] POWER = {150, 130, 215, 255};  // and how hard it runs

  static void play(Context context, String bumps) {
    Vibrator v = (Vibrator) context.getSystemService(Context.VIBRATOR_SERVICE);
    if (v == null || !v.hasVibrator()) return;
    try {
      String[] parts = bumps.split(",");
      int n = Math.min(parts.length, 40);
      int[] kind = new int[n], at = new int[n], strength = new int[n];
      for (int i = 0; i < n; i++) {
        String[] p = parts[i].split(":");
        for (int k = 0; k < KINDS.length; k++) if (KINDS[k].equals(p[0])) kind[i] = k;
        at[i] = Math.max(0, Math.min(5000, Integer.parseInt(p[1])));
        strength[i] = Math.max(1, Math.min(100, Integer.parseInt(p[2])));
      }
      if (Build.VERSION.SDK_INT >= 31 && crisp(v, kind, at, strength)) return;
      if (Build.VERSION.SDK_INT >= 29 && n == 1) {
        int s = strength[0];
        v.vibrate(VibrationEffect.createPredefined(kind[0] == 3 || s >= 90 ? VibrationEffect.EFFECT_HEAVY_CLICK : kind[0] == 2 || s >= 65 ? VibrationEffect.EFFECT_CLICK : VibrationEffect.EFFECT_TICK));
        return;
      }
      plain(v, kind, at, strength);
    } catch (RuntimeException e) { }  // never let a bump break the app
  }

  // Android 12 and up, on phones whose motor has these built in: each bump has its own feel and strength.
  @android.annotation.TargetApi(31)
  private static boolean crisp(Vibrator v, int[] kind, int[] at, int[] strength) {
    int[] all = {VibrationEffect.Composition.PRIMITIVE_TICK, VibrationEffect.Composition.PRIMITIVE_LOW_TICK, VibrationEffect.Composition.PRIMITIVE_CLICK, VibrationEffect.Composition.PRIMITIVE_THUD};
    if (!v.areAllPrimitivesSupported(all)) return false;
    int[] last = v.getPrimitiveDurations(all);
    VibrationEffect.Composition c = VibrationEffect.startComposition();
    int end = 0;
    for (int i = 0; i < kind.length; i++) {
      // The wait counts from the end of the bump before, and the times on the page from the start.
      c.addPrimitive(all[kind[i]], strength[i] / 100f, Math.max(0, at[i] - end));
      end = Math.max(end, at[i]) + last[kind[i]];
    }
    v.vibrate(c.compose());
    return true;
  }

  // Everything else: switch the motor on and off, harder or softer where that is possible, longer or shorter where it isn't.
  private static void plain(Vibrator v, int[] kind, int[] at, int[] strength) {
    boolean soft = Build.VERSION.SDK_INT >= 26 && v.hasAmplitudeControl();
    long[] ms = new long[kind.length * 2];
    int[] power = new int[kind.length * 2];
    int end = 0;
    for (int i = 0; i < kind.length; i++) {
      int on = soft ? MS[kind[i]] : Math.max(6, Math.round(MS[kind[i]] * (.55f + strength[i] / 133f)));
      int start = Math.max(at[i], end);
      ms[i * 2] = start - end;
      ms[i * 2 + 1] = on;
      power[i * 2 + 1] = Math.max(1, POWER[kind[i]] * strength[i] / 100);
      end = start + on;
    }
    if (soft) v.vibrate(VibrationEffect.createWaveform(ms, power, -1));
    else if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createWaveform(ms, -1));
    else v.vibrate(ms, -1);
  }
}
