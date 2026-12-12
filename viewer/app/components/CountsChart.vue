<script setup lang="ts">
import { use } from "echarts/core";
import { LineChart } from "echarts/charts";
import {
  GridComponent,
  TooltipComponent,
  MarkAreaComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import VChart, { THEME_KEY } from "vue-echarts";
import {
  getCountsChartOption,
  getPlayTimes,
  getSeries,
} from "shared/chart/counts.ts";
import useCountsStore from "~/stores/useCountsStore.ts";
import usePlayerStore from "~/stores/usePlayerStore.ts";

use([
  GridComponent,
  TooltipComponent,
  MarkAreaComponent,
  LineChart,
  CanvasRenderer,
]);
provide(THEME_KEY, "dark");

const { data: categories } = await useFetch("/categories");
const countsStore = useCountsStore();
const playerStore = usePlayerStore();

const series = computed(() =>
  getSeries(countsStore.counts!, categories.value!),
);
const playTimes = computed(() =>
  playerStore.player?.ty === "success" && playerStore.player.playTimes
    ? getPlayTimes(playerStore.player.playTimes)
    : undefined,
);
const option = computed(() =>
  getCountsChartOption(series.value, playTimes.value),
);
</script>

<template>
  <div class="h-[75svh]!">
    <VChart class="chart" :option="option" autoresize />
  </div>
</template>
