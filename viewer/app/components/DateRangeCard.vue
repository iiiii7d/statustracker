<script setup lang="ts">
import useCountsStore from "~/stores/counts.ts";
import * as dt from "@internationalized/date";

import useDefaultLocale from "~/composables/useDefaultLocale.ts";
import useNow from "~/composables/useNow.ts";

const locale = useDefaultLocale();
const countsStore = useCountsStore();
const now = useNow();

function setPreset(d: dt.DateDuration) {
  countsStore.from = now.subtract(d);
  countsStore.to = now;
}
</script>

<template>
  <UCard
    class="flex flex-col justify-center"
    :class="{
      'ring-error':
        countsStore.dateInvalid && countsStore.from && countsStore.to,
    }"
  >
    <div>
      <UInputDate
        v-model="countsStore.from"
        :hour-cycle="24"
        :is-date-unavailable="() => countsStore.dateInvalid"
        :color="countsStore.dateInvalid ? 'error' : 'primary'"
        :hide-time-zone="true"
        :default-placeholder="
          new dt.ZonedDateTime(0, 0, 0, dt.getLocalTimeZone(), 0)
        "
        :locale="locale"
      />
    </div>
    <UIcon
      name="lucide:arrow-down"
      class="size-5 mt-1.5"
      :class="{
        'text-error':
          countsStore.dateInvalid && countsStore.from && countsStore.to,
      }"
    />
    <div>
      <UInputDate
        v-model="countsStore.to"
        :hour-cycle="24"
        :is-date-unavailable="() => countsStore.dateInvalid"
        :color="countsStore.dateInvalid ? 'error' : 'primary'"
        :hide-time-zone="true"
        :default-placeholder="
          new dt.ZonedDateTime(0, 0, 0, dt.getLocalTimeZone(), 0)
        "
        :locale="locale"
      />
    </div>
    <div class="mt-2">
      <span>Presets: Past</span>
      <div class="inline-flex gap-1 ml-1">
        <UButton @click="setPreset({ days: 1 })">Day</UButton>
        <UButton @click="setPreset({ weeks: 1 })">Week</UButton>
        <UButton @click="setPreset({ months: 1 })">Month</UButton>
        <UButton @click="setPreset({ years: 1 })">Year</UButton>
      </div>
    </div>
  </UCard>
</template>
