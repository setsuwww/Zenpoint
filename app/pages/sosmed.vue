<script setup>
import { ArrowUpRight, Video, Youtube, Facebook, Instagram, AtSign } from 'lucide-vue-next'

useSeoMeta({
  title: 'Sosmed Resmi Owner',
  description:
    'Daftar kanal media sosial resmi owner ZENPOIN (TikTok, Instagram, YouTube, Facebook). Pastikan hanya bertransaksi melalui kontak resmi ZENPOIN.',
  ogTitle: 'Sosmed Resmi Owner — ZENPOIN',
  ogDescription:
    'Daftar kanal media sosial resmi owner ZENPOIN. Pastikan hanya bertransaksi melalui kontak dan akun resmi.',
  ogImage: '/images/og-cover.png',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogType: 'website',
  ogLocale: 'id_ID',
  ogSiteName: 'ZENPOIN',
  twitterCard: 'summary_large_image',
  twitterTitle: 'Sosmed Resmi Owner — ZENPOIN',
  twitterDescription:
    'Daftar kanal media sosial resmi owner ZENPOIN. Pastikan hanya bertransaksi melalui kontak dan akun resmi.',
  twitterImage: '/images/og-cover.png',
})

const supabase = useSupabase()

const { data: socials } = await useAsyncData('public-socials', async () => {
  const { data } = await supabase
    .from('socials')
    .select('*')
    .order('created_at', { ascending: true })
  return data || []
})

const getPlatformIcon = (platform) => {
  const name = platform.toLowerCase()
  if (name.includes('youtube')) return Youtube
  if (name.includes('facebook') || name === 'fb') return Facebook
  if (name.includes('instagram') || name === 'ig') return Instagram
  if (name.includes('tiktok')) return Video
  return AtSign
}
</script>

<template>
  <div class="space-y-10">
    <section class="max-w-2xl space-y-3">
      <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Sosial Media Resmi Owner
      </h1>
      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        Pastikan Anda hanya bertransaksi dan menghubungi akun sosial media resmi Zenpoin di bawah ini untuk menghindari penipuan.
      </p>
    </section>

    <div v-if="socials?.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <a
        v-for="soc in socials"
        :key="soc.id"
        :href="soc.profile_url"
        target="_blank"
        rel="noopener"
        class="group p-6 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 hover:border-crimson-500/60 transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between gap-6 shadow-sm"
      >
        <div class="flex items-center justify-between">
          <div class="w-11 h-11 rounded-2xl bg-purple-100 dark:bg-purple-950/90 text-purple-900 dark:text-purple-200 grid place-items-center group-hover:bg-crimson-600 group-hover:text-white transition-colors">
            <component :is="getPlatformIcon(soc.platform)" class="w-5 h-5" />
          </div>
          <ArrowUpRight class="w-4 h-4 text-slate-400 group-hover:text-crimson-500 transition-colors" />
        </div>

        <div class="space-y-1">
          <span class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {{ soc.platform }}
          </span>
          <!-- Username yang di-display sesuai permintaan -->
          <p class="text-base font-bold tracking-tight text-slate-900 dark:text-white group-hover:text-crimson-600 dark:group-hover:text-crimson-400 transition-colors truncate">
            {{ soc.username }}
          </p>
        </div>
      </a>
    </div>

    <div v-else class="rounded-3xl bg-white/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-12 text-center">
      <p class="text-sm text-slate-600 dark:text-slate-400">
        Daftar sosial media owner belum ditambahkan oleh Admin.
      </p>
    </div>
  </div>
</template>
