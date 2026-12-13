import { defineStore } from "pinia";
import useCountsStore from "~/stores/useCountsStore.ts";
import { FetchError } from "ofetch";
import { wrapLoading } from "~/stores/index.ts";
import { playerAPI, type PlayerAPI } from "shared/api.ts";

export default defineStore("player", () => {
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
