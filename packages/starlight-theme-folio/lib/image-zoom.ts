/**
 * Client-side click-to-zoom lightbox for `img[data-folio-zoom]` elements.
 * Uses native `<dialog class="folio-zoom-dialog">` for accessible Escape and backdrop closing.
 */

let initialized = false;
let dialogEl: HTMLDialogElement | null = null;
let imgEl: HTMLImageElement | null = null;

function ensureDialog(): { dialog: HTMLDialogElement; img: HTMLImageElement } {
  if (dialogEl && imgEl && dialogEl.isConnected) {
    return { dialog: dialogEl, img: imgEl };
  }
  const dialog = document.createElement("dialog");
  dialog.className = "folio-zoom-dialog not-content";
  const img = document.createElement("img");
  img.alt = "";
  dialog.appendChild(img);

  dialog.addEventListener("click", () => {
    if (dialog.open) dialog.close();
  });

  document.body.appendChild(dialog);
  dialogEl = dialog;
  imgEl = img;
  return { dialog, img };
}

export function initImageZoom(): void {
  if (initialized) return;
  initialized = true;

  document.addEventListener("click", event => {
    const target = event.target;
    if (!(target instanceof HTMLImageElement)) return;
    if (!target.matches(".sl-markdown-content img[data-folio-zoom]")) return;
    if (!target.currentSrc && !target.src) return;

    const { dialog, img } = ensureDialog();
    img.src = target.currentSrc || target.src;
    img.alt = target.alt || "";
    if (!dialog.open) dialog.showModal();
  });
}
