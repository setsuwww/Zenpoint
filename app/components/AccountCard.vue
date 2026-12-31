<script setup>
const props = defineProps({
  account: {
    type: Object,
    required: true
  }
})

// Ganti dengan nomor WA Admin Anda (awalan 62)
const ADMIN_WA = '6281234567890'

const formatRupiah = (angka) => {
  if (!angka) return 'Rp 0'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(angka)
}

const waLink = computed(() => {
  const finalPrice = props.account.is_promo && props.account.promo_price
    ? formatRupiah(props.account.promo_price)
    : formatRupiah(props.account.price)

  const message = `Halo Admin Zenpoint! Saya mau beli akun ini:\n\n` +
    `🎮 *Game:* ${props.account.game}\n` +
    `📌 *Judul:* ${props.account.title}\n` +
    `🆔 *Kode/ID:* ${props.account.code} (${props.account.account_id})\n` +
    `💰 *Harga:* ${finalPrice}\n\n` +
    `Apakah akunnya masih ready?`

  return `https://wa.me{ADMIN_WA}?text=${encodeURIComponent(message)}`
})
</script>

<template>
  <div class="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col hover:border-slate-700 transition">
    <div class="relative aspect-video bg-slate-950">
      <img :src="account.cover_image" :alt="account.title" class="w-full h-full object-cover" loading="lazy" />
      <span class="absolute top-2.5 left-2.5 px-2.5 py-1 bg-slate-950/85 backdrop-blur text-white text-xs font-bold rounded-lg">
        {{ account.game }}
      </span>
      <span v-if="account.status === 'sold'" class="absolute inset-0 bg-black/70 grid place-items-center text-white font-extrabold text-lg tracking-wider">
        TERJUAL
      </span>
      <span v-else-if="account.is_promo" class="absolute top-2.5 right-2.5 px-2.5 py-1 bg-red-500 text-white text-xs font-bold rounded-lg">
        {{ account.promo_label || 'PROMO' }}
      </span>
    </div>

    <div class="p-4 flex flex-col flex-1">
      <span class="text-xs text-slate-400">Kode: {{ account.code }} • ID: {{ account.account_id }}</span>
      <h3 class="text-base font-bold text-white mt-1 mb-1.5">{{ account.title }}</h3>
      <p class="text-xs text-slate-400 line-clamp-2 mb-4 flex-1">{{ account.description }}</p>

      <div class="mb-3">
        <template v-if="account.is_promo && account.promo_price">
          <div class="text-xs text-slate-500 line-through">{{ formatRupiah(account.price) }}</div>
          <div class="text-lg font-extrabold text-emerald-400">{{ formatRupiah(account.promo_price) }}</div>
        </template>
        <template v-else>
          <div class="text-lg font-extrabold text-emerald-400">{{ formatRupiah(account.price) }}</div>
        </template>
      </div>

      <div v-if="account.status === 'sold'" class="w-full py-2.5 bg-slate-800 text-slate-400 text-center text-xs font-semibold rounded-xl">
        Terjual pada {{ account.sold_date || 'baru saja' }}
      </div>
      <a
        v-else
        :href="waLink"
        target="_blank"
        rel="noopener"
        class="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-center text-sm font-bold rounded-xl transition"
      >
        Beli via WhatsApp
      </a>
    </div>
  </div>
</template>
