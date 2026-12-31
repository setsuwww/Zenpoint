<script setup>
const supabase = useSupabase()

const { data: accounts } = await useAsyncData('home-accounts', async () => {
  const { data } = await supabase
    .from('accounts')
    .select('*')
    .eq('status', 'available')
    .order('created_at', { ascending: false })
  return data || []
})

// Highlight 1: Promo Tanggal / Sedang Promo
const promoHighlights = computed(() => (accounts.value || []).filter(a => a.is_promo).slice(0, 3))

// Highlight 2: Akun Terbagus (Best Account)
const bestHighlights = computed(() => (accounts.value || []).filter(a => a.is_best).slice(0, 3))

// Highlight 3: Daftar Game Terpopuler
const popularGames = ['Mobile Legends', 'Free Fire', 'PUBG Mobile', 'Valorant', 'Roblox']
</script>

<template>
  <div class="space-y-12">
    <!-- Hero Banner -->
    <section class="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 md:p-10 text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-6">
      <div class="space-y-3 max-w-xl">
        <span class="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-bold">
          Stok Akun Terverifikasi & Aman
        </span>
        <h1 class="text-3xl md:text-4xl font-extrabold text-white leading-tight">
          Temukan Akun Game Impianmu di <span class="text-emerald-400">Zenpoint</span>
        </h1>
        <p class="text-sm text-slate-400">
          Pilih akun, cek spesifikasi, dan langsung transaksi aman via WhatsApp Admin atau scan QRIS.
        </p>
        <div class="pt-2 flex flex-wrap justify-center md:justify-start gap-3">
          <NuxtLink to="/katalog" class="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-sm transition">
            Lihat Semua Akun
          </NuxtLink>
          <NuxtLink to="/kontak" class="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-sm transition">
            Cara Bayar & QRIS
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Highlight 1: Game Terpopuler -->
    <section class="space-y-4">
      <h2 class="text-lg font-bold text-white">🎮 Game Terpopuler</h2>
      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        <NuxtLink
          v-for="game in popularGames"
          :key="game"
          to="/katalog"
          class="p-4 bg-slate-900 border border-slate-800 hover:border-emerald-500/50 rounded-2xl text-center font-bold text-sm text-slate-200 transition"
        >
          {{ game }}
        </NuxtLink>
      </div>
    </section>

    <!-- Highlight 2: Promo Spesial -->
    <section v-if="promoHighlights.length" class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-bold text-white">🔥 Promo Spesial</h2>
        <NuxtLink to="/promo" class="text-xs font-semibold text-emerald-400 hover:underline">Lihat Semua Promo →</NuxtLink>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <AccountCard v-for="item in promoHighlights" :key="item.id" :account="item" />
      </div>
    </section>

    <!-- Highlight 3: Akun Terbagus -->
    <section class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-bold text-white">⭐ Akun Terbagus Pilihan</h2>
        <NuxtLink to="/katalog" class="text-xs font-semibold text-emerald-400 hover:underline">Lihat Katalog →</NuxtLink>
      </div>
      <div v-if="bestHighlights.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <AccountCard v-for="item in bestHighlights" :key="item.id" :account="item" />
      </div>
      <p v-else class="text-sm text-slate-500 bg-slate-900 border border-slate-800 p-6 rounded-2xl text-center">
        Belum ada akun highlight. Silakan klik tombol <strong>Add Account</strong> di pojok kanan atas untuk menambahkan stok pertama.
      </p>
    </section>
  </div>
</template>
