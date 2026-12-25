/**
 * Unified entry point for Folio Kit global enhancements (Toast, smooth `<details>`,
 * row-first CardGrid equalization, FileTree actions). Safe to call repeatedly.
 */

import { initGlobalToast } from "./toast.js";
import { initSmoothDetails } from "./smooth-details.js";
import { initCardGrids } from "./card-grid.js";
import { initFileTrees } from "./file-tree.js";

let pageLoadBound = false;

export function initFolioKitEnhancements(): void {
  if (typeof document === "undefined") return;
  initGlobalToast();
  initSmoothDetails();
  initCardGrids();
  initFileTrees();

  if (!pageLoadBound) {
    pageLoadBound = true;
    document.addEventListener("astro:page-load", () => initFolioKitEnhancements());
  }
}
