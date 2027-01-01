<script setup>
import {
  Filter,
  ArrowUpDown,
  LayoutGrid,
  RotateCcw,
} from 'lucide-vue-next'

const props = defineProps({
  games: {
    type: Array,
    default: () => [],
  },
  countsByGameId: {
    type: Object,
    default: () => ({}),
  },
  totalCount: {
    type: Number,
    default: 0,
  },
  filteredCount: {
    type: Number,
    default: 0,
  },
  selectedGameId: {
    type: String,
    default: 'all',
  },
  sortBy: {
    type: String,
    default: 'newest',
  },
})

const emit = defineEmits([
  'update:selectedGameId',
  'update:sortBy',
  'reset',
])

const selectedGameName = computed(() => {
  if (props.selectedGameId === 'all') return ''
  return props.games.find(g => g.id === props.selectedGameId)?.name || ''
})

const hasActiveFilter = computed(() =>
  props.selectedGameId !== 'all' ||
  props.sortBy !== 'newest'
)
</script>

<template>
  <div class="space-y-5">
    <!-- Barisan Pill Game Horizontal (Atas) -->
    <div class="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
      <!-- All Games Pill -->
      <button
        type="button"
        @click="emit('update:selectedGameId', 'all')"
        class="group shrink-0 flex items-center gap-3 pl-2 pr-4 py-2 rounded-2xl border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-500"
        :class="selectedGameId === 'all'
          ? 'bg-crimson-600 border-crimson-500 text-white shadow-sm shadow-crimson-500/25 dark:shadow-[0_0_18px_rgba(225,29,72,0.3)]'
          : 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-slate-200/80 dark:border-purple-900/40 text-slate-900 dark:text-slate-100 hover:border-crimson-500/50'"
      >
        <span
          class="w-9 h-9 rounded-xl grid place-items-center shrink-0 transition-colors"
          :class="selectedGameId === 'all'
            ? 'bg-white/20 text-white'
            : 'bg-purple-100 dark:bg-purple-950/80 text-purple-800 dark:text-purple-200'"
        >
          <LayoutGrid class="w-4 h-4" />
        </span>
        <div class="text-left leading-tight whitespace-nowrap">
          <div class="text-sm font-semibold">Semua Game</div>
          <div
            class="text-[11px] tabular-nums"
            :class="selectedGameId === 'all' ? 'text-crimson-100' : 'text-slate-500 dark:text-slate-400'"
          >
            {{ totalCount }} akun
          </div>
        </div>
      </button>

      <!-- Dynamic Games from Supabase -->
      <button
        v-for="game in games"
        :key="game.id"
        type="button"
        @click="emit('update:selectedGameId', game.id)"
        class="group shrink-0 flex items-center gap-3 pl-2 pr-4 py-2 rounded-2xl border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-500"
        :class="selectedGameId === game.id
          ? 'bg-crimson-600 border-crimson-500 text-white shadow-sm shadow-crimson-500/25 dark:shadow-[0_0_18px_rgba(225,29,72,0.3)]'
          : 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-slate-200/80 dark:border-purple-900/40 text-slate-900 dark:text-slate-100 hover:border-crimson-500/50'"
      >
        <GameIcon
          :src="game.icon_url"
          :alt="game.name"
          size-class="w-9 h-9"
          rounded-class="rounded-xl"
        />
        <div class="text-left leading-tight whitespace-nowrap">
          <div class="text-sm font-semibold">{{ game.name }}</div>
          <div
            class="text-[11px] tabular-nums"
            :class="selectedGameId === game.id ? 'text-crimson-100' : 'text-slate-500 dark:text-slate-400'"
          >
            {{ countsByGameId[game.id] || 0 }} akun tersedia
          </div>
        </div>
      </button>
    </div>

    <!-- Clean Control Bar (Filter Game & Urutkan Harga) -->
    <div class="p-3 sm:p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none flex flex-col sm:flex-row sm:items-center gap-3">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
        <!-- Dropdown 1: Filter Game Dinamis (game_id) -->
        <div class="relative">
          <Filter class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            :value="selectedGameId"
            @change="emit('update:selectedGameId', $event.target.value)"
            aria-label="Filter game"
            class="w-full pl-10 pr-8 py-2.5 rounded-xl text-sm font-medium bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-purple-900/40 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-crimson-500/70 focus:ring-2 focus:ring-crimson-500/20 transition-colors"
          >
            <option value="all">Semua Game</option>
            <option v-for="game in games" :key="game.id" :value="game.id">
              {{ game.name }}
            </option>
          </select>
        </div>

        <!-- Dropdown 2: Urutkan Harga -->
        <div class="relative">
          <ArrowUpDown class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            :value="sortBy"
            @change="emit('update:sortBy', $event.target.value)"
            aria-label="Urutkan harga"
            class="w-full pl-10 pr-8 py-2.5 rounded-xl text-sm font-medium bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-purple-900/40 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-crimson-500/70 focus:ring-2 focus:ring-crimson-500/20 transition-colors"
          >
            <option value="newest">Terbaru</option>
            <option value="price-asc">Harga: Termurah ke Termahal</option>
            <option value="price-desc">Harga: Termahal ke Termurah</option>
          </select>
        </div>
      </div>

      <button
        v-if="hasActiveFilter"
        type="button"
        @click="emit('reset')"
        class="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-crimson-600 dark:text-crimson-400 bg-crimson-50 dark:bg-crimson-950/40 border border-crimson-200 dark:border-crimson-900/50 hover:bg-crimson-100 dark:hover:bg-crimson-950/70 transition-colors whitespace-nowrap shrink-0"
      >
        <RotateCcw class="w-3.5 h-3.5" />
        <span>Reset</span>
      </button>
    </div>

    <!-- Result Count Strip -->
    <div class="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 tabular-nums px-1">
      <span>
        Menampilkan <strong class="text-slate-900 dark:text-slate-100 font-semibold">{{ filteredCount }}</strong> dari {{ totalCount }} akun
      </span>
      <span v-if="selectedGameName" class="text-purple-700 dark:text-purple-300 font-medium">
        {{ selectedGameName }}
      </span>
    </div>
  </div>
</template>
