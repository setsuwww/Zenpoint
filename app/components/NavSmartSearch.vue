<script setup>
import {
  Search,
  X,
  ArrowRight,
  LayoutGrid,
  Gamepad2,
} from 'lucide-vue-next'

const props = defineProps({
  placeholder: {
    type: String,
    default: 'Cari game atau akun...',
  },
  fullWidth: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['navigate'])

const supabase = useSupabase()
const route = useRoute()

const containerRef = ref(null)
const inputRef = ref(null)
const isOpen = ref(false)
const query = ref(typeof route.query.q === 'string' ? route.query.q : '')

const { data: searchData, refresh } = await useAsyncData('navbar-smart-search', async () => {
  const [gamesRes, accountsRes] = await Promise.all([
    supabase.from('games').select('*').order('created_at', { ascending: true }),
    supabase.from('accounts').select('*').eq('status', 'available'),
  ])
  return {
    games: gamesRes.data || [],
    accounts: accountsRes.data || [],
  }
})

const games = computed(() => searchData.value?.games || [])
const availableAccounts = computed(() => searchData.value?.accounts || [])

const countsByGame = computed(() => {
  const counts = {}
  availableAccounts.value.forEach((acc) => {
    counts[acc.game] = (counts[acc.game] || 0) + 1
  })
  return counts
})

const filteredGames = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return games.value
  return games.value.filter(
    g =>
      String(g.name || '').toLowerCase().includes(q) ||
      String(g.genre || '').toLowerCase().includes(q)
  )
})

const trimmedQuery = computed(() => query.value.trim())

const openDropdown = () => {
  isOpen.value = true
  refresh()
}

const closeDropdown = () => {
  isOpen.value = false
}

const selectAllGames = async () => {
  query.value = ''
  closeDropdown()
  emit('navigate')
  await navigateTo('/katalog')
}

const selectGame = async (gameName) => {
  query.value = ''
  closeDropdown()
  emit('navigate')
  await navigateTo({
    path: '/katalog',
    query: { game: gameName },
  })
}

const submitKeywordSearch = async () => {
  const keyword = trimmedQuery.value
  if (!keyword) {
    await selectAllGames()
    return
  }
  closeDropdown()
  emit('navigate')
  await navigateTo({
    path: '/katalog',
    query: { q: keyword },
  })
}

const clearInput = () => {
  query.value = ''
  inputRef.value?.focus()
  isOpen.value = true
}

const handleKeydown = (e) => {
  if (e.key === 'Escape') {
    closeDropdown()
    inputRef.value?.blur()
  }
}

const handleOutsidePointer = (e) => {
  if (containerRef.value && !containerRef.value.contains(e.target)) {
    closeDropdown()
  }
}

watch(
  () => route.query.q,
  (newQ) => {
    query.value = typeof newQ === 'string' ? newQ : ''
  }
)

watch(
  () => route.fullPath,
  () => {
    closeDropdown()
  }
)

onMounted(() => {
  document.addEventListener('pointerdown', handleOutsidePointer)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handleOutsidePointer)
})
</script>

<template>
  <div ref="containerRef" class="relative" :class="fullWidth ? 'w-full' : 'w-52 xl:w-64'">
    <!-- Search Input Form -->
    <form @submit.prevent="submitKeywordSearch" class="relative flex items-center">
      <Search
        class="w-4 h-4 text-slate-400 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
      />
      <input
        ref="inputRef"
        v-model="query"
        type="text"
        :placeholder="placeholder"
        aria-label="Cari game atau akun"
        autocomplete="off"
        @focus="openDropdown"
        @keydown="handleKeydown"
        class="w-full pl-9 pr-8 py-2 rounded-full text-sm bg-slate-100/90 dark:bg-slate-950/70 border border-slate-200/80 dark:border-purple-900/40 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-crimson-500/70 focus:ring-2 focus:ring-crimson-500/20 transition-all duration-200"
      />
      <button
        v-if="query"
        type="button"
        @click="clearInput"
        aria-label="Hapus kata kunci"
        class="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full grid place-items-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
      >
        <X class="w-3.5 h-3.5" />
      </button>
    </form>

    <!-- Floating Discovery Dropdown -->
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 translate-y-1.5 scale-[0.98]"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 translate-y-1 scale-[0.98]"
    >
      <div
        v-if="isOpen"
        class="absolute mt-2.5 z-[60] rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/50 shadow-2xl shadow-slate-950/15 dark:shadow-black/50 overflow-hidden"
        :class="fullWidth ? 'left-0 right-0' : 'right-0 w-[26rem] max-w-[calc(100vw-2rem)]'"
      >
        <!-- Top Shortcut: All Games -->
        <div class="p-2 border-b border-slate-200/70 dark:border-purple-900/40">
          <button
            type="button"
            @click="selectAllGames"
            class="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-purple-50 dark:hover:bg-purple-950/60 transition-colors text-left"
          >
            <div class="flex items-center gap-3 min-w-0">
              <span class="w-9 h-9 rounded-xl bg-crimson-600 text-white grid place-items-center shrink-0">
                <LayoutGrid class="w-4 h-4" />
              </span>
              <div class="min-w-0 leading-tight">
                <p class="text-sm font-semibold text-slate-900 dark:text-slate-50 truncate">
                  Semua Game (Tampilkan Seluruh Stok)
                </p>
                <p class="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                  {{ availableAccounts.length }} akun siap transaksi
                </p>
              </div>
            </div>
            <ArrowRight class="w-4 h-4 text-slate-400 shrink-0" />
          </button>
        </div>

        <!-- Dynamic Game Discovery Grid (2 Columns on sm+) -->
        <div class="p-3 space-y-2.5 max-h-72 overflow-y-auto">
          <p class="px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {{ trimmedQuery ? 'Game yang cocok' : 'Pilih game cepat' }}
          </p>

          <div
            v-if="filteredGames.length"
            class="grid grid-cols-1 sm:grid-cols-2 gap-2"
          >
            <button
              v-for="game in filteredGames"
              :key="game.id"
              type="button"
              @click="selectGame(game.name)"
              class="group flex items-center gap-3 p-2 rounded-xl border border-transparent hover:border-crimson-500/40 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-all text-left"
            >
              <GameIcon
                :src="game.icon_url"
                :alt="game.name"
                size-class="w-10 h-10"
                rounded-class="rounded-xl"
              />
              <div class="min-w-0 flex-1 space-y-0.5">
                <p class="text-sm font-semibold text-slate-900 dark:text-slate-50 truncate group-hover:text-crimson-600 dark:group-hover:text-crimson-400 transition-colors">
                  {{ game.name }}
                </p>
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="px-1.5 py-0.5 rounded bg-purple-100 dark:bg-purple-950/90 text-purple-900 dark:text-purple-200 text-[10px] font-medium whitespace-nowrap">
                    {{ game.genre }}
                  </span>
                  <span class="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums truncate">
                    {{ countsByGame[game.name] || 0 }} stok
                  </span>
                </div>
              </div>
            </button>
          </div>

          <div
            v-else
            class="py-6 text-center space-y-1.5"
          >
            <Gamepad2 class="w-5 h-5 mx-auto text-slate-400" />
            <p class="text-xs text-slate-500 dark:text-slate-400">
              Tidak ada nama game yang cocok dengan "{{ trimmedQuery }}"
            </p>
          </div>
        </div>

        <!-- Real-Time Keyword Action Footer -->
        <div
          v-if="trimmedQuery"
          class="p-2 border-t border-slate-200/70 dark:border-purple-900/40 bg-slate-50/80 dark:bg-slate-950/60"
        >
          <button
            type="button"
            @click="submitKeywordSearch"
            class="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 text-white text-sm font-semibold transition-colors"
          >
            <span class="truncate">Cari akun dengan kata kunci "{{ trimmedQuery }}"</span>
            <ArrowRight class="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>
