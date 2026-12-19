import { defineStore } from "pinia";
import type * as dt from "@internationalized/date";
import { wrapLoading } from "~/stores/index.ts";
import { countsAPI, type CountsAPI } from "shared/api.ts";
import useQueryParams from "~/composables/useQueryParams.ts";

const useCountsStore = defineStore("counts", () => {
  const counts = shallowRef(new Map<number, CountsAPI>());

  const queryParams = useQueryParams();
  const from = useState<dt.ZonedDateTime | undefined>("from", () =>
    shallowRef(queryParams.from),
  );
  const to = useState<dt.ZonedDateTime | undefined>("to", () =>
    shallowRef(queryParams.to),
  );
  const shownMovingAverages = useState<number[]>(
    "shown-moving-averages",
    () => queryParams.movingAverages,
  );

  const dateInvalid = computed(
    () => !from.value || !to.value || from.value.compare(to.value) >= 0,
  );

  watchDebounced(
    [from, to, shownMovingAverages],
    wrapLoading(async () => {
      if (dateInvalid.value) return;
      counts.value = new Map<number, CountsAPI>(
        await Promise.all(
          shownMovingAverages.value.map(async (ma) => {
            const data = await $fetch("/counts", {
              query: {
                from: from.value!.toAbsoluteString(),
                to: to.value!.toAbsoluteString(),
                movingAverage: ma,
              },
            });
            return [ma, data ? countsAPI.de(data!) : []] as const;
          }),
        ),
      );
    }),
    { debounce: 1000, immediate: true },
  );

  return { counts, shownMovingAverages, from, to, dateInvalid };
});

export default useCountsStore;
