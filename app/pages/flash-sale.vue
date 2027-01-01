<script setup>
import {
  Zap,
  Clock,
  ArrowRight,
  Tag,
  ShieldCheck,
  Layers,
} from 'lucide-vue-next'

useSeoMeta({
  title: 'Flash Sale Akun Game',
  description:
    'Promo Flash Sale akun game terbatas di ZENPOIN dengan harga spesial dan countdown real-time. Amankan akun impian Anda langsung via WhatsApp Admin.',
  ogTitle: 'Flash Sale Akun Game — ZENPOIN',
  ogDescription:
    'Promo Flash Sale akun game terbatas di ZENPOIN dengan harga spesial dan countdown real-time.',
  ogImage: '/images/og-cover.png',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogType: 'website',
  ogLocale: 'id_ID',
  ogSiteName: 'ZENPOIN',
  twitterCard: 'summary_large_image',
  twitterTitle: 'Flash Sale Akun Game — ZENPOIN',
  twitterDescription:
    'Promo Flash Sale akun game terbatas di ZENPOIN dengan harga spesial dan countdown real-time.',
  twitterImage: '/images/og-cover.png',
})

const supabase = useSupabase()
const {
  settings,
  isReady,
  isLive,
  timeParts,
  startClock,
  fetchSettings,
} = useFlashSale()

const { data: flashData, refresh: refreshFlash } = await useAsyncData('flash-sale-page', async () => {
  const { data } = await supabase
    .from('accounts')
    .select(ACCOUNTS_WITH_GAME_SELECT)
    .eq('status', 'available')
    .eq('is_flash_sale', true)
    .order('created_at', { ascending: false })

  return data || []
})

const flashAccounts = computed(() => flashData.value || [])

const countdownBlocks = computed(() => [
  { label: 'Hari', value: timeParts.value.days },
  { label: 'Jam', value: timeParts.value.hours },
  { label: 'Menit', value: timeParts.value.minutes },
  { label: 'Detik', value: timeParts.value.seconds },
])

onMounted(() => {
  refreshFlash()
  fetchSettings()
  startClock()
})
</script>

<template>
  <div class="space-y-12 sm:space-y-16">
    <!-- Hero Countdown Header -->
    <section class="relative overflow-hidden rounded-3xl p-8 sm:p-10 lg:p-14 bg-white/85 dark:bg-gradient-to-br dark:from-purple-950/90 dark:via-slate-900/95 dark:to-crimson-950/80 backdrop-blur-xl border border-slate-200/80 dark:border-crimson-500/35 shadow-sm dark:shadow-none">
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 bg-gradient-to-br from-crimson-100/50 via-transparent to-purple-100/50 dark:opacity-0"
      />

      <div class="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div class="space-y-4 max-w-2xl">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-crimson-600/15 border border-crimson-500/40 text-crimson-600 dark:text-crimson-300 text-xs font-semibold">
            <Zap class="w-4 h-4 shrink-0" />
            <span>{{ isLive ? 'Event Aktif · Waktu Terbatas' : 'Event Flash Sale ZENPOIN' }}</span>
          </div>

          <h1 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.12] [text-wrap:balance]">
            {{ settings?.title || 'Flash Sale Spesial' }}
          </h1>

          <p class="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Penawaran harga terpangkas eksklusif sebelum waktu berakhir. Seluruh transaksi diproses secara aman (secure) &amp; terverifikasi langsung via WhatsApp Admin.
          </p>

          <div class="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
            <ShieldCheck class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Transaksi Aman (Secure) &amp; Terverifikasi Langsung via WhatsApp Admin</span>
          </div>
        </div>

        <!-- Large Countdown Timer (Hari : Jam : Menit : Detik) -->
        <div class="shrink-0">
          <div v-if="!isReady || isLive" class="space-y-3">
            <div class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <Clock class="w-4 h-4 text-crimson-600 dark:text-crimson-400" />
              <span>Berakhir dalam</span>
            </div>
            <div class="grid grid-cols-4 gap-2.5 sm:gap-3">
              <div
                v-for="block in countdownBlocks"
                :key="block.label"
                class="min-w-[68px] sm:min-w-[82px] px-3 py-3.5 rounded-2xl bg-slate-900/90 dark:bg-slate-950/85 border border-slate-700/60 dark:border-crimson-500/35 text-center backdrop-blur-xl"
              >
                <div class="font-mono text-2xl sm:text-3xl font-extrabold tracking-tight text-white tabular-nums leading-none">
                  {{ isReady ? block.value : '--' }}
                </div>
                <div class="mt-1.5 text-[11px] font-medium text-slate-300/90 uppercase tracking-wider">
                  {{ block.label }}
                </div>
              </div>
            </div>
          </div>

          <div
            v-else
            class="px-6 py-5 rounded-2xl bg-slate-100/90 dark:bg-slate-950/70 border border-slate-200/80 dark:border-purple-900/50 text-center space-y-1.5"
          >
            <div class="font-mono text-2xl font-extrabold tracking-wider text-slate-500 dark:text-slate-400 tabular-nums">
              00 : 00 : 00
            </div>
            <p class="text-xs font-semibold text-crimson-600 dark:text-crimson-400">
              Sesi Flash Sale Telah Berakhir
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Active Flash Sale Accounts Grid -->
    <section v-if="isReady && isLive && flashAccounts.length" class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div class="space-y-1">
          <h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Akun dalam Flash Sale
          </h2>
          <p class="text-sm text-slate-600 dark:text-slate-400 tabular-nums">
            {{ flashAccounts.length }} akun siap diamankan dengan harga khusus event.
          </p>
        </div>

        <NuxtLink
          to="/marketplace"
          class="inline-flex items-center gap-1.5 text-sm font-semibold text-crimson-600 dark:text-crimson-400 hover:underline whitespace-nowrap"
        >
          <span>Lihat semua Marketplace</span>
          <ArrowRight class="w-4 h-4" />
        </NuxtLink>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AccountCard
          v-for="item in flashAccounts"
          :key="item.id"
          :account="item"
        />
      </div>
    </section>

    <!-- Friendly Ended / Empty State -->
    <section
      v-else-if="isReady"
      class="p-10 sm:p-14 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 text-center space-y-6"
    >
      <div class="w-14 h-14 mx-auto rounded-2xl bg-purple-100 dark:bg-purple-950/80 text-purple-800 dark:text-purple-200 grid place-items-center">
        <Clock class="w-6 h-6" />
      </div>

      <div class="space-y-2 max-w-lg mx-auto">
        <h2 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {{ !isLive ? 'Flash Sale Saat Ini Telah Berakhir' : 'Belum Ada Akun Flash Sale Tersedia' }}
        </h2>
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {{ !isLive
            ? 'Nantikan jadwal Flash Sale berikutnya dari Admin ZENPOIN. Sementara itu, Anda tetap bisa menjelajahi stok terbaru dan penawaran promo reguler.'
            : 'Seluruh unit Flash Sale sedang diperbarui. Silakan cek Marketplace reguler atau halaman promo untuk penawaran menarik lainnya.' }}
        </p>
      </div>

      <div class="flex flex-wrap items-center justify-center gap-3">
        <NuxtLink
          to="/marketplace"
          class="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 shadow-sm shadow-crimson-500/20 dark:shadow-[0_0_20px_rgba(225,29,72,0.35)] transition-all duration-200 whitespace-nowrap"
        >
          <Layers class="w-4 h-4" />
          <span>Jelajahi Marketplace</span>
        </NuxtLink>
        <NuxtLink
          to="/promo"
          class="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-purple-950/70 border border-slate-200/80 dark:border-purple-900/50 hover:border-crimson-500/50 transition-colors whitespace-nowrap"
        >
          <Tag class="w-4 h-4 text-crimson-600 dark:text-crimson-400" />
          <span>Lihat Halaman Promo</span>
        </NuxtLink>
      </div>
    </section>

    <!-- Initial Skeleton State Before Client Clock Ready -->
    <section v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="n in 3"
        :key="n"
        class="h-80 rounded-2xl zen-shimmer border border-slate-200/60 dark:border-purple-900/30"
      />
    </section>
  </div>
</template>
