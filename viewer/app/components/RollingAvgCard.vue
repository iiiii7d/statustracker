<script setup lang="ts">
import { useCountsStore } from "~/state.ts";
import type { ToggleGroupItem } from "#ui/components/ToggleGroup.vue";

const { shownMovingAverages } = storeToRefs(useCountsStore());

const items = ref<ToggleGroupItem[]>([
  {
    value: 0,
    label: "Raw",
  },
  {
    value: 1,
    label: "1h",
  },
  {
    value: 6,
    label: "6h",
  },
  {
    value: 24,
    label: "1d",
  },
  {
    value: 168,
    label: "7d",
  },
]);
</script>

<template>
  <UCard class="content-center">
    <p>Rolling Averages</p>
    <UToggleGroup
      v-model="shownMovingAverages"
      variant="outline"
      active-variant="solid"
      class="mt-2"
      type="multiple"
      :items="items"
    />
  </UCard>
</template>
