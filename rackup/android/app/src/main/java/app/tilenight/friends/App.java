package app.tilenight.friends;

import android.app.Application;

/** Starts first, also when a notification arrives while the app is closed. */
public class App extends Application {
  @Override public void onCreate() { super.onCreate(); Push.wake(this); }
}
