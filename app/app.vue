<script setup>
const { theme, initTheme } = useTheme()
const route = useRoute()
const config = useRuntimeConfig()

const siteUrl = computed(() => String(config.public.siteUrl || 'https://zenpoin.id').replace(/\/$/, ''))
const canonicalUrl = computed(() => `${siteUrl.value}${route.path === '/' ? '/' : route.path}`)
const defaultDescription =
  'ZENPOIN adalah marketplace jual beli akun game termurah dan terpercaya: Mobile Legends, Free Fire, PUBG, HOK, COC, jasa give skin, dan jasa rekber resmi via WhatsApp Admin.'

onMounted(() => {
  initTheme()
})

useHead({
  htmlAttrs: {
    lang: 'id',
    class: computed(() => (theme.value === 'dark' ? 'dark' : '')),
  },
  link: computed(() => [
    { rel: 'canonical', href: canonicalUrl.value },
  ]),
})

useSeoMeta({
  ogTitle: 'ZENPOIN — Marketplace Jual Beli Akun Game Termurah & Terpercaya',
  ogDescription: defaultDescription,
  ogImage: '/images/og-cover.png',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: 'ZENPOIN — Marketplace Jual Beli Akun Game & Rekber Terpercaya',
  ogType: 'website',
  ogLocale: 'id_ID',
  ogSiteName: 'ZENPOIN',
  ogUrl: canonicalUrl,
  twitterCard: 'summary_large_image',
  twitterTitle: 'ZENPOIN — Marketplace Jual Beli Akun Game Termurah & Terpercaya',
  twitterDescription: defaultDescription,
  twitterImage: '/images/og-cover.png',
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
