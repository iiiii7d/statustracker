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
import { useCountsStore, usePlayerStore } from "~/state.ts";
import {
  getCountsChartOption,
  getPlayTimes,
  getSeries,
} from "shared/chart/counts.ts";

use([
  GridComponent,
  TooltipComponent,
  MarkAreaComponent,
  LineChart,
  CanvasRenderer,
]);
provide(THEME_KEY, "dark");

const { data: categories } = await useFetch("/categories");
const { counts } = storeToRefs(useCountsStore());
const { player } = storeToRefs(usePlayerStore());

const series = computed(() => getSeries(counts.value!, categories.value!));
const playTimes = computed(() =>
  player.value?.ty === "success" && player.value.playTimes
    ? getPlayTimes(player.value.playTimes)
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
