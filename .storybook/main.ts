import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
  addons: [
    "@storybook/addon-links",
    "@storybook/addon-essentials",
    "@storybook/addon-onboarding",
    "@storybook/addon-interactions",
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  staticDirs: ["../public"],
  // @tailwindcss/vite is already picked up: the framework loads vite.config.js.
  // Compat shim: MetadataPanel.stories.tsx imports stale paths (components/shared/{MetadataPanel,Carda}, App.scss); remove once the story is fixed.
  async viteFinal(viteConfig) {
    const { resolve } = await import("node:path");
    const aliases = Array.isArray(viteConfig.resolve?.alias)
      ? viteConfig.resolve.alias
      : Object.entries(viteConfig.resolve?.alias ?? {}).map(([find, replacement]) => ({ find, replacement }));
    viteConfig.resolve = {
      ...viteConfig.resolve,
      alias: [
        {
          find: /^\.\.\/components\/shared\/MetadataPanel$/,
          replacement: resolve(__dirname, "../src/client/components/ui/data-display/MetadataPanel"),
        },
        {
          find: /^\.\.\/components\/shared\/Carda$/,
          replacement: resolve(__dirname, "../src/client/components/ui/data-display/Carda"),
        },
        {
          find: /^\.\.\/assets\/scss\/App\.scss$/,
          replacement: resolve(__dirname, "../src/client/assets/scss/App.css"),
        },
        ...aliases,
      ],
    };
    return viteConfig;
  },
  docs: {
    autodocs: "tag",
  },
};
export default config;
