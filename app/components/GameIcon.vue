<script setup>
import { Gamepad2 } from 'lucide-vue-next'

const props = defineProps({
  src: {
    type: String,
    default: '',
  },
  alt: {
    type: String,
    default: 'Game icon',
  },
  sizeClass: {
    type: String,
    default: 'w-9 h-9',
  },
  roundedClass: {
    type: String,
    default: 'rounded-xl',
  },
})

const imgEl = ref(null)
const loaded = ref(false)
const failed = ref(false)

const checkCached = () => {
  if (imgEl.value && imgEl.value.complete) {
    if (imgEl.value.naturalWidth > 0) {
      loaded.value = true
      failed.value = false
    } else {
      failed.value = true
    }
  }
}

watch(() => props.src, () => {
  loaded.value = false
  failed.value = false
  nextTick(checkCached)
})

onMounted(checkCached)
</script>

<template>
  <div
    class="relative aspect-square overflow-hidden shrink-0 bg-slate-200 dark:bg-slate-950"
    :class="[sizeClass, roundedClass]"
  >
    <!-- Skeleton Shimmer -->
    <div
      v-if="src && !loaded && !failed"
      class="absolute inset-0 zen-shimmer"
      aria-hidden="true"
    />

    <img
      v-if="src && !failed"
      ref="imgEl"
      :src="src"
      :alt="alt ? `${alt} - ZENPOIN` : 'Ikon game - ZENPOIN'"
      width="48"
      height="48"
      loading="lazy"
      decoding="async"
      referrerpolicy="no-referrer"
      @load="loaded = true"
      @error="failed = true"
      class="w-full h-full object-cover transition-opacity duration-300"
      :class="loaded ? 'opacity-100' : 'opacity-0'"
    />

    <!-- Fallback Icon -->
    <div
      v-else
      class="w-full h-full bg-gradient-to-br from-purple-900 to-slate-900 text-purple-200 grid place-items-center"
    >
      <Gamepad2 class="w-4 h-4" />
    </div>
  </div>
</template>
