<script setup>
import { MessageCircle, Gamepad2, Calendar, Tag, Zap } from 'lucide-vue-next'

const props = defineProps({
  account: {
    type: Object,
    required: true,
  },
})

const gameName = computed(() => getAccountGameName(props.account))
const gameIconUrl = computed(() => props.account?.games?.icon_url || '')

const { isLive: isFlashSaleLive } = useFlashSale()
const {
  isClockReady,
  activeAdmin,
  fallbackAdmin,
  isAnyOnline,
  isAdmin1Online,
  isAdmin2Online,
  startWibClock,
} = useWibClock()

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

onMounted(() => {
  checkCached()
  startWibClock()
})

const hasActiveFlashSale = computed(() =>
  isFlashSaleLive.value &&
  props.account.status !== 'sold' &&
  Boolean(props.account.is_flash_sale) &&
  Boolean(props.account.flash_sale_price)
)

const hasNormalPromo = computed(() =>
  !hasActiveFlashSale.value &&
  props.account.status !== 'sold' &&
  Boolean(props.account.is_promo) &&
  Boolean(props.account.promo_price)
)

const displayPrice = computed(() => {
  if (hasActiveFlashSale.value) return props.account.flash_sale_price
  if (hasNormalPromo.value) return props.account.promo_price
  return props.account.price
})

const hasDiscount = computed(() => Number(displayPrice.value) < Number(props.account.price))

const discountPercent = computed(() => {
  if (!hasDiscount.value) return 0
  return calcDiscountPercent(props.account.price, displayPrice.value)
})

const orderMessage = computed(() => {
  const priceLabel = hasActiveFlashSale.value
    ? '(Harga Flash Sale)'
    : hasNormalPromo.value
      ? '(Harga Promo)'
      : ''

  return buildAccountOrderMessage({
    game: gameName.value,
    title: props.account.title,
    code: props.account.code,
    accountId: props.account.account_id,
    formattedPrice: formatRupiah(displayPrice.value),
    priceLabel,
  })
})

const primaryWaLink = computed(() =>
  buildWhatsAppUrl(fallbackAdmin.value.phone, orderMessage.value)
)

const manualAdminOptions = computed(() => [
  {
    ...ADMIN_1,
    online: isAdmin1Online.value,
    url: buildWhatsAppUrl(ADMIN_1.phone, orderMessage.value),
  },
  {
    ...ADMIN_2,
    online: isAdmin2Online.value,
    url: buildWhatsAppUrl(ADMIN_2.phone, orderMessage.value),
  },
])
</script>

<template>
  <article
    class="group flex flex-col rounded-2xl overflow-hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none transition-all duration-300 ease-out hover:-translate-y-1 hover:border-crimson-500/50 dark:hover:border-crimson-500/50 hover:shadow-lg hover:shadow-purple-950/5 dark:hover:shadow-crimson-950/20"
  >
    <!-- 9:16 Portrait Media Frame (Prevents CLS & keeps mobile screenshots intact) -->
    <div class="relative aspect-[9/16] overflow-hidden bg-slate-950">
      <div
        v-if="account.cover_image && !imageLoaded && !imageFailed"
        class="absolute inset-0 zen-shimmer"
        aria-hidden="true"
      />

      <img
        v-if="account.cover_image && !imageFailed"
        ref="imgEl"
        :src="account.cover_image"
        :alt="`${account.title} - Kode ${account.code} - ${gameName} - ZENPOIN`"
        width="360"
        height="640"
        loading="lazy"
        decoding="async"
        referrerpolicy="no-referrer"
        @load="imageLoaded = true"
        @error="imageFailed = true"
        class="w-full h-full object-contain bg-slate-950 transition-all duration-500 ease-out group-hover:scale-[1.02]"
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
          <p class="text-xs font-medium">{{ gameName }}</p>
        </div>
      </div>

      <div class="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-slate-950/25 pointer-events-none" />

      <!-- Joined Game Badge -->
      <span class="absolute top-3 left-3 inline-flex items-center gap-1.5 pl-1.5 pr-3 py-1 rounded-full bg-purple-900/90 text-purple-100 text-xs font-medium backdrop-blur-md">
        <img
          v-if="gameIconUrl"
          :src="gameIconUrl"
          :alt="`Ikon game ${gameName} - ZENPOIN`"
          width="16"
          height="16"
          loading="lazy"
          decoding="async"
          class="w-4 h-4 rounded-full object-cover shrink-0"
        />
        <Gamepad2 v-else class="w-3.5 h-3.5 text-purple-300 shrink-0 ml-1" />
        <span>{{ gameName }}</span>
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
        </p>
        <h3 class="text-base font-bold text-slate-900 dark:text-slate-50 leading-snug line-clamp-2">
          {{ account.title }}
        </h3>
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line break-words">
          {{ account.description }}
        </p>
      </div>

      <!-- Price & CTA -->
      <div class="pt-3 border-t border-slate-200/70 dark:border-purple-900/30 space-y-3">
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

        <!-- Sold Out Badge -->
        <div
          v-if="account.status === 'sold'"
          aria-disabled="true"
          class="w-full py-2.5 px-4 rounded-full bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 text-sm font-semibold inline-flex items-center justify-center gap-2 select-none"
        >
          <Calendar class="w-4 h-4" />
          <span>Terjual (Sold Out)</span>
        </div>

        <!-- Available: Smart Auto-Redirect + Manual Admin 1 / Admin 2 Pills -->
        <div v-else class="space-y-2.5">
          <a
            :href="primaryWaLink"
            target="_blank"
            rel="noopener noreferrer"
            class="w-full py-2.5 px-4 rounded-full text-sm font-semibold text-white bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 shadow-sm shadow-crimson-500/20 dark:shadow-[0_0_20px_rgba(225,29,72,0.35)] inline-flex items-center justify-center gap-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-500"
          >
            <MessageCircle class="w-4 h-4 shrink-0" />
            <span>Beli via WhatsApp</span>
          </a>

          <!-- Auto-Redirect Status Indicator -->
          <div class="flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-400">
            <template v-if="isClockReady && isAnyOnline && activeAdmin">
              <span class="relative flex h-2 w-2 shrink-0">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span class="text-emerald-700 dark:text-emerald-400">
                Dialihkan ke {{ activeAdmin.name }} — Online
              </span>
            </template>
            <template v-else-if="isClockReady">
              <span class="inline-flex h-2 w-2 rounded-full bg-slate-400 dark:bg-crimson-500/80 shrink-0" />
              <span>Sedang offline (04.00–07.00 WIB) · Fallback Admin 1</span>
            </template>
            <template v-else>
              <span>Transaksi resmi via WhatsApp Admin</span>
            </template>
          </div>

          <!-- Optional Manual Admin Selector -->
          <div class="grid grid-cols-2 gap-2">
            <a
              v-for="adm in manualAdminOptions"
              :key="adm.id"
              :href="adm.url"
              target="_blank"
              rel="noopener noreferrer"
              :title="`Chat ${adm.name} (${adm.displayPhone}) · ${adm.schedule}`"
              class="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-colors whitespace-nowrap"
              :class="isClockReady && adm.online
                ? 'bg-emerald-50/80 dark:bg-emerald-950/35 border-emerald-500/35 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100/90 dark:hover:bg-emerald-950/60'
                : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200/80 dark:border-purple-900/40 text-slate-600 dark:text-slate-400 hover:border-crimson-500/50 hover:text-crimson-600 dark:hover:text-crimson-400'"
            >
              <span
                class="w-1.5 h-1.5 rounded-full shrink-0"
                :class="isClockReady && adm.online ? 'bg-emerald-500' : 'bg-slate-400 dark:bg-slate-600'"
              />
              <span>{{ adm.shortLabel }}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  </article>
</template>
