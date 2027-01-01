<script setup>
import {
  Sun,
  Moon,
  Plus,
  Menu,
  X,
  ShieldCheck,
  LayoutGrid,
} from 'lucide-vue-next'

const user = useAuthUser()
const { isDark, toggleTheme } = useTheme()
const route = useRoute()
const mobileMenuOpen = ref(false)

const navItems = [
  { label: 'Beranda', to: '/' },
  { label: 'Katalog', to: '/katalog' },
  { label: 'Promo', to: '/promo' },
  { label: 'Terjual', to: '/sold' },
  { label: 'Amanin Akun', to: '/amanin-akun' },
  { label: 'Sosmed', to: '/sosmed' },
]

const isActive = (path) => {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

watch(() => route.path, () => {
  mobileMenuOpen.value = false
})
</script>

<template>
  <div class="min-h-screen zen-surface text-slate-900 dark:text-slate-50 flex flex-col transition-colors duration-200">
    <!-- Sticky Frosted Glass Navbar -->
    <header class="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <!-- Brand Wordmark -->
        <NuxtLink
          to="/"
          class="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-500 rounded-lg"
        >
          <span class="w-8 h-8 rounded-xl bg-crimson-600 text-white grid place-items-center shadow-sm shadow-crimson-500/25">
            <ShieldCheck class="w-4 h-4" />
          </span>
          <span>ZEN <span class="text-crimson-600 dark:text-crimson-400">POIN</span></span>
        </NuxtLink>

        <!-- Centered Pill-Tabs Navigation -->
        <nav
          aria-label="Navigasi utama"
          class="hidden lg:flex items-center gap-0.5 p-1 rounded-full bg-slate-100/90 dark:bg-slate-950/60 border border-slate-200/80 dark:border-purple-900/40"
        >
          <NuxtLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="px-3 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-500"
            :class="isActive(item.to)
              ? 'bg-white dark:bg-purple-950/90 text-slate-900 dark:text-slate-50 shadow-sm dark:shadow-none dark:ring-1 dark:ring-purple-700/50'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
          >
            {{ item.label }}
          </NuxtLink>
        </nav>

        <!-- Right Controls (Smart Search + Theme + CTA) -->
        <div class="flex items-center gap-2 shrink-0">
          <div class="hidden md:block">
            <NavSmartSearch />
          </div>

          <button
            type="button"
            @click="toggleTheme"
            :aria-label="isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'"
            class="w-9 h-9 rounded-full grid place-items-center bg-slate-100/90 dark:bg-slate-950/60 border border-slate-200/80 dark:border-purple-900/40 text-slate-700 dark:text-slate-200 hover:border-crimson-500/50 hover:text-crimson-600 dark:hover:text-crimson-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-500 shrink-0"
          >
            <Sun v-if="isDark" class="w-4 h-4" />
            <Moon v-else class="w-4 h-4" />
          </button>

          <NuxtLink
            to="/admin"
            class="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs xl:text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-200 bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 text-white shadow-sm shadow-crimson-500/20 dark:shadow-[0_0_20px_rgba(225,29,72,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
          >
            <LayoutGrid v-if="user" class="w-4 h-4" />
            <Plus v-else class="w-4 h-4" />
            <span>{{ user ? 'Kelola Stok' : 'Add Account' }}</span>
          </NuxtLink>

          <button
            type="button"
            @click="mobileMenuOpen = !mobileMenuOpen"
            :aria-label="mobileMenuOpen ? 'Tutup menu' : 'Buka menu'"
            class="lg:hidden w-9 h-9 rounded-full grid place-items-center bg-slate-100/90 dark:bg-slate-950/60 border border-slate-200/80 dark:border-purple-900/40 text-slate-700 dark:text-slate-200 shrink-0"
          >
            <X v-if="mobileMenuOpen" class="w-5 h-5" />
            <Menu v-else class="w-5 h-5" />
          </button>
        </div>
      </div>

      <!-- Mobile / Tablet Dropdown Drawer -->
      <div
        v-if="mobileMenuOpen"
        class="lg:hidden border-t border-slate-200/80 dark:border-purple-900/40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl px-4 py-4 space-y-3"
      >
        <div class="md:hidden">
          <NavSmartSearch full-width @navigate="mobileMenuOpen = false" />
        </div>
        <nav class="flex flex-col gap-1">
          <NuxtLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
            :class="isActive(item.to)
              ? 'bg-purple-100/80 dark:bg-purple-950/80 text-slate-900 dark:text-slate-50'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'"
          >
            {{ item.label }}
          </NuxtLink>
        </nav>
        <NuxtLink
          to="/admin"
          class="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 text-white transition-colors sm:hidden"
        >
          <LayoutGrid v-if="user" class="w-4 h-4" />
          <Plus v-else class="w-4 h-4" />
          <span>{{ user ? 'Kelola Stok' : 'Add Account' }}</span>
        </NuxtLink>
      </div>
    </header>

    <!-- Main Page Container -->
    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <slot />
    </main>

    <!-- Minimal Footer -->
    <footer class="border-t border-slate-200/80 dark:border-purple-900/40 bg-white/50 dark:bg-slate-950/60 backdrop-blur-xl">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-600 dark:text-slate-400">
        <div class="flex items-center gap-2 text-center sm:text-left">
          <span class="font-bold tracking-tight text-slate-900 dark:text-slate-100">ZEN POIN</span>
          <span aria-hidden="true">·</span>
          <span>Transaksi Aman &amp; Terverifikasi Langsung via WhatsApp Admin.</span>
        </div>
        <div class="flex flex-wrap items-center justify-center gap-5 text-xs font-medium">
          <NuxtLink to="/katalog" class="hover:text-crimson-600 dark:hover:text-crimson-400 transition-colors">Katalog</NuxtLink>
          <NuxtLink to="/promo" class="hover:text-crimson-600 dark:hover:text-crimson-400 transition-colors">Promo</NuxtLink>
          <NuxtLink to="/sold" class="hover:text-crimson-600 dark:hover:text-crimson-400 transition-colors">Terjual</NuxtLink>
          <NuxtLink to="/amanin-akun" class="hover:text-crimson-600 dark:hover:text-crimson-400 transition-colors">Amanin Akun</NuxtLink>
          <NuxtLink to="/sosmed" class="hover:text-crimson-600 dark:hover:text-crimson-400 transition-colors">Sosmed</NuxtLink>
        </div>
      </div>
    </footer>
  </div>
</template>
