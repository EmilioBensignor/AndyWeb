<template>
  <video class="size-full object-cover" :poster="HERO_VIDEO.poster" autoplay muted playsinline loop preload="metadata" aria-hidden="true">
    <source :src="HERO_VIDEO.mobile" media="(max-width: 767px)" type="video/mp4">
    <source :src="HERO_VIDEO.desktop" type="video/mp4">
  </video>
</template>

<script setup>
import { HERO_VIDEO } from '~/constants/HERO_VIDEO'
</script>
