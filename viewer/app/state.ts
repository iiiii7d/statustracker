import {
  countsAPI,
  type CountsAPI,
  type PercentOnlineAPI,
  playerAPI,
  type PlayerAPI,
} from "shared/api.ts";
import { FetchError } from "ofetch";
import type * as dt from "@internationalized/date";
import { defineStore } from "pinia";

export const loading = ref(0);
const wrapLoading =
  <T>(f: () => Promise<T>): (() => Promise<T>) =>
  async () => {
    loading.value += 1;
    try {
      return await f();
    } finally {
      loading.value -= 1;
    }
  };

export const useCountsStore = defineStore("counts", () => {
  const counts = shallowRef(new Map<number, CountsAPI>());

  const shownMovingAverages = useState<(0 | 1 | 6 | 24 | 168)[]>(
    "shownMovingAverages",
    () => [0, 1],
  );
  const from = useState<dt.ZonedDateTime | undefined>("from", () =>
    shallowRef(),
  );
  const to = useState<dt.ZonedDateTime | undefined>("to", () => shallowRef());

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

export const usePercentagesStore = defineStore("percentages", () => {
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

export const usePlayerStore = defineStore("player", () => {
  const playerUsername = useState("player-username", () => "");
  const player = shallowRef<
    | ({ ty: "success"; username: string } & PlayerAPI)
    | { ty: "noPlayer"; username: string }
    | null
  >(null);
  const { from, to, dateInvalid } = storeToRefs(useCountsStore());

  watchDebounced(
    [from, to, playerUsername],
    // eslint-disable-next-line max-statements
    wrapLoading(async () => {
      if (dateInvalid.value) return;
      if (!playerUsername.value) {
        player.value = null;
        return;
      }
      try {
        const data = await $fetch(`/player/${playerUsername.value}`, {
          query: {
            from: from.value!.toAbsoluteString(),
            to: to.value!.toAbsoluteString(),
          },
        });
        player.value = {
          ty: "success",
          ...playerAPI.de(data),
          username: playerUsername.value,
        };
      } catch (e) {
        if (e instanceof FetchError && e.status === 404) {
          player.value = { ty: "noPlayer", username: playerUsername.value };
          return;
        }
        throw e;
      }
    }),
    { debounce: 1000, immediate: true },
  );

  return { playerUsername, player };
});
