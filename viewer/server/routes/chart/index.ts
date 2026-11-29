import { useRuntimeConfig } from "nuxt/server";

export const FONT_DIR = process.env.FONT_DIR ?? useRuntimeConfig().fontDir;
