// Photos as students pick them.
//
// iPhones save photos as HEIC. Only Safari can draw one; Chrome, Edge and
// Firefox cannot, so a HEIC picked on a computer or an Android phone failed
// to preview and failed to upload ("not-an-image"), and Windows often gives
// such a file no type at all. A HEIC is converted to a JPEG in the browser
// before anything else touches it. The converter (heic-to, libheif built for
// the browser, about 3 MB) is only downloaded the first time someone picks a
// HEIC, so nobody else pays for it.

const HEIC_NAME = /\.(heic|heif)$/i;

// For every <input type="file">: lets a HEIC be picked where the file dialog
// would otherwise filter it out.
export const IMAGE_ACCEPT = "image/*,.heic,.heif";

export const looksHeic = (file) =>
  /^image\/hei[cf](-sequence)?$/i.test(file?.type || "") || HEIC_NAME.test(file?.name || "");

const readable = (message) => Object.assign(new Error(message), { readable: true });

// A file any browser can draw: the same file, or a JPEG made from a HEIC.
// Throws an Error with a message fit to show the student.
export async function usableImage(file) {
  if (!file) throw readable("Pick a picture first.");
  if (!looksHeic(file)) {
    if (file.type && !file.type.startsWith("image/")) throw readable("That file is not a picture.");
    return file;
  }
  try {
    const { heicTo } = await import("heic-to");
    const jpeg = await heicTo({ blob: file, type: "image/jpeg", quality: 0.92 });
    const name = (file.name || "photo").replace(HEIC_NAME, "") + ".jpg";
    return new File([jpeg], name, { type: "image/jpeg", lastModified: file.lastModified || Date.now() });
  } catch (err) {
    console.error("[orbit/img] could not convert a HEIC photo", err);
    throw readable("That iPhone picture could not be opened. Save it as a JPEG and try again.");
  }
}

// For pickers that show the picture before it is uploaded: the usable file and
// a preview address for it. The caller revokes the address when done.
export async function pickPicture(file) {
  const usable = await usableImage(file);
  return { file: usable, preview: URL.createObjectURL(usable) };
}
