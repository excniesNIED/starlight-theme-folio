import { defineCollection } from "astro:content";
import { docsSchema } from "@astrojs/starlight/schema";
import { folioSchema } from "starlight-theme-folio/schema";
import { folioDemoDocsLoader } from "./lib/demo-docs-loader";

export const collections = {
  docs: defineCollection({
    loader: folioDemoDocsLoader(),
    schema: docsSchema({ extend: folioSchema }),
  }),
};
