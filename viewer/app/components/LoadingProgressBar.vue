<script setup lang="ts">
import { loading } from "~/stores/index.ts";
</script>

<template>
  <UProgress
    class="sticky w-full top-0 transition-transform -translate-y-2 duration-500 z-10"
    :class="{ 'translate-y-4': loading !== 0 }"
    aria-label="Loading"
    :aria-hidden="loading === 0"
  />
</template>
