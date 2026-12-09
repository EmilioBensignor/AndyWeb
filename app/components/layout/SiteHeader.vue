<template>
  <header class="w-full fixed inset-x-0 top-0 z-50 gutter pt-3 md:pt-5">
    <div class="glass w-full max-w-sitio flex items-center justify-between gap-6 relative rounded-full text-dark mx-auto py-2.5 pr-2.5 pl-5 md:pl-6">
      <NuxtLink :to="ROUTE_NAMES.HOME" aria-label="Andy Loisch, inicio" class="shrink-0">
        <LayoutLogo class="h-8 md:h-10" />
      </NuxtLink>

      <nav class="hidden lg:flex items-center gap-9 absolute left-1/2 -translate-x-1/2" aria-label="Principal">
        <NuxtLink
          v-for="link in NAV_LINKS"
          :key="link.to"
          :to="link.to"
          class="enlace-peso font-serif text-lg"
          active-class="enlace-peso-activo"
          :data-texto="link.label"
        >
          <span>{{ link.label }}</span>
        </NuxtLink>
      </nav>

      <NuxtLink
        :to="ROUTE_NAMES.INSTAGRAM"
        target="_blank"
        rel="noopener"
        class="hidden lg:block shrink-0 bg-dark hover:bg-primary rounded-full font-serif text-lg text-light hover:scale-[1.04] active:scale-[0.97] transition-[background-color,scale] duration-300 ease-out px-6 py-2"
      >
        Instagram
      </NuxtLink>

      <button
        type="button"
        class="size-10 flex flex-col justify-center items-center gap-1.5 lg:hidden shrink-0 cursor-pointer"
        :aria-expanded="menuOpen"
        aria-controls="menu-mobile"
        aria-label="Abrir menú"
        @click="menuOpen = true"
      >
        <span class="w-6 h-px block bg-current" />
        <span class="w-6 h-px block bg-current" />
      </button>
    </div>
  </header>

  <Teleport to="body">
    <Transition name="menu">
      <div v-if="menuOpen" class="h-dvh fixed inset-0 z-60 lg:hidden" data-lenis-prevent>
        <div class="menu-veil absolute inset-0 bg-dark/50" @click="menuOpen = false" />
        <nav
          id="menu-mobile"
          class="menu-panel w-fit min-w-56 h-full flex flex-col gap-5 absolute inset-y-0 right-0 bg-light text-dark pt-24 pr-10 pb-10 pl-8"
          aria-label="Principal"
        >
          <button
            type="button"
            class="size-12 flex justify-center items-center absolute top-5 right-4 text-dark/50 text-5xl leading-none cursor-pointer"
            aria-label="Cerrar menú"
            @click="menuOpen = false"
          >
            &times;
          </button>
          <NuxtLink
            v-for="link in NAV_LINKS"
            :key="link.to"
            :to="link.to"
            class="font-serif text-3xl"
            @click="menuOpen = false"
          >
            {{ link.label }}
          </NuxtLink>
          <NuxtLink :to="ROUTE_NAMES.INSTAGRAM" target="_blank" rel="noopener" class="font-serif text-3xl text-primary mt-auto">
            Instagram
          </NuxtLink>
        </nav>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ROUTE_NAMES, NAV_LINKS } from '~/constants/ROUTE_NAMES'

const route = useRoute()

const menuOpen = ref(false)

function closeOnEsc(event) {
  if (event.key === 'Escape') menuOpen.value = false
}

watch(() => route.path, () => {
  menuOpen.value = false
})

onMounted(() => {
  window.addEventListener('keydown', closeOnEsc)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', closeOnEsc)
})
</script>

<style scoped>
.glass {
  background: linear-gradient(135deg, rgb(255 255 255 / 0.62), rgb(246 241 228 / 0.52));
  -webkit-backdrop-filter: blur(18px) saturate(180%);
  backdrop-filter: blur(18px) saturate(180%);
  border: 1px solid rgb(255 255 255 / 0.55);
  box-shadow:
    inset 0 1px 0 0 rgb(255 255 255 / 0.7),
    inset 0 -1px 0 0 rgb(25 25 25 / 0.06),
    0 12px 32px -18px rgb(25 25 25 / 0.4);
}

@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .glass {
    background: rgb(246 241 228 / 0.95);
  }
}

:global(.menu-enter-active),
:global(.menu-leave-active) {
  transition: opacity 0.5s linear;
}

:global(.menu-enter-active .menu-panel) {
  transition: translate 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}

:global(.menu-leave-active .menu-panel) {
  transition: translate 0.4s cubic-bezier(0.55, 0, 0.85, 0.4);
}

:global(.menu-enter-from),
:global(.menu-leave-to) {
  opacity: 0;
}

:global(.menu-enter-from .menu-panel),
:global(.menu-leave-to .menu-panel) {
  translate: 100% 0;
}
</style>
