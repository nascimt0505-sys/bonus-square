package app.tilenight.friends;

import android.content.Context;
import android.speech.tts.TextToSpeech;
import java.util.Locale;

/** Reads words out loud with the phone's own voice. It starts the first time it is asked, and is used on the main thread only. */
class Voice {
  private final Context context;
  private final Runnable failed;
  private TextToSpeech tts;
  private boolean ready;
  private String next;  // what to say once the voice has started
  private float nextRate;

  Voice(Context context, Runnable failed) { this.context = context.getApplicationContext(); this.failed = failed; }

  void say(String text, float rate) {
    if (ready) { speak(text, rate); return; }
    next = text; nextRate = rate;
    if (tts == null) tts = new TextToSpeech(context, this::started);
  }

  private void started(int status) {
    if (tts == null) { if (status != TextToSpeech.SUCCESS) failed.run(); return; }
    boolean ok = status == TextToSpeech.SUCCESS && (tts.setLanguage(Locale.US) >= 0 || tts.setLanguage(Locale.ENGLISH) >= 0);
    if (!ok) { close(); failed.run(); return; }  // a later tap tries again, in case a voice has been added
    ready = true;
    if (next != null) speak(next, nextRate);
    next = null;
  }

  private void speak(String text, float rate) {
    tts.setSpeechRate(rate);
    if (tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "word") != TextToSpeech.SUCCESS) { close(); failed.run(); }
  }

  void close() { ready = false; next = null; if (tts != null) { tts.shutdown(); tts = null; } }
}
