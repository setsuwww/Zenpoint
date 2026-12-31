<script setup>
import {
  Download,
  MessageCircle,
  Copy,
  Check,
  ShieldCheck,
  Clock,
  CreditCard,
} from 'lucide-vue-next'

useHead({
  title: 'QRIS & Hubungi Admin — ZEN POIN',
})

const NMID = 'ID1026000849201'
const copiedField = ref('')

const copyText = async (value, field) => {
  try {
    await navigator.clipboard.writeText(value)
    copiedField.value = field
    setTimeout(() => {
      if (copiedField.value === field) copiedField.value = ''
    }, 2000)
  } catch {
    copiedField.value = ''
  }
}

const directWaUrl = computed(() =>
  buildWhatsAppUrl('Halo Admin ZEN POIN, saya ingin konfirmasi pembayaran / menanyakan stok akun.')
)

const steps = [
  {
    number: '01',
    title: 'Pilih akun di katalog',
    detail: 'Catat kode stok atau langsung tekan tombol Beli via WhatsApp pada kartu akun.',
  },
  {
    number: '02',
    title: 'Konfirmasi ketersediaan',
    detail: 'Admin memverifikasi status akun dan mengonfirmasi total nominal pembayaran.',
  },
  {
    number: '03',
    title: 'Bayar melalui QRIS',
    detail: 'Pindai QRIS statis di samping menggunakan aplikasi e-wallet atau m-banking pilihan Anda.',
  },
  {
    number: '04',
    title: 'Serah terima data',
    detail: 'Setelah bukti transfer terkonfirmasi, data login diserahkan penuh beserta panduan pengamanan.',
  },
]
</script>

<template>
  <div class="space-y-12">
    <!-- Page Header -->
    <section class="space-y-2 max-w-2xl">
      <p class="text-xs font-semibold text-crimson-600 dark:text-crimson-400">Pembayaran & dukungan</p>
      <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
        QRIS & Kontak Admin
      </h1>
      <p class="text-sm sm:text-base text-slate-600 dark:text-slate-400">
        Seluruh transaksi ZEN POIN diselesaikan langsung bersama admin resmi dengan bukti pembayaran QRIS terpusat.
      </p>
    </section>

    <!-- Main Two-Column Section -->
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <!-- Left: Clean QRIS Card -->
      <div class="lg:col-span-5 rounded-3xl p-6 sm:p-8 bg-white/85 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none space-y-5">
        <div class="flex items-center justify-between gap-3">
          <div>
            <h2 class="text-lg font-bold text-slate-900 dark:text-slate-50">QRIS ZEN POIN Digital</h2>
            <p class="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">NMID {{ NMID }}</p>
          </div>
          <button
            type="button"
            @click="copyText(NMID, 'nmid')"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-purple-950/70 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-purple-900/50 hover:border-crimson-500/50 transition-colors"
          >
            <Check v-if="copiedField === 'nmid'" class="w-3.5 h-3.5 text-crimson-600 dark:text-crimson-400" />
            <Copy v-else class="w-3.5 h-3.5" />
            <span>{{ copiedField === 'nmid' ? 'Disalin' : 'Salin NMID' }}</span>
          </button>
        </div>

        <div class="rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-700/60 bg-white">
          <img
            src="/images/qris-zenpoint.svg"
            alt="Kode QRIS statis ZEN POIN Digital"
            loading="lazy"
            decoding="async"
            class="w-full h-auto block"
          />
        </div>

        <a
          href="/images/qris-zenpoint.svg"
          download="QRIS-ZEN-POIN.svg"
          class="w-full py-3 px-5 rounded-full text-sm font-semibold text-white bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 shadow-sm shadow-crimson-500/20 dark:shadow-[0_0_20px_rgba(225,29,72,0.35)] inline-flex items-center justify-center gap-2 transition-all duration-200"
        >
          <Download class="w-4 h-4" />
          <span>Unduh Gambar QRIS</span>
        </a>
      </div>

      <!-- Right: Steps & Admin Contact -->
      <div class="lg:col-span-7 space-y-6">
        <!-- Direct WhatsApp Panel -->
        <div class="rounded-3xl p-6 sm:p-8 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none space-y-5">
          <div class="space-y-1.5">
            <h2 class="text-xl font-bold text-slate-900 dark:text-slate-50">Hubungi WhatsApp Admin</h2>
            <p class="text-sm text-slate-600 dark:text-slate-400">
              Kirim tangkapan layar bukti transfer atau tanyakan detail spesifikasi akun sebelum melakukan pembelian.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <a
              :href="directWaUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 shadow-sm shadow-crimson-500/20 dark:shadow-[0_0_20px_rgba(225,29,72,0.35)] transition-all duration-200"
            >
              <MessageCircle class="w-4 h-4" />
              <span>Chat Admin via WhatsApp</span>
            </a>

            <button
              type="button"
              @click="copyText(ADMIN_WA_DISPLAY, 'wa')"
              class="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100/90 dark:bg-purple-950/60 border border-slate-200/80 dark:border-purple-900/50 hover:border-crimson-500/50 transition-colors tabular-nums"
            >
              <Check v-if="copiedField === 'wa'" class="w-4 h-4 text-crimson-600 dark:text-crimson-400" />
              <Copy v-else class="w-4 h-4" />
              <span>{{ copiedField === 'wa' ? 'Nomor disalin' : ADMIN_WA_DISPLAY }}</span>
            </button>
          </div>

          <div class="pt-4 border-t border-slate-200/80 dark:border-purple-900/30 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-600 dark:text-slate-400">
            <div class="flex items-center gap-2">
              <Clock class="w-4 h-4 text-crimson-600 dark:text-crimson-400 shrink-0" />
              <span>Layanan 08.00 - 23.00 WIB</span>
            </div>
            <div class="flex items-center gap-2">
              <CreditCard class="w-4 h-4 text-crimson-600 dark:text-crimson-400 shrink-0" />
              <span>QRIS semua e-wallet & bank</span>
            </div>
            <div class="flex items-center gap-2">
              <ShieldCheck class="w-4 h-4 text-crimson-600 dark:text-crimson-400 shrink-0" />
              <span>Konfirmasi manual aman</span>
            </div>
          </div>
        </div>

        <!-- Payment Steps -->
        <div class="rounded-3xl p-6 sm:p-8 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none space-y-5">
          <h2 class="text-lg font-bold text-slate-900 dark:text-slate-50">Alur Pemesanan</h2>
          <ol class="divide-y divide-slate-200/80 dark:divide-purple-900/30">
            <li
              v-for="step in steps"
              :key="step.number"
              class="py-4 first:pt-0 last:pb-0 flex items-start gap-4"
            >
              <span class="text-xs font-mono font-semibold text-crimson-600 dark:text-crimson-400 tabular-nums pt-0.5 shrink-0">
                {{ step.number }}.
              </span>
              <div class="space-y-0.5">
                <h3 class="text-sm font-semibold text-slate-900 dark:text-slate-100">{{ step.title }}</h3>
                <p class="text-sm text-slate-600 dark:text-slate-400">{{ step.detail }}</p>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </section>
  </div>
</template>
