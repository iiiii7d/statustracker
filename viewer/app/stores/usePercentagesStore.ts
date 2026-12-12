import { defineStore } from "pinia";
import useCountsStore from "~/stores/useCountsStore.ts";
import { wrapLoading } from "~/stores/index.ts";
import type { PercentOnlineAPI } from "shared/api.ts";

export default defineStore("percentages", () => {
  const percentages = shallowRef<PercentOnlineAPI>({});
  const { from, to, dateInvalid } = storeToRefs(useCountsStore());

  watchDebounced(
    [from, to],
    wrapLoading(async () => {
      if (dateInvalid.value) return;
      percentages.value = await $fetch("/percentOnline", {
        query: {
          from: from.value!.toAbsoluteString(),
          to: to.value!.toAbsoluteString(),
        },
      });
    }),
    { debounce: 1000, immediate: true },
  );

  return { percentages };
});
