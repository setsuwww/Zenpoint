<script setup>
import { Tag, RotateCcw, SearchX } from 'lucide-vue-next'

useSeoMeta({
  title: 'Etalase Promo Akun Game',
  description:
    'Temukan promo akun game pilihan harga miring di ZENPOIN. Diskon spesial Mobile Legends, Free Fire, PUBG, dan game populer lainnya via WhatsApp Admin.',
  ogTitle: 'Etalase Promo Akun Game — ZENPOIN',
  ogDescription:
    'Promo akun game pilihan harga miring di ZENPOIN dengan transaksi aman langsung via WhatsApp Admin.',
  ogImage: '/images/og-cover.png',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogType: 'website',
  ogLocale: 'id_ID',
  ogSiteName: 'ZENPOIN',
  twitterCard: 'summary_large_image',
  twitterTitle: 'Etalase Promo Akun Game — ZENPOIN',
  twitterDescription:
    'Promo akun game pilihan harga miring di ZENPOIN dengan transaksi aman langsung via WhatsApp Admin.',
  twitterImage: '/images/og-cover.png',
})

const route = useRoute()
const router = useRouter()
const supabase = useSupabase()

const selectedGameId = ref(route.query.gameId ? String(route.query.gameId) : 'all')
const sortBy = ref('newest')

watch(
  () => route.query.gameId,
  (newId) => {
    selectedGameId.value = newId ? String(newId) : 'all'
  },
  { immediate: true }
)

const { data: promoData, refresh } = await useAsyncData('promo-data', async () => {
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

onMounted(() => {
  refresh()
})

const games = computed(() => promoData.value?.games || [])
const promoAccounts = computed(() =>
  (promoData.value?.accounts || []).filter(a => a.is_promo)
)

const countsByGameId = computed(() => {
  const counts = {}
  promoAccounts.value.forEach((item) => {
    const gid = getAccountGameId(item)
    if (gid) counts[gid] = (counts[gid] || 0) + 1
  })
  return counts
})

const maxDiscount = computed(() => {
  return promoAccounts.value.reduce((best, item) => {
    const pct = calcDiscountPercent(item.price, item.promo_price)
    return pct > best ? pct : best
  }, 0)
})

const updateGameQuery = (gameId) => {
  const nextId = !gameId || gameId === 'all' ? 'all' : String(gameId)
  selectedGameId.value = nextId
  const nextQuery = { ...route.query }
  if (nextId === 'all') {
    delete nextQuery.gameId
  } else {
    nextQuery.gameId = nextId
  }
  router.replace({ query: nextQuery })
}

const filteredAccounts = computed(() => {
  const list = promoAccounts.value.filter(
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
          Temukan diskon terbaik dengan filter game dinamis dan pengurutan harga termurah di ZENPOIN.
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

    <!-- Clean Filter Controls -->
    <CatalogControls
      :games="games"
      :counts-by-game-id="countsByGameId"
      :total-count="promoAccounts.length"
      :filtered-count="filteredAccounts.length"
      :selected-game-id="selectedGameId"
      @update:selected-game-id="updateGameQuery"
      v-model:sort-by="sortBy"
      @reset="resetFilters"
    />

    <!-- Promo Grid -->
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
          Promo tidak ditemukan
        </h2>
        <p class="text-sm text-slate-600 dark:text-slate-400">
          Belum ada akun promo untuk game yang dipilih. Coba reset filter atau cek Marketplace reguler.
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
          to="/marketplace"
          class="px-5 py-2.5 rounded-full text-sm font-semibold bg-slate-100 dark:bg-purple-950/70 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-purple-900/50 hover:border-crimson-500/50 transition-colors"
        >
          Lihat Marketplace Reguler
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
