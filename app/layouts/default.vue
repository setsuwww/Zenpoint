<script setup>
const user = useAuthUser()
</script>

<template>
  <div class="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
    <!-- Navbar -->
    <header class="sticky top-0 z-50 bg-slate-900/90 backdrop-blur border-b border-slate-800">
      <div class="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <!-- Logo -->
        <NuxtLink to="/" class="text-xl font-extrabold tracking-tight text-emerald-400">
          ZEN<span class="text-white">POINT</span>
        </NuxtLink>

        <!-- Menu Navigasi -->
        <nav class="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          <NuxtLink to="/" active-class="text-emerald-400 font-semibold" class="hover:text-white transition">
            Highlight
          </NuxtLink>
          <NuxtLink to="/katalog" active-class="text-emerald-400 font-semibold" class="hover:text-white transition">
            Akun Reguler
          </NuxtLink>
          <NuxtLink to="/promo" active-class="text-emerald-400 font-semibold" class="hover:text-white transition">
            Promo 🔥
          </NuxtLink>
          <NuxtLink to="/sold" active-class="text-emerald-400 font-semibold" class="hover:text-white transition">
            Terjual
          </NuxtLink>
          <NuxtLink to="/kontak" active-class="text-emerald-400 font-semibold" class="hover:text-white transition">
            QRIS & Admin
          </NuxtLink>
        </nav>

        <!-- Tombol Add Account (Admin) -->
        <NuxtLink
          to="/admin"
          class="px-4 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-2"
          :class="user ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400' : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'"
        >
          <span>{{ user ? '+ Kelola Akun' : 'Add Account' }}</span>
        </NuxtLink>
      </div>

      <!-- Menu Mobile (HP) -->
      <nav class="md:hidden flex items-center justify-around border-t border-slate-800 py-2 text-xs text-slate-300 bg-slate-900">
        <NuxtLink to="/" active-class="text-emerald-400 font-bold">Home</NuxtLink>
        <NuxtLink to="/katalog" active-class="text-emerald-400 font-bold">Katalog</NuxtLink>
        <NuxtLink to="/promo" active-class="text-emerald-400 font-bold">Promo</NuxtLink>
        <NuxtLink to="/sold" active-class="text-emerald-400 font-bold">Terjual</NuxtLink>
        <NuxtLink to="/kontak" active-class="text-emerald-400 font-bold">QRIS/WA</NuxtLink>
      </nav>
    </header>

    <!-- Konten Halaman -->
    <main class="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
      &copy; {{ new Date().getFullYear() }} Zenpoint Store. Transaksi aman langsung via WhatsApp Admin.
    </footer>
  </div>
</template>
