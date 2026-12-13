import { defineConfig } from "rolldown";
import nativeFilePlugin from "vite-plugin-native-modules";

/** @type {import("rolldown").RolldownOptions} */
const common = {
  output: {
    dir: "dist/",
    minify: import.meta.env === "production",
    codeSplitting: false,
  },
  platform: "node",
};

export default defineConfig([
  {
    ...common,
    input: "src/tracker.ts",
    plugins: [nativeFilePlugin()],
  },
  {
    ...common,
    input: "src/tasks/recalculateCounts.ts",
    platform: "node",
  },
  {
    ...common,
    input: "src/tasks/recalculatePlayerJoinTimes.ts",
    platform: "node",
  },
]);
