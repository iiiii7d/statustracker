<script setup lang="ts">
import usePlayerStore from "~/stores/usePlayerStore.ts";

const playerStore = usePlayerStore();

const playDuration = computed(() => {
  if (playerStore.player?.ty !== "success") {
    return null;
  }
  const h = Math.floor(playerStore.player.playDuration / 60);
  const m = playerStore.player.playDuration % 60;
  return `${h}h ${m}min`;
});
</script>

<template>
  <UCard class="text-wrap w-sm content-center">
    <p><label for="player">Show play time for</label></p>
    <UInput
      id="player"
      v-model="playerStore.playerUsername"
      class="mt-2"
      placeholder="player username"
    >
      <template v-if="playerStore.playerUsername" #trailing>
        <UIcon
          class="cursor-pointer"
          name="lucide:x"
          @click="playerStore.playerUsername = ''"
        />
      </template>
    </UInput>

    <UCollapsible :open="playerStore.playerUsername !== ''" class="mt-2">
      <template #content>
        <template
          v-if="playerStore.player?.username !== playerStore.playerUsername"
          >Loading...</template
        >
        <template v-else-if="playerStore.player?.ty === 'noPlayer'">
          No such player <b>{{ playerStore.playerUsername }}</b>
        </template>
        <template
          v-else-if="
            playerStore.player?.ty === 'success' &&
            playerStore.player.playTimes.length === 0
          "
        >
          <b>{{ playerStore.playerUsername }}</b> did not join within this time
          period
        </template>
        <template
          v-else-if="
            playerStore.player?.ty === 'success' &&
            playerStore.player.playDuration !== 0
          "
        >
          <b>{{ playerStore.playerUsername }}</b> played for
          <b>{{ playDuration }}</b> within this time period
        </template>
      </template>
    </UCollapsible>
  </UCard>
</template>
