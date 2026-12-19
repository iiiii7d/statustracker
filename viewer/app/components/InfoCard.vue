<script setup lang="ts"></script>
<template>
  <UCard class="content-center">
    <p class="font-bold text-4xl md:text-5xl text-primary">
      StatusTracker v{{ $config.public.clientVersion }}
    </p>
    <p class="flex justify-center gap-4 *:leading-none">
      <ULink to="https://github.com/iiiii7d/statustracker">
        <UIcon name="simple-icons:github" class="size-4 translate-y-0.5" />
        GitHub
      </ULink>
      <ULink to="https://tangled.org/7d.fyi/statustracker">
        <UIcon
          name="lucide:mirror-rectangular"
          class="size-4 translate-y-0.5"
        /><UIcon name="simple-icons:tangled" class="size-4 translate-y-0.5" />
        Tangled
      </ULink>
      <ULink to="/licenses.txt" :external="true">
        <UIcon name="lucide:scroll" class="size-4 translate-y-0.5" /> Licences
      </ULink>
    </p>
  </UCard>
</template>
