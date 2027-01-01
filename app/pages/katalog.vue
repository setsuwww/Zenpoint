<script setup>
import { RotateCcw, SearchX, Filter, X } from 'lucide-vue-next'

useHead({
  title: 'Katalog Akun — ZEN POIN',
})

const route = useRoute()
const router = useRouter()
const supabase = useSupabase()

const selectedGame = ref(route.query.game ? String(route.query.game) : 'ALL')
const searchQuery = ref(route.query.q ? String(route.query.q) : '')
const selectedGenre = ref('all')
const sortBy = ref('newest')

// Sinkronkan otomatis setiap kali user mengklik game baru atau mencari kata kunci dari dropdown Navbar
watch(
  () => route.query,
  (newQuery) => {
    selectedGame.value = newQuery.game ? String(newQuery.game) : 'ALL'
    searchQuery.value = newQuery.q ? String(newQuery.q) : ''
  },
  { immediate: true }
)

const { data: catalogData } = await useAsyncData('katalog-data', async () => {
  const [gamesRes, accountsRes] = await Promise.all([
    supabase.from('games').select('*').order('created_at', { ascending: true }),
    supabase.from('accounts').select('*').eq('status', 'available').order('created_at', { ascending: false }),
  ])
  return {
    games: gamesRes.data || [],
    accounts: accountsRes.data || [],
  }
})

const games = computed(() => catalogData.value?.games || [])
const allAvailableAccounts = computed(() => catalogData.value?.accounts || [])

const genreMap = computed(() => {
  const map = {}
  games.value.forEach((g) => {
    map[g.name] = g.genre
  })
  return map
})

const countsByGame = computed(() => {
  const counts = {}
  allAvailableAccounts.value.forEach((item) => {
    counts[item.game] = (counts[item.game] || 0) + 1
  })
  return counts
})

const controlSelectedGame = computed(() =>
  selectedGame.value === 'ALL' ? 'all' : selectedGame.value
)

const updateGameQuery = (game) => {
  const nextGame = !game || game === 'all' ? 'ALL' : game
  selectedGame.value = nextGame
  const nextQuery = { ...route.query }
  if (nextGame === 'ALL') {
    delete nextQuery.game
  } else {
    nextQuery.game = nextGame
  }
  router.replace({ query: nextQuery })
}

const updateSearchQuery = (val) => {
  searchQuery.value = val
  const nextQuery = { ...route.query }
  if (val.trim()) {
    nextQuery.q = val
  } else {
    delete nextQuery.q
  }
  router.replace({ query: nextQuery })
}

const filteredAccounts = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()

  const list = allAvailableAccounts.value.filter((item) => {
    const itemGenre = genreMap.value[item.game] || ''
    const matchGame = selectedGame.value === 'ALL' || item.game === selectedGame.value
    const matchGenre = selectedGenre.value === 'all' || itemGenre === selectedGenre.value
    const matchSearch =
      !q ||
      String(item.title || '').toLowerCase().includes(q) ||
      String(item.description || '').toLowerCase().includes(q) ||
      String(item.code || '').toLowerCase().includes(q) ||
      String(item.game || '').toLowerCase().includes(q)
    return matchGame && matchGenre && matchSearch
  })

  if (sortBy.value === 'price-asc') {
    return [...list].sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b))
  }
  if (sortBy.value === 'price-desc') {
    return [...list].sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a))
  }
  return list
})

const resetFilters = () => {
  selectedGame.value = 'ALL'
  searchQuery.value = ''
  selectedGenre.value = 'all'
  sortBy.value = 'newest'
  router.replace({ query: {} })
}
</script>

<template>
  <div class="space-y-8 sm:space-y-10">
    <!-- Page Header -->
    <section class="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div class="space-y-2 max-w-2xl">
        <p class="text-xs font-semibold text-purple-700 dark:text-purple-300">Katalog lengkap</p>
        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
          Akun Game Siap Transaksi
        </h1>
        <p class="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Pilih game dari search bar di atas atau gunakan filter di bawah untuk menemukan akun termurah dan terbaik.
        </p>
      </div>
    </section>

    <!-- Active Filter Pill Banner (From Navbar Dropdown / Search) -->
    <section
      v-if="selectedGame !== 'ALL' || searchQuery.trim()"
      class="flex flex-wrap items-center gap-3 p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-purple-200/80 dark:border-purple-900/50 shadow-sm dark:shadow-none"
    >
      <div
        v-if="selectedGame !== 'ALL'"
        class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-crimson-600 text-white text-xs sm:text-sm font-semibold"
      >
        <Filter class="w-3.5 h-3.5 shrink-0" />
        <span>Menampilkan akun: {{ selectedGame }}</span>
        <button
          type="button"
          @click="updateGameQuery('all')"
          aria-label="Hapus filter game"
          class="hover:opacity-75"
        >
          <X class="w-3.5 h-3.5" />
        </button>
      </div>

      <div
        v-if="searchQuery.trim()"
        class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-100 dark:bg-purple-950/90 text-purple-900 dark:text-purple-200 border border-purple-200 dark:border-purple-800/60 text-xs sm:text-sm font-semibold"
      >
        <span>Kata kunci: "{{ searchQuery.trim() }}"</span>
        <button
          type="button"
          @click="updateSearchQuery('')"
          aria-label="Hapus kata kunci"
          class="hover:opacity-75"
        >
          <X class="w-3.5 h-3.5" />
        </button>
      </div>

      <button
        type="button"
        @click="resetFilters"
        class="ml-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 hover:border-crimson-500/50 transition-colors"
      >
        <RotateCcw class="w-3.5 h-3.5" />
        <span>Lihat Semua Game</span>
      </button>
    </section>

    <!-- Smart Filter Bar -->
    <CatalogControls
      :games="games"
      :counts-by-game="countsByGame"
      :total-count="allAvailableAccounts.length"
      :filtered-count="filteredAccounts.length"
      :search="searchQuery"
      @update:search="updateSearchQuery"
      :selected-game="controlSelectedGame"
      @update:selected-game="updateGameQuery"
      v-model:selected-genre="selectedGenre"
      v-model:sort-by="sortBy"
      @reset="resetFilters"
    />

    <!-- Account Grid -->
    <section v-if="filteredAccounts.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <AccountCard
        v-for="item in filteredAccounts"
        :key="item.id"
        :account="item"
        :genre="genreMap[item.game] || ''"
      />
    </section>

    <!-- Smart Empty State -->
    <section
      v-else
      class="p-12 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 text-center space-y-5"
    >
      <div class="w-12 h-12 mx-auto rounded-2xl bg-purple-100 dark:bg-purple-950/80 text-purple-800 dark:text-purple-200 grid place-items-center">
        <SearchX class="w-5 h-5" />
      </div>
      <div class="space-y-1.5 max-w-md mx-auto">
        <h2 class="text-lg font-bold text-slate-900 dark:text-slate-50">
          Akun tidak ditemukan
        </h2>
        <p class="text-sm text-slate-600 dark:text-slate-400">
          Tidak ada stok yang sesuai dengan kombinasi filter saat ini. Klik tombol di bawah untuk menampilkan semua akun.
        </p>
      </div>
      <div class="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          @click="resetFilters"
          class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 text-white shadow-sm shadow-crimson-500/20 dark:shadow-[0_0_20px_rgba(225,29,72,0.35)] transition-colors"
        >
          <RotateCcw class="w-4 h-4" />
          <span>Lihat Semua Game</span>
        </button>
        <NuxtLink
          to="/promo"
          class="px-5 py-2.5 rounded-full text-sm font-semibold bg-slate-100 dark:bg-purple-950/70 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-purple-900/50 hover:border-crimson-500/50 transition-colors"
        >
          Lihat Halaman Promo
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
