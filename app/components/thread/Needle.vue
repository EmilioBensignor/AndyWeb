<template>
  <g>
    <defs>
      <linearGradient :id="steelId" x1="0" y1="-2" x2="0" y2="2" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#ffffff" />
        <stop offset="0.45" stop-color="#c9c9c9" />
        <stop offset="1" stop-color="#5e5e5e" />
      </linearGradient>
    </defs>
    <path d="M-8 -1.7C-10.6 -1.7 -10.6 1.7 -8 1.7L32 1L46 0L32 -1Z" class="fill-dark/25" transform="translate(1 2)" />
    <path d="M-8 -1.7C-10.6 -1.7 -10.6 1.7 -8 1.7L32 1L46 0L32 -1ZM-7.6 -0.55H-1.6C-0.9 -0.55 -0.9 0.55 -1.6 0.55H-7.6C-8.3 0.55 -8.3 -0.55 -7.6 -0.55Z" :fill="`url(#${steelId})`" fill-rule="evenodd" stroke="#4a4a4a" stroke-width="0.35" />
  </g>
</template>

<script setup>
const steelId = `${useId()}-steel`
</script>
