import { defineStore } from "pinia";
import useCountsStore from "~/stores/counts.ts";
import { wrapLoading } from "~/stores/index.ts";
import type { PercentOnlineAPI } from "shared/api.ts";

const usePercentagesStore = defineStore("percentages", () => {
  const percentages = shallowRef<PercentOnlineAPI>({});

  const countsStore = useCountsStore();
  const { from, to } = storeToRefs(countsStore);

  watchDebounced(
    [from, to],
    wrapLoading(async () => {
      if (countsStore.dateInvalid) return;
      percentages.value = await $fetch("/percentOnline", {
        query: {
          from: countsStore.from!.toAbsoluteString(),
          to: countsStore.to!.toAbsoluteString(),
        },
      });
    }),
    { debounce: 1000, immediate: true },
  );

  return { percentages };
});

export default usePercentagesStore;
