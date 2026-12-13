import { defineStore } from "pinia";
import useCountsStore from "~/stores/counts.ts";
import { FetchError } from "ofetch";
import { wrapLoading } from "~/stores/index.ts";
import { playerAPI, type PlayerAPI } from "shared/api.ts";
import useQueryParams from "~/composables/useQueryParams.ts";

const usePlayerStore = defineStore("player", () => {
  const queryParams = useQueryParams();
  const playerUsername = useState(
    "player-username",
    () => queryParams.player ?? "",
  );
  const player = shallowRef<
    | ({ ty: "success"; username: string } & PlayerAPI)
    | { ty: "noPlayer"; username: string }
    | null
  >(null);

  const countsStore = useCountsStore();
  const { from, to } = storeToRefs(countsStore);

  watchDebounced(
    [from, to, playerUsername],
    // eslint-disable-next-line max-statements
    wrapLoading(async () => {
      if (countsStore.dateInvalid) return;
      if (!playerUsername.value) {
        player.value = null;
        return;
      }
      try {
        const data = await $fetch(`/player/${playerUsername.value}`, {
          query: {
            from: countsStore.from!.toAbsoluteString(),
            to: countsStore.to!.toAbsoluteString(),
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

export default usePlayerStore;
