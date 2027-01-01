<script setup>
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Clock,
  MessageCircle,
  Tag,
  Award,
  Gamepad2,
  Sparkles,
  Scale,
  Zap,
} from 'lucide-vue-next'

useHead({
  title: 'ZEN POIN — Verified Gaming Account & Rekber Marketplace',
})

const supabase = useSupabase()
const {
  settings: flashSaleSettings,
  isLive: isFlashSaleLive,
  compactCountdown: flashSaleCountdown,
  startClock: startFlashSaleClock,
  fetchSettings: fetchFlashSaleSettings,
} = useFlashSale()

// === Dynamic Data from Supabase ===
const { data: catalogData } = await useAsyncData('home-catalog', async () => {
  const [gamesRes, flashRes, promoRes, bestRes, allAvailRes] = await Promise.all([
    supabase.from('games').select('*').order('created_at', { ascending: true }),
    supabase
      .from('accounts')
      .select('*')
      .eq('status', 'available')
      .eq('is_flash_sale', true)
      .order('created_at', { ascending: false }),
    supabase
      .from('accounts')
      .select('*')
      .eq('status', 'available')
      .eq('is_promo', true)
      .order('created_at', { ascending: false }),
    supabase
      .from('accounts')
      .select('*')
      .eq('status', 'available')
      .eq('is_best', true)
      .order('created_at', { ascending: false }),
    supabase
      .from('accounts')
      .select('*')
      .eq('status', 'available'),
  ])

  return {
    games: gamesRes.data || [],
    flashSaleAccounts: (flashRes.data || []).slice(0, 3),
    promoAccounts: (promoRes.data || []).slice(0, 3),
    bestAccounts: (bestRes.data || []).slice(0, 3),
    availableAccounts: allAvailRes.data || [],
  }
})

const games = computed(() => catalogData.value?.games || [])
const flashSaleHighlights = computed(() => catalogData.value?.flashSaleAccounts || [])
const promoHighlights = computed(() => catalogData.value?.promoAccounts || [])
const bestHighlights = computed(() => catalogData.value?.bestAccounts || [])
const availableAccounts = computed(() => catalogData.value?.availableAccounts || [])

const genreMap = computed(() => {
  const map = {}
  games.value.forEach((g) => {
    map[g.name] = g.genre
  })
  return map
})

const getGameCount = (gameName) =>
  availableAccounts.value.filter(a => a.game === gameName).length

// === Hero Horizontal Auto-Carousel (6000ms) ===
const activeSlide = ref(0)
const isCarouselPaused = ref(false)
let carouselInterval = null
const heroLoadedMap = reactive({ 0: false, 1: false, 2: false })

const heroSlides = computed(() => [
  {
    id: 'welcome',
    badge: 'Verified Gaming Account & Rekber Marketplace',
    badgeIcon: ShieldCheck,
    title: 'Selamat datang di Zenpoint, tempat jual akun termurah dan terpercaya.',
    subtitle:
      'Seluruh transaksi diproses secara aman (secure) dan terverifikasi langsung bersama Admin resmi melalui WhatsApp.',
    primaryLabel: 'Eksplorasi Katalog',
    primaryTo: '/katalog',
    secondaryLabel: 'Cara Amanin Akun',
    secondaryTo: '/amanin-akun',
    secondaryIcon: ShieldCheck,
    image: '/images/hero-showcase.jpg',
    imageAlt: 'Etalase akun game ZEN POIN',
    showFlashCountdown: false,
  },
  {
    id: 'flash-sale',
    badge: isFlashSaleLive.value ? 'Flash Sale Sedang Berlangsung' : 'Penawaran Harga Spesial',
    badgeIcon: Zap,
    title: isFlashSaleLive.value
      ? (flashSaleSettings.value?.title || 'Flash Sale Spesial ZEN POIN')
      : 'Koleksi Akun Promo & Flash Sale Pilihan.',
    subtitle:
      'Harga terpangkas khusus dalam waktu terbatas. Amankan akun incaran Anda langsung melalui WhatsApp Admin resmi.',
    primaryLabel: 'Lihat Flash Sale',
    primaryTo: '/flash-sale',
    secondaryLabel: 'Semua Promo',
    secondaryTo: '/promo',
    secondaryIcon: Tag,
    image: '/images/accounts/ml-collector.jpg',
    imageAlt: 'Promo Flash Sale akun game pilihan ZEN POIN',
    showFlashCountdown: true,
  },
  {
    id: 'rekber',
    badge: 'Jasa MC / Rekber Resmi & Transparan',
    badgeIcon: Scale,
    title: 'Jasa MC dan Rekber aman dengan fee termurah & ramah di kantong.',
    subtitle:
      'Pendampingan penuh dari pengecekan akun hingga serah terima data dengan jalur resmi WhatsApp Admin.',
    primaryLabel: 'Cek Jam Admin',
    primaryTo: '#jam-operasional',
    secondaryLabel: 'Panduan Amanin Akun',
    secondaryTo: '/amanin-akun',
    secondaryIcon: ShieldCheck,
    image: '/images/accounts/val-radiant.jpg',
    imageAlt: 'Layanan MC dan Rekber terpercaya ZEN POIN',
    showFlashCountdown: false,
  },
])

const nextSlide = () => {
  activeSlide.value = (activeSlide.value + 1) % heroSlides.value.length
}

const prevSlide = () => {
  activeSlide.value = (activeSlide.value - 1 + heroSlides.value.length) % heroSlides.value.length
}

const goToSlide = (idx) => {
  activeSlide.value = idx
}

const startCarousel = () => {
  if (carouselInterval) clearInterval(carouselInterval)
  carouselInterval = setInterval(() => {
    if (!isCarouselPaused.value) {
      nextSlide()
    }
  }, 6000)
}

const pauseCarousel = () => {
  isCarouselPaused.value = true
}

const resumeCarousel = () => {
  isCarouselPaused.value = false
}

// === Live Operational Hours (WIB / Asia/Jakarta) ===
const currentTimeWib = ref('--:--:--')
const currentHourWib = ref(null)
const isClockReady = ref(false)
let clockInterval = null

const updateWibClock = () => {
  const now = new Date()
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
  const parts = formatter.formatToParts(now)
  const hh = parts.find(p => p.type === 'hour')?.value ?? '00'
  const mm = parts.find(p => p.type === 'minute')?.value ?? '00'
  const ss = parts.find(p => p.type === 'second')?.value ?? '00'
  const hourNum = Number(hh) % 24

  currentTimeWib.value = `${String(hourNum).padStart(2, '0')}:${mm}:${ss}`
  currentHourWib.value = hourNum
  isClockReady.value = true
}

onMounted(() => {
  updateWibClock()
  clockInterval = setInterval(updateWibClock, 1000)
  fetchFlashSaleSettings()
  startFlashSaleClock()
  startCarousel()
})

onBeforeUnmount(() => {
  if (clockInterval) clearInterval(clockInterval)
  if (carouselInterval) clearInterval(carouselInterval)
})

const isShift1Online = computed(() => {
  if (currentHourWib.value === null) return false
  return currentHourWib.value >= 7 && currentHourWib.value < 18
})

const isShift2Online = computed(() => {
  if (currentHourWib.value === null) return false
  return currentHourWib.value >= 18 || currentHourWib.value < 4
})

const adminShifts = computed(() => [
  {
    id: 'shift-1',
    name: 'Admin Shift 1',
    schedule: '07.00 – 18.00 WIB',
    role: 'Transaksi & Rekber Siang',
    online: isShift1Online.value,
    waUrl: buildWhatsAppUrl(
      'Halo Admin ZEN POIN (Shift 1), saya ingin menanyakan stok akun atau layanan rekber.'
    ),
  },
  {
    id: 'shift-2',
    name: 'Admin Shift 2',
    schedule: '18.00 – 04.00 WIB',
    role: 'Transaksi & Rekber Malam',
    online: isShift2Online.value,
    waUrl: buildWhatsAppUrl(
      'Halo Admin ZEN POIN (Shift 2), saya ingin menanyakan stok akun atau layanan rekber.'
    ),
  },
])
</script>

<template>
  <div class="space-y-16 sm:space-y-20">
    <!-- 1. Hero Horizontal Auto-Carousel (6000ms) -->
    <section
      aria-label="Sorotan Utama ZEN POIN"
      @mouseenter="pauseCarousel"
      @mouseleave="resumeCarousel"
      class="relative overflow-hidden rounded-3xl bg-white/80 dark:bg-gradient-to-br dark:from-purple-950/90 dark:via-slate-900/95 dark:to-crimson-950/75 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/50 shadow-sm dark:shadow-none"
    >
      <!-- Ambient subtle gradient wash for light mode -->
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 bg-gradient-to-br from-purple-100/60 via-transparent to-crimson-100/50 dark:opacity-0"
      />

      <!-- Track -->
      <div
        class="flex transition-transform duration-700 ease-out"
        :style="{ transform: `translateX(-${activeSlide * 100}%)` }"
      >
        <div
          v-for="(slide, idx) in heroSlides"
          :key="slide.id"
          class="w-full shrink-0 grid grid-cols-1 lg:grid-cols-12 items-stretch"
        >
          <!-- Slide Copy -->
          <div class="relative z-10 lg:col-span-7 p-8 sm:p-10 lg:p-14 pb-16 lg:pb-16 flex flex-col justify-center gap-6">
            <div class="flex flex-wrap items-center gap-2.5">
              <div class="inline-flex w-fit items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-100/90 dark:bg-purple-950/80 border border-purple-200/80 dark:border-purple-700/60 text-purple-900 dark:text-purple-200 text-xs font-semibold">
                <component :is="slide.badgeIcon" class="w-4 h-4 text-crimson-600 dark:text-crimson-400 shrink-0" />
                <span>{{ slide.badge }}</span>
              </div>

              <!-- Live Flash Sale Countdown Pill on Slide 2 -->
              <div
                v-if="slide.showFlashCountdown && isFlashSaleLive"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-crimson-600/15 border border-crimson-500/40 text-crimson-600 dark:text-crimson-300 text-xs font-mono font-bold tabular-nums"
              >
                <Zap class="w-3.5 h-3.5 shrink-0" />
                <span>{{ flashSaleCountdown }}</span>
              </div>
            </div>

            <div class="space-y-4">
              <component
                :is="idx === 0 ? 'h1' : 'h2'"
                class="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.12] [text-wrap:balance]"
              >
                {{ slide.title }}
              </component>
              <p class="text-base text-slate-600 dark:text-slate-300/90 leading-relaxed max-w-xl">
                {{ slide.subtitle }}
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-3 pt-1">
              <NuxtLink
                v-if="!slide.primaryTo.startsWith('#')"
                :to="slide.primaryTo"
                class="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 shadow-sm shadow-crimson-500/20 dark:shadow-[0_0_20px_rgba(225,29,72,0.35)] transition-all duration-200 whitespace-nowrap"
              >
                <span>{{ slide.primaryLabel }}</span>
                <ArrowRight class="w-4 h-4" />
              </NuxtLink>
              <a
                v-else
                :href="slide.primaryTo"
                class="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 shadow-sm shadow-crimson-500/20 dark:shadow-[0_0_20px_rgba(225,29,72,0.35)] transition-all duration-200 whitespace-nowrap"
              >
                <span>{{ slide.primaryLabel }}</span>
                <ArrowRight class="w-4 h-4" />
              </a>

              <NuxtLink
                :to="slide.secondaryTo"
                class="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-slate-800 dark:text-slate-100 bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200/80 dark:border-purple-700/50 hover:border-crimson-500/50 transition-all duration-200 whitespace-nowrap"
              >
                <component :is="slide.secondaryIcon" class="w-4 h-4 text-purple-700 dark:text-purple-300" />
                <span>{{ slide.secondaryLabel }}</span>
              </NuxtLink>
            </div>
          </div>

          <!-- Slide Visual -->
          <div class="lg:col-span-5 relative aspect-video lg:aspect-auto lg:min-h-[420px] bg-slate-950 overflow-hidden">
            <div v-if="!heroLoadedMap[idx]" class="absolute inset-0 zen-shimmer" aria-hidden="true" />
            <img
              :src="slide.image"
              :alt="slide.imageAlt"
              loading="lazy"
              decoding="async"
              referrerpolicy="no-referrer"
              @load="heroLoadedMap[idx] = true"
              class="w-full h-full object-cover lg:absolute lg:inset-0 transition-opacity duration-500"
              :class="heroLoadedMap[idx] ? 'opacity-100' : 'opacity-0'"
            />
            <div class="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-slate-950/60 via-purple-950/20 to-transparent pointer-events-none" />
          </div>
        </div>
      </div>

      <!-- Carousel Controls (Left / Right) -->
      <button
        type="button"
        @click="prevSlide"
        aria-label="Slide sebelumnya"
        class="hidden sm:grid place-items-center absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/80 dark:bg-slate-950/75 backdrop-blur-xl border border-slate-200/80 dark:border-purple-800/60 text-slate-800 dark:text-slate-100 hover:border-crimson-500/60 hover:text-crimson-600 dark:hover:text-crimson-400 transition-colors"
      >
        <ChevronLeft class="w-5 h-5" />
      </button>
      <button
        type="button"
        @click="nextSlide"
        aria-label="Slide berikutnya"
        class="hidden sm:grid place-items-center absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/80 dark:bg-slate-950/75 backdrop-blur-xl border border-slate-200/80 dark:border-purple-800/60 text-slate-800 dark:text-slate-100 hover:border-crimson-500/60 hover:text-crimson-600 dark:hover:text-crimson-400 transition-colors"
      >
        <ChevronRight class="w-5 h-5" />
      </button>

      <!-- Bottom Progress Dots -->
      <div class="absolute bottom-5 left-8 sm:left-10 lg:left-14 z-20 flex items-center gap-2">
        <button
          v-for="(slide, idx) in heroSlides"
          :key="`dot-${slide.id}`"
          type="button"
          @click="goToSlide(idx)"
          :aria-label="`Pindah ke slide ${idx + 1}`"
          :aria-current="activeSlide === idx ? 'true' : undefined"
          class="h-2 rounded-full transition-all duration-300"
          :class="activeSlide === idx
            ? 'w-8 bg-crimson-600 dark:bg-crimson-500'
            : 'w-2 bg-slate-400/50 dark:bg-slate-500/50 hover:bg-crimson-400'"
        />
      </div>
    </section>

    <!-- 2. Flash Sale Aktif (Hanya tampil jika Event aktif & stok tersedia) -->
    <section
      v-if="isFlashSaleLive && flashSaleHighlights.length"
      class="space-y-6 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-crimson-50/90 via-white/85 to-purple-50/90 dark:from-crimson-950/35 dark:via-slate-900/90 dark:to-purple-950/55 backdrop-blur-xl border border-crimson-200/80 dark:border-crimson-500/35 shadow-sm dark:shadow-none"
    >
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="space-y-1.5">
          <div class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-crimson-600 dark:text-crimson-400">
            <Zap class="w-4 h-4" />
            <span>Flash Sale Aktif</span>
          </div>
          <h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {{ flashSaleSettings?.title || 'Flash Sale Spesial' }}
          </h2>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-crimson-600/15 border border-crimson-500/40 text-crimson-600 dark:text-crimson-300">
            <Clock class="w-4 h-4 shrink-0" />
            <span class="font-mono text-sm font-bold tracking-wider tabular-nums">
              {{ flashSaleCountdown }}
            </span>
          </div>

          <NuxtLink
            to="/flash-sale"
            class="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-sm font-semibold text-white bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 shadow-sm shadow-crimson-500/20 transition-colors whitespace-nowrap"
          >
            <span>Lihat Semua</span>
            <ChevronRight class="w-4 h-4" />
          </NuxtLink>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AccountCard
          v-for="item in flashSaleHighlights"
          :key="item.id"
          :account="item"
          :genre="genreMap[item.game] || ''"
        />
      </div>
    </section>

    <!-- 3. Live Operational Hours Widget -->
    <section id="jam-operasional" class="space-y-6 scroll-mt-24">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div class="space-y-1">
          <h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Jam Operasional Admin
          </h2>
          <p class="text-sm text-slate-600 dark:text-slate-400">
            Status ketersediaan admin diperbarui otomatis berdasarkan waktu Indonesia Barat.
          </p>
        </div>

        <!-- Live Digital WIB Clock -->
        <div class="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none shrink-0">
          <Clock class="w-4 h-4 text-crimson-600 dark:text-crimson-400 shrink-0" />
          <div class="leading-none">
            <span class="font-mono text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 tabular-nums">
              {{ currentTimeWib }}
            </span>
            <span class="ml-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">WIB</span>
          </div>
        </div>
      </div>

      <!-- 2 Shift Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <article
          v-for="shift in adminShifts"
          :key="shift.id"
          class="p-6 sm:p-7 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border shadow-sm dark:shadow-none flex flex-col justify-between gap-5 transition-colors duration-200"
          :class="shift.online
            ? 'border-emerald-500/35 dark:border-emerald-500/30'
            : 'border-slate-200/80 dark:border-purple-900/40'"
        >
          <div class="space-y-4">
            <div class="flex items-start justify-between gap-3">
              <div class="space-y-1">
                <h3 class="text-lg font-bold text-slate-900 dark:text-slate-50">
                  {{ shift.name }}
                </h3>
                <p class="text-xs text-slate-500 dark:text-slate-400">
                  {{ shift.role }}
                </p>
              </div>

              <span class="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap">
                {{ shift.schedule }}
              </span>
            </div>

            <!-- Live Status Indicator -->
            <div class="flex items-center gap-2.5 text-sm font-medium">
              <template v-if="isClockReady && shift.online">
                <span class="relative flex h-2.5 w-2.5 shrink-0">
                  <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                </span>
                <span class="text-emerald-700 dark:text-emerald-400">Online — Siap Transaksi</span>
              </template>
              <template v-else>
                <span class="inline-flex h-2.5 w-2.5 rounded-full bg-slate-400 dark:bg-crimson-500/80 shrink-0" />
                <span class="text-slate-600 dark:text-slate-400">Offline — Jam Kerja Berakhir</span>
              </template>
            </div>
          </div>

          <div class="space-y-2.5 pt-4 border-t border-slate-200/70 dark:border-purple-900/30">
            <a
              v-if="isClockReady && shift.online"
              :href="shift.waUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="w-full py-2.5 px-5 rounded-full text-sm font-semibold text-white bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 shadow-sm shadow-crimson-500/20 dark:shadow-[0_0_20px_rgba(225,29,72,0.35)] inline-flex items-center justify-center gap-2 transition-all duration-200"
            >
              <MessageCircle class="w-4 h-4" />
              <span>Hubungi Admin via WhatsApp</span>
            </a>

            <template v-else>
              <button
                type="button"
                disabled
                aria-disabled="true"
                class="w-full py-2.5 px-5 rounded-full text-sm font-semibold text-slate-500 dark:text-slate-400 bg-slate-200/80 dark:bg-slate-800/70 border border-slate-300/60 dark:border-slate-700/60 inline-flex items-center justify-center gap-2 pointer-events-none opacity-50"
              >
                <MessageCircle class="w-4 h-4" />
                <span>Hubungi Admin via WhatsApp</span>
              </button>
              <p class="text-xs text-slate-500 dark:text-slate-400 text-center">
                Admin sedang istirahat dan tidak dapat dihubungi di luar jam kerja
              </p>
            </template>
          </div>
        </article>
      </div>
    </section>

    <!-- 4. Tentang JB (Apple Bento Grid) -->
    <section class="space-y-6">
      <div class="space-y-1">
        <h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Tentang JB
        </h2>
        <p class="text-sm text-slate-600 dark:text-slate-400">
          Ringkasan layanan jual beli akun dan pendampingan transaksi resmi di ZenPoint.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Bento Card 1 -->
        <article class="md:col-span-2 p-7 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none flex flex-col justify-between gap-6">
          <span class="w-11 h-11 rounded-2xl bg-purple-100 dark:bg-purple-950/80 text-purple-800 dark:text-purple-200 grid place-items-center">
            <Gamepad2 class="w-5 h-5" />
          </span>
          <div class="space-y-2">
            <h3 class="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              All Akun Game Populer
            </h3>
            <p class="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              ZenPoint menyediakan All Akun seperti (<strong class="font-bold text-slate-900 dark:text-slate-50">Akun ML, FF, PUBG, HOK, COC</strong>).
            </p>
          </div>
        </article>

        <!-- Bento Card 2 -->
        <article class="p-7 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none flex flex-col justify-between gap-6">
          <span class="w-11 h-11 rounded-2xl bg-crimson-50 dark:bg-crimson-950/60 text-crimson-600 dark:text-crimson-400 grid place-items-center">
            <Sparkles class="w-5 h-5" />
          </span>
          <div class="space-y-2">
            <h3 class="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Jasa In-Game
            </h3>
            <p class="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              ZenPoint juga menyediakan Jasa (<em class="italic text-slate-900 dark:text-slate-100">Give Skin, Starlight, DLL</em>).
            </p>
          </div>
        </article>

        <!-- Bento Card 3 -->
        <article class="md:col-span-3 p-7 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div class="flex flex-col sm:flex-row sm:items-center gap-5">
            <span class="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950/80 text-purple-800 dark:text-purple-200 grid place-items-center shrink-0">
              <Scale class="w-5 h-5" />
            </span>
            <div class="space-y-1.5">
              <h3 class="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                Jasa MC / Rekber Terpercaya
              </h3>
              <p class="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                ZenPoint juga menyediakan Jasa MC/Rekber terpercaya dengan <strong class="font-bold text-crimson-600 dark:text-crimson-400">Fee Termurah &amp; Ramah di Kantong</strong>.
              </p>
            </div>
          </div>
          <NuxtLink
            to="/amanin-akun"
            class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-purple-950/70 border border-slate-200/80 dark:border-purple-900/50 hover:border-crimson-500/50 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Panduan Amanin Akun</span>
            <ChevronRight class="w-4 h-4" />
          </NuxtLink>
        </article>
      </div>
    </section>

    <!-- 5. Game Terpopuler (Dynamic from Supabase `games` table) -->
    <section class="space-y-6">
      <div class="flex items-end justify-between gap-4">
        <div class="space-y-1">
          <h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Game Terpopuler
          </h2>
          <p class="text-sm text-slate-600 dark:text-slate-400">
            Pilih kategori game untuk langsung melihat stok akun yang tersedia.
          </p>
        </div>
        <NuxtLink
          to="/katalog"
          class="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-crimson-600 dark:text-crimson-400 hover:underline whitespace-nowrap shrink-0"
        >
          <span>Semua game</span>
          <ChevronRight class="w-4 h-4" />
        </NuxtLink>
      </div>

      <div v-if="games.length" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <NuxtLink
          v-for="game in games"
          :key="game.id"
          :to="{ path: '/katalog', query: { game: game.name } }"
          class="group p-4 sm:p-5 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none transition-all duration-200 hover:-translate-y-0.5 hover:border-crimson-500/50 flex flex-col gap-3.5"
        >
          <div class="flex items-center justify-between gap-2">
            <GameIcon
              :src="game.icon_url"
              :alt="game.name"
              size-class="w-12 h-12"
              rounded-class="rounded-2xl"
            />
            <span class="px-2.5 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950/90 text-purple-900 dark:text-purple-200 text-[11px] font-medium whitespace-nowrap">
              {{ game.genre }}
            </span>
          </div>

          <div class="space-y-0.5">
            <h3 class="text-sm font-bold text-slate-900 dark:text-slate-50 leading-snug truncate">
              {{ game.name }}
            </h3>
            <p class="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {{ getGameCount(game.name) }} akun tersedia
            </p>
          </div>
        </NuxtLink>
      </div>
    </section>

    <!-- 6. Penawaran Promo (Max 3 available promo accounts) -->
    <section v-if="promoHighlights.length" class="space-y-6">
      <div class="flex items-end justify-between gap-4">
        <div class="space-y-1">
          <div class="inline-flex items-center gap-1.5 text-xs font-semibold text-crimson-600 dark:text-crimson-400">
            <Tag class="w-3.5 h-3.5" />
            <span>Potongan harga terbatas</span>
          </div>
          <h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Penawaran Promo
          </h2>
        </div>
        <NuxtLink
          to="/promo"
          class="inline-flex items-center gap-1 text-sm font-semibold text-crimson-600 dark:text-crimson-400 hover:underline whitespace-nowrap shrink-0"
        >
          <span>Lihat semua promo</span>
          <ChevronRight class="w-4 h-4" />
        </NuxtLink>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AccountCard
          v-for="item in promoHighlights"
          :key="item.id"
          :account="item"
          :genre="genreMap[item.game] || ''"
        />
      </div>
    </section>

    <!-- 7. Akun Pilihan Terbaik (Max 3 available best accounts) -->
    <section class="space-y-6">
      <div class="flex items-end justify-between gap-4">
        <div class="space-y-1">
          <div class="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 dark:text-purple-300">
            <Award class="w-3.5 h-3.5" />
            <span>Kurasi utama</span>
          </div>
          <h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Akun Pilihan Terbaik
          </h2>
        </div>
        <NuxtLink
          to="/katalog"
          class="inline-flex items-center gap-1 text-sm font-semibold text-crimson-600 dark:text-crimson-400 hover:underline whitespace-nowrap shrink-0"
        >
          <span>Buka katalog</span>
          <ChevronRight class="w-4 h-4" />
        </NuxtLink>
      </div>

      <div v-if="bestHighlights.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AccountCard
          v-for="item in bestHighlights"
          :key="item.id"
          :account="item"
          :genre="genreMap[item.game] || ''"
        />
      </div>
      <div
        v-else
        class="p-10 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 text-center space-y-2"
      >
        <p class="text-sm font-semibold text-slate-900 dark:text-slate-100">Belum ada akun pilihan saat ini</p>
        <p class="text-sm text-slate-600 dark:text-slate-400">
          Tambahkan stok melalui tombol Add Account untuk menampilkan koleksi unggulan.
        </p>
      </div>
    </section>
  </div>
</template>
