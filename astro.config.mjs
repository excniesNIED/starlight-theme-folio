import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

// https://astro.build/config
export default defineConfig({
  integrations: [
    starlight({
      title: "Starlight Folio",
      description: "A paper-and-ink reading theme for Starlight.",
    }),
  ],
});
