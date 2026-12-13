import pkg from "./package.json" with { type: "json" };

let nuxtEslintExists = true;
try {
  await import("@nuxt/eslint");
} catch {
  nuxtEslintExists = false;
}

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2026-12-01",
  future: { compatibilityVersion: 5 },
  devtools: {
    enabled: true,

    timeline: {
      enabled: true,
    },
  },

  app: {
    head: {
      title: "StatusTracker 4",
      htmlAttrs: {
        lang: "en",
      },
    },
  },
  css: ["~/assets/style.css"],
  icon: {
    clientBundle: {
      scan: true,
    },
  },
  fonts: {
    provider: "fontsource",
  },

  nitro: {
    compressPublicAssets: true,
  },

  runtimeConfig: {
    public: {
      clientVersion: pkg.version,
    },
  },
  pinia: {
    storesDirs: ["app/stores/**"],
  },
  typescript: {
    tsConfig: {
      extends: ["../../tsconfig.json"],
    },
  },

  vite: {
    build: {
      rolldownOptions: {
        devtools: {},
      },
    },
  },

  components: ["~/components"],
  modules: [
    "@nuxt/ui",
    "@vueuse/nuxt",
    "@pinia/nuxt",
    "nuxt-time-zone",
    ...(nuxtEslintExists ? ["@nuxt/eslint"] : []),
  ],
});
