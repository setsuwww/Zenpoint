<script setup>
import { MessageCircle, Gamepad2, Calendar, Tag, Zap } from 'lucide-vue-next'

const props = defineProps({
  account: {
    type: Object,
    required: true,
  },
  genre: {
    type: String,
    default: '',
  },
})

const { isLive: isFlashSaleLive } = useFlashSale()

const imgEl = ref(null)
const imageLoaded = ref(false)
const imageFailed = ref(false)

const checkCached = () => {
  if (imgEl.value && imgEl.value.complete) {
    if (imgEl.value.naturalWidth > 0) {
      imageLoaded.value = true
      imageFailed.value = false
    } else {
      imageFailed.value = true
    }
  }
}

watch(() => props.account.cover_image, () => {
  imageLoaded.value = false
  imageFailed.value = false
  nextTick(checkCached)
})

onMounted(checkCached)

const hasActiveFlashSale = computed(() =>
  isFlashSaleLive.value &&
  props.account.status !== 'sold' &&
  Boolean(props.account.is_flash_sale) &&
  Boolean(props.account.flash_sale_price)
)

const displayPrice = computed(() => {
  if (hasActiveFlashSale.value) return props.account.flash_sale_price
  if (props.account.is_promo && props.account.promo_price) return props.account.promo_price
  return props.account.price
})

const hasDiscount = computed(() => Number(displayPrice.value) < Number(props.account.price))

const discountPercent = computed(() => {
  if (!hasDiscount.value) return 0
  return calcDiscountPercent(props.account.price, displayPrice.value)
})

const waLink = computed(() => {
  const finalPrice = formatRupiah(displayPrice.value)
  const label = hasActiveFlashSale.value ? ' (Harga Flash Sale)' : ''

  const message =
    `Halo Admin ZEN POIN, saya ingin memesan akun berikut:\n\n` +
    `Game: ${props.account.game}\n` +
    `Judul: ${props.account.title}\n` +
    `Kode/ID: ${props.account.code} (${props.account.account_id})\n` +
    `Harga: ${finalPrice}${label}\n\n` +
    `Apakah akun ini masih tersedia?`

  return buildWhatsAppUrl(message)
})
</script>

<template>
  <article
    class="group flex flex-col rounded-2xl overflow-hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none transition-all duration-300 ease-out hover:-translate-y-1 hover:border-crimson-500/50 dark:hover:border-crimson-500/50 hover:shadow-lg hover:shadow-purple-950/5 dark:hover:shadow-crimson-950/20"
  >
    <!-- 16:9 Media Frame (Prevents CLS) -->
    <div class="relative aspect-video overflow-hidden bg-slate-200 dark:bg-slate-950">
      <div
        v-if="account.cover_image && !imageLoaded && !imageFailed"
        class="absolute inset-0 zen-shimmer"
        aria-hidden="true"
      />

      <img
        v-if="account.cover_image && !imageFailed"
        ref="imgEl"
        :src="account.cover_image"
        :alt="account.title"
        loading="lazy"
        decoding="async"
        referrerpolicy="no-referrer"
        @load="imageLoaded = true"
        @error="imageFailed = true"
        class="w-full h-full object-cover transition-all duration-500 ease-out group-hover:scale-105"
        :class="[
          imageLoaded ? 'opacity-100' : 'opacity-0',
          account.status === 'sold' ? 'grayscale-[45%] brightness-75' : '',
        ]"
      />
      <div
        v-else
        class="w-full h-full bg-gradient-to-br from-purple-950 via-slate-900 to-crimson-950 grid place-items-center p-4 text-center"
      >
        <div class="space-y-1.5 text-slate-200">
          <Gamepad2 class="w-7 h-7 mx-auto text-purple-300" />
          <p class="text-xs font-medium">{{ account.game }}</p>
        </div>
      </div>

      <div class="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-slate-950/20 pointer-events-none" />

      <!-- Game Badge -->
      <span class="absolute top-3 left-3 px-3 py-1 rounded-full bg-purple-900/90 text-purple-200 text-xs font-medium backdrop-blur-md">
        {{ account.game }}
      </span>

      <!-- Flash Sale / Promo Badge -->
      <span
        v-if="hasActiveFlashSale"
        class="absolute top-3 right-3 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-crimson-600 text-white text-xs font-semibold shadow-sm shadow-crimson-900/40"
      >
        <Zap class="w-3 h-3" />
        <span>Flash Sale</span>
      </span>
      <span
        v-else-if="account.status !== 'sold' && account.is_promo"
        class="absolute top-3 right-3 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-crimson-600 text-white text-xs font-semibold shadow-sm shadow-crimson-900/40"
      >
        <Tag class="w-3 h-3" />
        <span>{{ account.promo_label || (discountPercent ? `Hemat ${discountPercent}%` : 'Promo') }}</span>
      </span>

      <!-- Sold Out Overlay -->
      <div
        v-if="account.status === 'sold'"
        class="absolute inset-0 bg-slate-950/65 backdrop-blur-[2px] flex flex-col items-center justify-center gap-1"
      >
        <span class="px-4 py-1.5 rounded-full bg-slate-900/90 border border-slate-700 text-slate-100 text-xs font-semibold tracking-wider uppercase">
          SOLD OUT
        </span>
        <span v-if="account.sold_date" class="text-xs text-slate-300">
          {{ account.sold_date }}
        </span>
      </div>
    </div>

    <!-- Card Body -->
    <div class="p-5 flex flex-col flex-1 gap-4">
      <div class="space-y-1.5 flex-1">
        <p class="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums truncate">
          {{ account.code }}
          <span aria-hidden="true" class="mx-1">·</span>
          <span>ID {{ account.account_id }}</span>
          <template v-if="genre">
            <span aria-hidden="true" class="mx-1">·</span>
            <span>{{ genre }}</span>
          </template>
        </p>
        <h3 class="text-base font-bold text-slate-900 dark:text-slate-50 leading-snug line-clamp-2">
          {{ account.title }}
        </h3>
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
          {{ account.description }}
        </p>
      </div>

      <!-- Price & CTA -->
      <div class="pt-3 border-t border-slate-200/70 dark:border-purple-900/30 space-y-3.5">
        <div class="flex items-end justify-between gap-2">
          <div>
            <template v-if="hasDiscount">
              <div class="text-xs text-slate-400 line-through tabular-nums">
                {{ formatRupiah(account.price) }}
              </div>
              <div class="text-lg font-extrabold text-crimson-600 dark:text-crimson-400 tabular-nums leading-tight">
                {{ formatRupiah(displayPrice) }}
              </div>
            </template>
            <template v-else>
              <div class="text-lg font-extrabold text-crimson-600 dark:text-crimson-400 tabular-nums leading-tight">
                {{ formatRupiah(account.price) }}
              </div>
            </template>
          </div>
          <span
            v-if="account.status !== 'sold' && discountPercent > 0"
            class="text-xs font-semibold text-crimson-600 dark:text-crimson-400 tabular-nums"
          >
            -{{ discountPercent }}%
          </span>
        </div>

        <div
          v-if="account.status === 'sold'"
          class="w-full py-2.5 px-4 rounded-full bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 text-sm font-medium inline-flex items-center justify-center gap-2"
        >
          <Calendar class="w-4 h-4" />
          <span>Terjual {{ account.sold_date || 'sebelumnya' }}</span>
        </div>
        <a
          v-else
          :href="waLink"
          target="_blank"
          rel="noopener noreferrer"
          class="w-full py-2.5 px-4 rounded-full text-sm font-semibold text-white bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 shadow-sm shadow-crimson-500/20 dark:shadow-[0_0_20px_rgba(225,29,72,0.35)] inline-flex items-center justify-center gap-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-500"
        >
          <MessageCircle class="w-4 h-4" />
          <span>Beli via WhatsApp</span>
        </a>
      </div>
    </div>
  </article>
</template>
