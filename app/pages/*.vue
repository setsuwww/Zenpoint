<script setup>
import { computed } from 'vue'
import accountsData from '~/data/accounts.json' // Mengarah ke app/data/accounts.json

// Filter Akun Unpromo (Halaman Katalog)
const unpromoAccounts = computed(() =>
  accountsData.filter(item => item.status === 'available' && !item.isPromo)
)

// Filter Akun Promo (Halaman Promo)
const promoAccounts = computed(() =>
  accountsData.filter(item => item.status === 'available' && item.isPromo)
)

// Filter Riwayat Terjual (Halaman Transaction / Sold)
const soldAccounts = computed(() =>
  accountsData.filter(item => item.status === 'sold')
)
</script>
