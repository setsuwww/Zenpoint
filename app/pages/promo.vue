<script setup>
import { Tag, RotateCcw, SearchX } from 'lucide-vue-next'

useHead({
  title: 'Etalase Promo — ZEN POIN',
})

const supabase = useSupabase()

const searchQuery = ref('')
const selectedGame = ref('all')
const selectedGenre = ref('all')
const sortBy = ref('newest')

const { data: promoData } = await useAsyncData('promo-data', async () => {
  const [gamesRes, accountsRes] = await Promise.all([
    supabase.from('games').select('*').order('created_at', { ascending: true }),
    supabase.from('accounts').select('*').eq('status', 'available').order('created_at', { ascending: false }),
  ])
  return {
    games: gamesRes.data || [],
    accounts: accountsRes.data || [],
  }
})

const games = computed(() => promoData.value?.games || [])
const promoAccounts = computed(() =>
  (promoData.value?.accounts || []).filter(a => a.is_promo)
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
  promoAccounts.value.forEach((item) => {
    counts[item.game] = (counts[item.game] || 0) + 1
  })
  return counts
})

const maxDiscount = computed(() => {
  return promoAccounts.value.reduce((best, item) => {
    const pct = calcDiscountPercent(item.price, item.promo_price)
    return pct > best ? pct : best
  }, 0)
})

const filteredAccounts = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()

  const list = promoAccounts.value.filter((item) => {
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
  selectedGame.value = 'all'
  selectedGenre.value = 'all'
  sortBy.value = 'newest'
}
</script>

<template>
  <div class="space-y-10">
    <!-- Promo Hero Header -->
    <section class="p-8 sm:p-10 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none flex flex-col md:flex-row md:items-end justify-between gap-6">
      <div class="space-y-2.5 max-w-2xl">
        <div class="inline-flex items-center gap-1.5 text-xs font-semibold text-crimson-600 dark:text-crimson-400">
          <Tag class="w-4 h-4" />
          <span>Harga spesial terbatas</span>
        </div>
        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
          Etalase Akun Promo
        </h1>
        <p class="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Temukan diskon terbaik dengan pencarian instan, filter ikon game, dan pengurutan harga termurah.
        </p>
      </div>

      <div class="flex items-center gap-6 shrink-0 tabular-nums text-sm border-t md:border-t-0 md:border-l border-slate-200/80 dark:border-purple-900/40 pt-4 md:pt-0 md:pl-8">
        <div>
          <p class="text-xs text-slate-500 dark:text-slate-400">Promo aktif</p>
          <p class="text-2xl font-extrabold text-slate-900 dark:text-slate-50">{{ promoAccounts.length }}</p>
        </div>
        <div>
          <p class="text-xs text-slate-500 dark:text-slate-400">Potongan hingga</p>
          <p class="text-2xl font-extrabold text-crimson-600 dark:text-crimson-400">{{ maxDiscount }}%</p>
        </div>
      </div>
    </section>

    <!-- Smart Filter Bar -->
    <CatalogControls
      :games="games"
      :counts-by-game="countsByGame"
      :total-count="promoAccounts.length"
      :filtered-count="filteredAccounts.length"
      v-model:search="searchQuery"
      v-model:selected-game="selectedGame"
      v-model:selected-genre="selectedGenre"
      v-model:sort-by="sortBy"
      @reset="resetFilters"
    />

    <!-- Promo Grid -->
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
          Promo tidak ditemukan
        </h2>
        <p class="text-sm text-slate-600 dark:text-slate-400">
          Belum ada akun promo yang cocok dengan kombinasi pencarian Anda. Coba reset filter atau cek katalog reguler.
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
          to="/katalog"
          class="px-5 py-2.5 rounded-full text-sm font-semibold bg-slate-100 dark:bg-purple-950/70 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-purple-900/50 hover:border-crimson-500/50 transition-colors"
        >
          Lihat Katalog Reguler
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
