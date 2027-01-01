<script setup>
import { RotateCcw, SearchX, Filter, X } from 'lucide-vue-next'

useSeoMeta({
  title: 'Marketplace Akun Game',
  description:
    'Jelajahi katalog akun game terverifikasi di ZENPOIN: Mobile Legends, Free Fire, PUBG, HOK, COC, dan lainnya. Harga transparan & transaksi aman via WhatsApp Admin.',
  ogTitle: 'Marketplace Akun Game — ZENPOIN',
  ogDescription:
    'Jelajahi katalog akun game terverifikasi di ZENPOIN dengan filter game dinamis dan transaksi resmi via WhatsApp Admin.',
  ogImage: '/images/og-cover.png',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogType: 'website',
  ogLocale: 'id_ID',
  ogSiteName: 'ZENPOIN',
  twitterCard: 'summary_large_image',
  twitterTitle: 'Marketplace Akun Game — ZENPOIN',
  twitterDescription:
    'Jelajahi katalog akun game terverifikasi di ZENPOIN dengan filter game dinamis dan transaksi resmi via WhatsApp Admin.',
  twitterImage: '/images/og-cover.png',
})

const route = useRoute()
const router = useRouter()
const supabase = useSupabase()

const selectedGameId = ref(route.query.gameId ? String(route.query.gameId) : 'all')
const sortBy = ref('newest')

const { data: marketplaceData, refresh } = await useAsyncData('marketplace-data', async () => {
  const [gamesRes, accountsRes] = await Promise.all([
    supabase.from('games').select('*').order('created_at', { ascending: true }),
    supabase
      .from('accounts')
      .select(ACCOUNTS_WITH_GAME_SELECT)
      .eq('status', 'available')
      .order('created_at', { ascending: false }),
  ])
  return {
    games: gamesRes.data || [],
    accounts: accountsRes.data || [],
  }
})

const games = computed(() => marketplaceData.value?.games || [])
const allAvailableAccounts = computed(() => marketplaceData.value?.accounts || [])

const syncFromRoute = () => {
  if (route.query.gameId) {
    selectedGameId.value = String(route.query.gameId)
    return
  }
  if (route.query.game) {
    const legacyName = String(route.query.game).toLowerCase()
    const match = games.value.find(g => g.name.toLowerCase() === legacyName)
    selectedGameId.value = match ? match.id : 'all'
    return
  }
  selectedGameId.value = 'all'
}

watch(
  () => [route.query.gameId, route.query.game, games.value.length],
  syncFromRoute,
  { immediate: true }
)

onMounted(() => {
  refresh()
})

const countsByGameId = computed(() => {
  const counts = {}
  allAvailableAccounts.value.forEach((item) => {
    const gid = getAccountGameId(item)
    if (gid) counts[gid] = (counts[gid] || 0) + 1
  })
  return counts
})

const selectedGameName = computed(() => {
  if (selectedGameId.value === 'all') return ''
  return games.value.find(g => g.id === selectedGameId.value)?.name || ''
})

const updateGameQuery = (gameId) => {
  const nextId = !gameId || gameId === 'all' ? 'all' : String(gameId)
  selectedGameId.value = nextId
  const nextQuery = { ...route.query }
  delete nextQuery.q
  delete nextQuery.game
  if (nextId === 'all') {
    delete nextQuery.gameId
  } else {
    nextQuery.gameId = nextId
  }
  router.replace({ query: nextQuery })
}

const filteredAccounts = computed(() => {
  const list = allAvailableAccounts.value.filter(
    item => selectedGameId.value === 'all' || getAccountGameId(item) === selectedGameId.value
  )

  if (sortBy.value === 'price-asc') {
    return [...list].sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b))
  }
  if (sortBy.value === 'price-desc') {
    return [...list].sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a))
  }
  return list
})

const resetFilters = () => {
  selectedGameId.value = 'all'
  sortBy.value = 'newest'
  router.replace({ query: {} })
}
</script>

<template>
  <div class="space-y-8 sm:space-y-10">
    <!-- Page Header -->
    <section class="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div class="space-y-2 max-w-2xl">
        <p class="text-xs font-semibold text-purple-700 dark:text-purple-300">Marketplace lengkap</p>
        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
          Akun Game Siap Transaksi
        </h1>
        <p class="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Pilih game dari barisan ikon atau filter dropdown di bawah. Transaksi Aman (Secure) &amp; Terverifikasi Langsung via WhatsApp Admin.
        </p>
      </div>
    </section>

    <!-- Active Filter Pill Banner -->
    <section
      v-if="selectedGameId !== 'all'"
      class="flex flex-wrap items-center gap-3 p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-purple-200/80 dark:border-purple-900/50 shadow-sm dark:shadow-none"
    >
      <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-crimson-600 text-white text-xs sm:text-sm font-semibold">
        <Filter class="w-3.5 h-3.5 shrink-0" />
        <span>Menampilkan akun: {{ selectedGameName || 'Game pilihan' }}</span>
        <button
          type="button"
          @click="updateGameQuery('all')"
          aria-label="Hapus filter game"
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

    <!-- Clean Filter Controls -->
    <CatalogControls
      :games="games"
      :counts-by-game-id="countsByGameId"
      :total-count="allAvailableAccounts.length"
      :filtered-count="filteredAccounts.length"
      :selected-game-id="selectedGameId"
      @update:selected-game-id="updateGameQuery"
      v-model:sort-by="sortBy"
      @reset="resetFilters"
    />

    <!-- Account Grid -->
    <section v-if="filteredAccounts.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <AccountCard
        v-for="item in filteredAccounts"
        :key="item.id"
        :account="item"
      />
    </section>

    <!-- Empty State -->
    <section
      v-else
      class="p-12 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 text-center space-y-5"
    >
      <div class="w-12 h-12 mx-auto rounded-2xl bg-purple-100 dark:bg-purple-950/80 text-purple-800 dark:text-purple-200 grid place-items-center">
        <SearchX class="w-5 h-5" />
      </div>
      <div class="space-y-1.5 max-w-md mx-auto">
        <h2 class="text-lg font-bold text-slate-900 dark:text-slate-50">
          Stok tidak ditemukan
        </h2>
        <p class="text-sm text-slate-600 dark:text-slate-400">
          Belum ada stok tersedia untuk game yang dipilih saat ini. Klik tombol di bawah untuk menampilkan seluruh akun.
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
