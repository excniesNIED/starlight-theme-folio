/// <reference path="../node_modules/@astrojs/starlight/dist/global.d.ts" />

declare module "virtual:starlight/components/*" {
  const component: (_props: Record<string, unknown>) => unknown;
  export default component;
}
