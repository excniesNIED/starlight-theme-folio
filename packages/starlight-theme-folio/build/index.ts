export {
  createStarlightProsePerfPatchPlugin,
  patchStarlightProseCss,
  type ProsePatchMode,
} from "./prose-patch.js";
export {
  createDataStoreExternalizerPlugin,
  type DataStoreDirs,
  type DataStoreMode,
} from "./data-store.js";
export { optimizeDistSvg, type BuildLogger, type OptimizeSvgStats } from "./optimize-svg.js";
export {
  buildOgTree,
  collectOgItemsFromDist,
  generateAnthropicColorFromTitle,
  generateOgImages,
  type EditorialPalette,
  type OgItem,
  type OgRenderOptions,
} from "./og.js";
