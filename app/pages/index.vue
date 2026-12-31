<script setup>
import {
  ArrowRight,
  ChevronRight,
  ShieldCheck,
  QrCode,
  Tag,
  Award,
} from 'lucide-vue-next'

const supabase = useSupabase()

const { data: catalogData } = await useAsyncData('home-catalog', async () => {
  const [gamesRes, accountsRes] = await Promise.all([
    supabase.from('games').select('*').order('created_at', { ascending: true }),
    supabase.from('accounts').select('*').order('created_at', { ascending: false }),
  ])
  return {
    games: gamesRes.data || [],
    accounts: accountsRes.data || [],
  }
})

const games = computed(() => catalogData.value?.games || [])
const accounts = computed(() => catalogData.value?.accounts || [])

const genreMap = computed(() => {
  const map = {}
  games.value.forEach((g) => {
    map[g.name] = g.genre
  })
  return map
})

const availableAccounts = computed(() =>
  accounts.value.filter(a => a.status === 'available')
)

const promoHighlights = computed(() =>
  availableAccounts.value.filter(a => a.is_promo).slice(0, 3)
)

const bestHighlights = computed(() =>
  availableAccounts.value.filter(a => a.is_best).slice(0, 3)
)

const totalSold = computed(() =>
  accounts.value.filter(a => a.status === 'sold').length
)

const getGameCount = (gameName) =>
  availableAccounts.value.filter(a => a.game === gameName).length

const heroLoaded = ref(false)
const heroImg = ref(null)

onMounted(() => {
  if (heroImg.value?.complete && heroImg.value?.naturalWidth > 0) {
    heroLoaded.value = true
  }
})
</script>

<template>
  <div class="space-y-16 sm:space-y-20">
    <!-- Hero Section -->
    <section class="relative overflow-hidden rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none">
      <div class="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <!-- Left Copy -->
        <div class="lg:col-span-6 p-8 sm:p-10 lg:p-14 flex flex-col justify-center gap-6">
          <div class="inline-flex items-center gap-2 text-xs font-semibold text-crimson-600 dark:text-crimson-400">
            <ShieldCheck class="w-4 h-4" />
            <span>Stok terverifikasi dan siap serah terima</span>
          </div>

          <div class="space-y-4">
            <h1 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.1] [text-wrap:balance]">
              Kurasi Akun Game <span class="text-crimson-600 dark:text-crimson-400">Presisi & Aman</span> di ZEN POIN
            </h1>
            <p class="text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
              Telusuri stok akun dari berbagai game populer dengan pencarian instan, filter genre, dan pengurutan harga termurah hingga termahal.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-3 pt-1">
            <NuxtLink
              to="/katalog"
              class="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 shadow-sm shadow-crimson-500/20 dark:shadow-[0_0_20px_rgba(225,29,72,0.35)] transition-all duration-200"
            >
              <span>Jelajahi Katalog</span>
              <ArrowRight class="w-4 h-4" />
            </NuxtLink>
            <NuxtLink
              to="/kontak"
              class="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100/90 dark:bg-purple-950/60 border border-slate-200/80 dark:border-purple-900/50 hover:border-crimson-500/50 transition-colors"
            >
              <QrCode class="w-4 h-4" />
              <span>Cara Bayar & QRIS</span>
            </NuxtLink>
          </div>

          <div class="pt-4 border-t border-slate-200/80 dark:border-purple-900/30 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            <span><strong class="text-slate-900 dark:text-slate-100 font-semibold">{{ games.length }}</strong> judul game</span>
            <span aria-hidden="true">·</span>
            <span><strong class="text-slate-900 dark:text-slate-100 font-semibold">{{ availableAccounts.length }}</strong> akun ready</span>
            <span aria-hidden="true">·</span>
            <span><strong class="text-slate-900 dark:text-slate-100 font-semibold">{{ totalSold }}</strong> arsip terjual</span>
          </div>
        </div>

        <!-- Right Visual -->
        <div class="lg:col-span-6 relative aspect-video lg:aspect-auto lg:min-h-full bg-slate-950 overflow-hidden">
          <div v-if="!heroLoaded" class="absolute inset-0 zen-shimmer" aria-hidden="true" />
          <img
            ref="heroImg"
            src="/images/hero-showcase.jpg"
            alt="Showcase hardware gaming ZEN POIN"
            decoding="async"
            referrerpolicy="no-referrer"
            @load="heroLoaded = true"
            class="w-full h-full object-cover lg:absolute lg:inset-0 transition-opacity duration-500"
            :class="heroLoaded ? 'opacity-100' : 'opacity-0'"
          />
          <div class="absolute inset-0 bg-gradient-to-r from-slate-950/35 via-transparent to-purple-950/25 pointer-events-none" />
        </div>
      </div>
    </section>

    <!-- Game Terpopuler (Dynamic from Supabase `games` table) -->
    <section class="space-y-6">
      <div class="flex items-end justify-between gap-4">
        <div class="space-y-1">
          <h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Game Terpopuler
          </h2>
          <p class="text-sm text-slate-600 dark:text-slate-400">
            Pilih game untuk langsung memfilter katalog berdasarkan kategori dan harga.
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

    <!-- Highlight Akun Promo -->
    <section v-if="promoHighlights.length" class="space-y-6">
      <div class="flex items-end justify-between gap-4">
        <div class="space-y-1">
          <div class="inline-flex items-center gap-1.5 text-xs font-semibold text-crimson-600 dark:text-crimson-400">
            <Tag class="w-3.5 h-3.5" />
            <span>Penawaran terbatas</span>
          </div>
          <h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Highlight Akun Promo
          </h2>
        </div>
        <NuxtLink
          to="/promo"
          class="inline-flex items-center gap-1 text-sm font-semibold text-crimson-600 dark:text-crimson-400 hover:underline whitespace-nowrap shrink-0"
        >
          <span>Lihat semua</span>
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

    <!-- Akun Pilihan Terbaik -->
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
