import { defineStore } from "pinia";
import * as dt from "@internationalized/date";
import { wrapLoading } from "~/stores/index.ts";
import { countsAPI, type CountsAPI } from "shared/api.ts";
import { z } from "zod";
import { now } from "shared/index.ts";

function useFromToParams() {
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
}

const useCountsStore = defineStore("counts", () => {
  const counts = shallowRef(new Map<number, CountsAPI>());

  const fromTo = useFromToParams();
  const from = useState<dt.ZonedDateTime | undefined>("from", () =>
    shallowRef(fromTo.from),
  );
  const to = useState<dt.ZonedDateTime | undefined>("to", () =>
    shallowRef(fromTo.to),
  );

  const shownMovingAverages = useState<(0 | 1 | 6 | 24 | 168)[]>(
    "shownMovingAverages",
    () => [0, 1],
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
