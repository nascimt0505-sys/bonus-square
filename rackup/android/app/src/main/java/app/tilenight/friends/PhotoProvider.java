package app.tilenight.friends;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/** Serves two files from the cache: the camera's new photo, and the photo being shared. Other apps get in only by a granted link. */
public class PhotoProvider extends ContentProvider {
  static final String TAKEN = "taken.jpg", SHARED = "scrabble-board.jpg";

  static File file(Context c, String name) {
    File dir = new File(c.getCacheDir(), "photos");
    dir.mkdirs();
    return new File(dir, name);
  }

  static Uri uri(Context c, String name) { return Uri.parse("content://" + c.getPackageName() + ".photos/" + name); }

  private File find(Uri u) throws FileNotFoundException {
    String name = u.getLastPathSegment();
    if (!TAKEN.equals(name) && !SHARED.equals(name)) throw new FileNotFoundException();
    return file(getContext(), name);
  }

  @Override public boolean onCreate() { return true; }
  @Override public String getType(Uri u) { return "image/jpeg"; }

  @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException {
    return ParcelFileDescriptor.open(find(u), ParcelFileDescriptor.parseMode(mode));
  }

  @Override public Cursor query(Uri u, String[] want, String where, String[] args, String order) {
    File f;
    try { f = find(u); } catch (FileNotFoundException e) { return null; }
    String[] cols = want != null ? want : new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
    Object[] row = new Object[cols.length];
    for (int i = 0; i < cols.length; i++) row[i] = OpenableColumns.DISPLAY_NAME.equals(cols[i]) ? f.getName() : OpenableColumns.SIZE.equals(cols[i]) ? f.length() : null;
    MatrixCursor c = new MatrixCursor(cols, 1);
    c.addRow(row);
    return c;
  }

  @Override public Uri insert(Uri u, ContentValues v) { throw new UnsupportedOperationException(); }
  @Override public int update(Uri u, ContentValues v, String w, String[] a) { throw new UnsupportedOperationException(); }
  @Override public int delete(Uri u, String w, String[] a) { throw new UnsupportedOperationException(); }
}
