<script setup lang="ts">
import useCountsStore from "~/stores/useCountsStore.ts";
import * as dt from "@internationalized/date";
import { z } from "zod";

import { now } from "shared/index.ts";

const { locale } = new Intl.NumberFormat().resolvedOptions();
const countsStore = useCountsStore();

const initFromTo = computed(() => {
  const { query: routeQuery } = useRoute();
  const result = z
    .object({
      from: z.iso
        .datetime({ local: false, offset: true })
        .transform((s) => dt.parseAbsoluteToLocal(s))
        .default(now().subtract({ days: 1 })),
      to: z.iso
        .datetime({ local: false, offset: true })
        .transform((s) => dt.parseAbsoluteToLocal(s))
        .default(now().add({ minutes: 1 })),
    })
    .refine(
      ({ from: f, to: t }) =>
        !(f instanceof dt.ZonedDateTime) ||
        !(t instanceof dt.ZonedDateTime) ||
        f.compare(t) < 0,
      { error: "`to` is earlier than `from`" },
    )
    .safeParse(routeQuery);
  if (!result.success)
    throw createError({
      statusCode: 400,
      message: z.prettifyError(result.error),
      data: JSON.parse(result.error.message),
    });

  return result.data;
});

onMounted(() => {
  countsStore.from = initFromTo.value.from;
  countsStore.to = initFromTo.value.to;
});

function setPreset(d: dt.DateDuration) {
  countsStore.from = now().subtract(d);
  countsStore.to = now();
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
        :default-value="now()"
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
        :default-value="now()"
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
