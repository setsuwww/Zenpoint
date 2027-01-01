<script setup>
import { ShieldAlert, PlayCircle, ExternalLink } from 'lucide-vue-next'

useSeoMeta({
  title: 'Cara Amanin Akun Game',
  description:
    'Panduan dan video tutorial cara mengamankan akun game setelah pembelian di ZENPOIN: ganti email utama, bind akun, dan tips keamanan anti-hackback.',
  ogTitle: 'Cara Amanin Akun Game — ZENPOIN',
  ogDescription:
    'Panduan dan video tutorial cara mengamankan akun game setelah pembelian di ZENPOIN agar terhindar dari hackback.',
  ogImage: '/images/og-cover.png',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogType: 'website',
  ogLocale: 'id_ID',
  ogSiteName: 'ZENPOIN',
  twitterCard: 'summary_large_image',
  twitterTitle: 'Cara Amanin Akun Game — ZENPOIN',
  twitterDescription:
    'Panduan dan video tutorial cara mengamankan akun game setelah pembelian di ZENPOIN agar terhindar dari hackback.',
  twitterImage: '/images/og-cover.png',
})

const supabase = useSupabase()

const { data: tutorials } = await useAsyncData('public-tutorials', async () => {
  const { data } = await supabase
    .from('tutorials')
    .select('*')
    .order('created_at', { ascending: false })
  return data || []
})

// Ubah otomatis link YouTube biasa menjadi URL Embed
const getEmbedUrl = (url) => {
  if (!url) return null
  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/)
  if (ytMatch && ytMatch[1]) {
    return `https://youtube.com{ytMatch[1]}`
  }
  return null
}
</script>

<template>
  <div class="space-y-10">
    <!-- Header -->
    <section class="max-w-2xl space-y-3">
      <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-100/80 dark:bg-purple-950/80 border border-purple-200 dark:border-purple-800/60 text-purple-900 dark:text-purple-200 text-xs font-semibold">
        <ShieldAlert class="w-4 h-4 text-crimson-600 dark:text-crimson-400" />
        <span>Panduan Keamanan Transaksi</span>
      </div>
      <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Cara Mengamankan Akun
      </h1>
      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        Ikuti panduan video resmi dari Admin Zenpoin setelah serah terima akun untuk mengganti email, kata sandi, dan mengaktifkan verifikasi dua langkah.
      </p>
    </section>

    <!-- Grid Video Tutorial -->
    <div v-if="tutorials?.length" class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <article
        v-for="item in tutorials"
        :key="item.id"
        class="rounded-3xl overflow-hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm flex flex-col"
      >
        <!-- Player / Video Frame -->
        <div class="aspect-video bg-slate-950 relative">
          <iframe
            v-if="getEmbedUrl(item.video_url)"
            :src="getEmbedUrl(item.video_url)"
            :title="item.title"
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
            class="w-full h-full border-0"
          />
          <video
            v-else-if="item.video_url.endsWith('.mp4')"
            :src="item.video_url"
            controls
            preload="metadata"
            class="w-full h-full object-cover"
          />
          <div v-else class="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3">
            <PlayCircle class="w-10 h-10 text-crimson-500" />
            <a
              :href="item.video_url"
              target="_blank"
              rel="noopener"
              class="px-4 py-2 rounded-full bg-crimson-600 hover:bg-crimson-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
            >
              <span>Tonton Video Tutorial</span>
              <ExternalLink class="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <!-- Detail -->
        <div class="p-6 space-y-2 flex-1">
          <span class="inline-block px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200 text-[11px] font-semibold">
            {{ item.game_category }}
          </span>
          <h2 class="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            {{ item.title }}
          </h2>
          <p v-if="item.description" class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {{ item.description }}
          </p>
        </div>
      </article>
    </div>

    <div v-else class="rounded-3xl bg-white/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-12 text-center">
      <p class="text-sm text-slate-600 dark:text-slate-400">
        Belum ada video tutorial yang ditambahkan oleh Admin.
      </p>
    </div>
  </div>
</template>
