/**
 * Rehype plugin: marks prose images with `data-folio-zoom="1"` so clicking opens a lightbox.
 * Skips images inside links, `.not-content`, or with `data-no-zoom`.
 */

type HastNode = {
  type?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

function hasNotContent(props?: Record<string, unknown>): boolean {
  const cls = props?.className;
  if (Array.isArray(cls)) return cls.includes("not-content");
  if (typeof cls === "string") return cls.split(/\s+/).includes("not-content");
  return false;
}

export function rehypeImageZoom() {
  return function transform(tree: HastNode) {
    function visit(node: HastNode, skip: boolean): void {
      const nextSkip =
        skip ||
        (node.type === "element" && (node.tagName === "a" || hasNotContent(node.properties)));

      if (!nextSkip && node.type === "element" && node.tagName === "img") {
        const props = (node.properties ??= {});
        if (props.dataNoZoom == null && props["data-no-zoom"] == null) {
          props["data-folio-zoom"] = "1";
        }
      }

      if (Array.isArray(node.children)) {
        for (const child of node.children) visit(child, nextSkip);
      }
    }

    visit(tree, false);
  };
}

export default rehypeImageZoom;
