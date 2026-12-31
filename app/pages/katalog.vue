<script setup>
import { RotateCcw, SearchX } from 'lucide-vue-next'

useHead({
  title: 'Katalog Akun Reguler — ZEN POIN',
})

const route = useRoute()
const router = useRouter()
const supabase = useSupabase()

const searchQuery = ref('')
const selectedGame = ref(
  typeof route.query.game === 'string' && route.query.game ? route.query.game : 'all'
)
const selectedGenre = ref('all')
const sortBy = ref('newest')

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
const regularAccounts = computed(() =>
  (catalogData.value?.accounts || []).filter(a => !a.is_promo)
)

const genreMap = computed(() => {
  const map = {}
  games.value.forEach((g) => {
    map[g.name] = g.genre
  })
  return map
})

const countsByGame = computed(() => {
  const counts = {}
  regularAccounts.value.forEach((item) => {
    counts[item.game] = (counts[item.game] || 0) + 1
  })
  return counts
})

const updateGameQuery = (game) => {
  selectedGame.value = game
  const nextQuery = { ...route.query }
  if (game === 'all') {
    delete nextQuery.game
  } else {
    nextQuery.game = game
  }
  router.replace({ query: nextQuery })
}

watch(() => route.query.game, (next) => {
  selectedGame.value = typeof next === 'string' && next ? next : 'all'
})

const filteredAccounts = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()

  const list = regularAccounts.value.filter((item) => {
    const itemGenre = genreMap.value[item.game] || ''
    const matchGame = selectedGame.value === 'all' || item.game === selectedGame.value
    const matchGenre = selectedGenre.value === 'all' || itemGenre === selectedGenre.value
    const matchSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.code.toLowerCase().includes(q) ||
      item.game.toLowerCase().includes(q)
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
  searchQuery.value = ''
  selectedGenre.value = 'all'
  sortBy.value = 'newest'
  updateGameQuery('all')
}
</script>

<template>
  <div class="space-y-10">
    <!-- Page Header -->
    <section class="space-y-2 max-w-2xl">
      <p class="text-xs font-semibold text-purple-700 dark:text-purple-300">Katalog reguler</p>
      <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
        Akun Reguler Siap Pakai
      </h1>
      <p class="text-sm sm:text-base text-slate-600 dark:text-slate-400">
        Filter cepat berdasarkan ikon game, genre, pencarian spesifikasi, atau urutkan dari harga termurah.
      </p>
    </section>

    <!-- Smart Filter Bar -->
    <CatalogControls
      :games="games"
      :counts-by-game="countsByGame"
      :total-count="regularAccounts.length"
      :filtered-count="filteredAccounts.length"
      v-model:search="searchQuery"
      :selected-game="selectedGame"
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
          Tidak ada stok reguler yang sesuai dengan kombinasi filter saat ini. Coba reset filter atau cek halaman Promo.
        </p>
      </div>
      <div class="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          @click="resetFilters"
          class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 text-white shadow-sm shadow-crimson-500/20 dark:shadow-[0_0_20px_rgba(225,29,72,0.35)] transition-colors"
        >
          <RotateCcw class="w-4 h-4" />
          <span>Reset Filter</span>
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
