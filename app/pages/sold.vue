<script setup>
import { CheckCircle2, ArrowRight } from 'lucide-vue-next'

useSeoMeta({
  title: 'Riwayat Akun Terjual',
  description:
    'Lihat arsip riwayat akun game yang telah terjual di ZENPOIN sebagai bukti transaksi aman, cepat, dan terpercaya via WhatsApp Admin.',
  ogTitle: 'Riwayat Akun Terjual — ZENPOIN',
  ogDescription:
    'Arsip riwayat akun game yang telah terjual di ZENPOIN sebagai bukti transaksi aman dan terpercaya.',
  ogImage: '/images/og-cover.png',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogType: 'website',
  ogLocale: 'id_ID',
  ogSiteName: 'ZENPOIN',
  twitterCard: 'summary_large_image',
  twitterTitle: 'Riwayat Akun Terjual — ZENPOIN',
  twitterDescription:
    'Arsip riwayat akun game yang telah terjual di ZENPOIN sebagai bukti transaksi aman dan terpercaya.',
  twitterImage: '/images/og-cover.png',
})

const supabase = useSupabase()

const { data: soldData, refresh } = await useAsyncData('sold-data', async () => {
  const { data } = await supabase
    .from('accounts')
    .select(ACCOUNTS_WITH_GAME_SELECT)
    .eq('status', 'sold')
    .order('created_at', { ascending: false })
  return data || []
})

onMounted(() => {
  refresh()
})

const soldAccounts = computed(() => soldData.value || [])
</script>

<template>
  <div class="space-y-12">
    <!-- Header -->
    <section class="flex flex-col md:flex-row md:items-end justify-between gap-6">
      <div class="space-y-2 max-w-2xl">
        <div class="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 dark:text-purple-300">
          <CheckCircle2 class="w-4 h-4" />
          <span>Arsip transaksi selesai</span>
        </div>
        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
          Akun yang Sudah Terjual
        </h1>
        <p class="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Dokumentasi transaksi yang telah berhasil diserahterimakan secara aman melalui ZENPOIN.
        </p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 tabular-nums shrink-0">
        Total arsip: <strong class="text-slate-900 dark:text-slate-100 font-bold">{{ soldAccounts.length }}</strong> unit
      </p>
    </section>

    <!-- Sold Grid -->
    <section v-if="soldAccounts.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <AccountCard
        v-for="item in soldAccounts"
        :key="item.id"
        :account="item"
      />
    </section>

    <!-- Empty State -->
    <section
      v-else
      class="p-12 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 text-center space-y-4"
    >
      <p class="text-sm text-slate-600 dark:text-slate-400">
        Belum ada riwayat akun terjual yang tercatat.
      </p>
      <NuxtLink
        to="/marketplace"
        class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 text-white transition-colors"
      >
        <span>Lihat stok tersedia</span>
        <ArrowRight class="w-4 h-4" />
      </NuxtLink>
    </section>
  </div>
</template>
