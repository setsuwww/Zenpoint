// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  app: {
    head: {
      title: "ZENPOIN — Marketplace Jual Beli Akun Game Termurah & Terpercaya",
      titleTemplate: "%s — ZENPOIN",
      htmlAttrs: {
        lang: "id",
        class: "dark",
      },
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        {
          name: "description",
          content:
            "ZENPOIN adalah marketplace jual beli akun game termurah dan terpercaya: Mobile Legends, Free Fire, PUBG, HOK, COC, jasa give skin, dan jasa rekber resmi via WhatsApp Admin.",
        },
        {
          name: "keywords",
          content:
            "ZENPOIN, jual beli akun game, akun Mobile Legends murah, akun Free Fire, akun PUBG Mobile, akun HOK, akun COC, jasa give skin, jasa rekber terpercaya, rekber game Indonesia",
        },
        { name: "robots", content: "index, follow" },
        { name: "author", content: "ZENPOIN" },
        {
          name: "theme-color",
          media: "(prefers-color-scheme: light)",
          content: "#e11d48",
        },
        {
          name: "theme-color",
          media: "(prefers-color-scheme: dark)",
          content: "#09090b",
        },
        { name: "apple-mobile-web-app-title", content: "ZENPOIN" },
      ],
      link: [
        { rel: "icon", type: "image/x-icon", href: "/favicon.ico" },
        { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
        {
          rel: "icon",
          type: "image/png",
          sizes: "96x96",
          href: "/favicon-96x96.png",
        },
        {
          rel: "icon",
          type: "image/png",
          sizes: "192x192",
          href: "/icon-192.png",
        },
        {
          rel: "icon",
          type: "image/png",
          sizes: "216x216",
          href: "/icon-216.png",
        },
        {
          rel: "icon",
          type: "image/png",
          sizes: "512x512",
          href: "/icon-512.png",
        },
        {
          rel: "apple-touch-icon",
          sizes: "180x180",
          href: "/apple-touch-icon.png",
        },
        { rel: "manifest", href: "/site.webmanifest" },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossorigin: "",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap",
        },
      ],
    },
  },
  runtimeConfig: {
    public: {
      supabaseUrl: process.env.SUPABASE_URL,
      supabaseKey: process.env.SUPABASE_KEY,
      siteUrl:
        process.env.SITE_URL || process.env.APP_URL || "https://zenpoin.id",
    },
  },
  devtools: { enabled: false },
  nitro: {
    preset: "node-server",
  },
  devServer: {
    port: 3000,
    host: "0.0.0.0",
  },
  css: ["~/assets/css/main.css"],
  vite: {
    server: {
      allowedHosts: true,
    },
    plugins: [tailwindcss()],
  },
});
