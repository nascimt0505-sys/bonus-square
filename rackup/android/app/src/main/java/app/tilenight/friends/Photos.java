package app.tilenight.friends;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.ValueCallback;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

/** Opens the phone's camera or photo picker for the page and passes the picture back. Needs no permissions. */
class Photos {
  private static final int CAMERA = 71, PICK = 72;
  private final Activity activity;
  private ValueCallback<Uri[]> waiting;
  private volatile boolean lost;

  Photos(Activity activity) { this.activity = activity; }

  @SuppressWarnings("deprecation")
  boolean ask(ValueCallback<Uri[]> answer, boolean camera) {
    if (waiting != null) waiting.onReceiveValue(null);
    waiting = answer;
    try {
      if (camera) {
        PhotoProvider.file(activity, PhotoProvider.TAKEN).delete();
        activity.startActivityForResult(link(new Intent(MediaStore.ACTION_IMAGE_CAPTURE), PhotoProvider.TAKEN, MediaStore.EXTRA_OUTPUT, Intent.FLAG_GRANT_WRITE_URI_PERMISSION), CAMERA);
      } else {
        activity.startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"), PICK);
      }
    } catch (ActivityNotFoundException | SecurityException e) {
      Toast.makeText(activity, camera ? "No camera app found" : "No photo app found", Toast.LENGTH_LONG).show();
      waiting = null;
      answer.onReceiveValue(null);
    }
    return true;
  }

  void onResult(int request, int result, Intent data) {
    if (request != CAMERA && request != PICK) return;
    File taken = PhotoProvider.file(activity, PhotoProvider.TAKEN);
    Uri photo = null;
    if (result == Activity.RESULT_OK) {
      if (request == PICK) photo = data == null ? null : data.getData();
      else if (taken.length() > 0) photo = PhotoProvider.uri(activity, PhotoProvider.TAKEN);
    }
    if (waiting != null) {
      waiting.onReceiveValue(photo == null ? null : new Uri[] {photo});
      waiting = null;
    } else if (photo != null) {
      // Android closed the app meanwhile. The page asks for the picture once it has loaded again.
      try {
        if (request == PICK) try (InputStream in = activity.getContentResolver().openInputStream(photo); OutputStream out = new FileOutputStream(taken)) { copy(in, out); }
        lost = true;
      } catch (IOException | RuntimeException e) { /* the picture is gone, so there is nothing to bring back */ }
    }
  }

  String takeLost() {
    if (!lost) return null;
    lost = false;
    try (InputStream in = new FileInputStream(PhotoProvider.file(activity, PhotoProvider.TAKEN))) {
      ByteArrayOutputStream out = new ByteArrayOutputStream();
      copy(in, out);
      return Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
    } catch (IOException e) { return null; }
  }

  void share(String base64) {
    try (OutputStream out = new FileOutputStream(PhotoProvider.file(activity, PhotoProvider.SHARED))) {
      out.write(Base64.decode(base64, Base64.DEFAULT));
    } catch (IOException | IllegalArgumentException e) { return; }
    Intent i = link(new Intent(Intent.ACTION_SEND).setType("image/jpeg"), PhotoProvider.SHARED, Intent.EXTRA_STREAM, 0);
    activity.runOnUiThread(() -> activity.startActivity(Intent.createChooser(i, null)));
  }

  /** Adds the photo's link to an intent and lets only the app that receives it open the photo. */
  private Intent link(Intent i, String name, String extra, int flags) {
    Uri u = PhotoProvider.uri(activity, name);
    i.putExtra(extra, u);
    i.setClipData(ClipData.newRawUri(null, u));
    return i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | flags);
  }

  private static void copy(InputStream in, OutputStream out) throws IOException {
    byte[] buf = new byte[64 * 1024];
    for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
  }
}
