<script setup>
const supabase = useSupabase()
const user = useAuthUser()

// State Login
const email = ref('')
const password = ref('')
const authError = ref('')
const isLoggingIn = ref(false)

// State Form Tambah Akun
const loadingSubmit = ref(false)
const fileInput = ref(null)
const form = reactive({
  code: '',
  title: '',
  account_id: '',
  game: 'Mobile Legends',
  price: '',
  is_promo: false,
  promo_price: '',
  promo_label: '',
  is_best: false,
  description: ''
})

// Ambil daftar akun untuk dikelola admin (Ubah ke Sold / Hapus)
const { data: accounts, refresh } = await useAsyncData('admin-accounts', async () => {
  const { data } = await supabase.from('accounts').select('*').order('created_at', { ascending: false })
  return data || []
})

// Fungsi Login Server-Side (Aman)
const handleLogin = async () => {
  isLoggingIn.value = true
  authError.value = ''
  const { error } = await supabase.auth.signInWithPassword({
    email: email.value,
    password: password.value
  })
  if (error) authError.value = 'Email atau password salah!'
  isLoggingIn.value = false
}

// Fungsi Logout
const handleLogout = async () => {
  await supabase.auth.signOut()
}

// Fungsi Upload Foto & Simpan Akun Baru
const handleAddAccount = async () => {
  const file = fileInput.value?.files?.[0]
  if (!file) return alert('Pilih foto akun terlebih dahulu!')

  loadingSubmit.value = true
  try {
    // 1. Upload foto ke Supabase Storage bucket 'accounts'
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
    const { error: uploadError } = await supabase.storage.from('accounts').upload(fileName, file)
    if (uploadError) throw uploadError

    // 2. Ambil URL publik foto
    const { data: publicUrlData } = supabase.storage.from('accounts').getPublicUrl(fileName)

    // 3. Simpan data ke tabel 'accounts'
    const { error: insertError } = await supabase.from('accounts').insert({
      code: form.code,
      title: form.title,
      account_id: form.account_id,
      game: form.game,
      cover_image: publicUrlData.publicUrl,
      price: Number(form.price),
      is_promo: form.is_promo,
      promo_price: form.is_promo && form.promo_price ? Number(form.promo_price) : null,
      promo_label: form.is_promo ? form.promo_label : null,
      is_best: form.is_best,
      status: 'available',
      description: form.description
    })
    if (insertError) throw insertError

    alert('Akun berhasil ditambahkan!')
    // Reset Form
    Object.assign(form, {
      code: '', title: '', account_id: '', game: 'Mobile Legends',
      price: '', is_promo: false, promo_price: '', promo_label: '',
      is_best: false, description: ''
    })
    if (fileInput.value) fileInput.value.value = ''
    refresh()
  } catch (err) {
    alert('Gagal menyimpan: ' + err.message)
  } finally {
    loadingSubmit.value = false
  }
}

// Tandai Akun Terjual (Sold Out)
const markAsSold = async (id) => {
  const today = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  await supabase.from('accounts').update({ status: 'sold', sold_date: today }).eq('id', id)
  refresh()
}

// Hapus Akun
const deleteAccount = async (id) => {
  if (!confirm('Yakin hapus akun ini permanen?')) return
  await supabase.from('accounts').delete().eq('id', id)
  refresh()
}
</script>

<template>
  <!-- TAMPILAN 1: FORM LOGIN (Jika belum login) -->
  <div v-if="!user" class="max-w-md mx-auto mt-10 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
    <h1 class="text-xl font-bold text-white mb-1">Login Admin Zenpoint</h1>
    <p class="text-xs text-slate-400 mb-6">Masukkan akun admin untuk menambah atau mengelola stok game.</p>

    <form @submit.prevent="handleLogin" class="space-y-4">
      <div>
        <label class="block text-xs font-medium text-slate-300 mb-1">Email Admin</label>
        <input v-model="email" type="email" required placeholder="admin@zenpoint.com"
          class="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm focus:border-emerald-500 focus:outline-none" />
      </div>
      <div>
        <label class="block text-xs font-medium text-slate-300 mb-1">Password</label>
        <input v-model="password" type="password" required placeholder="••••••••"
          class="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm focus:border-emerald-500 focus:outline-none" />
      </div>

      <p v-if="authError" class="text-xs text-red-400 font-medium">{{ authError }}</p>

      <button type="submit" :disabled="isLoggingIn"
        class="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-sm transition disabled:opacity-50">
        {{ isLoggingIn ? 'Memeriksa...' : 'Masuk Dashboard' }}
      </button>
    </form>
  </div>

  <!-- TAMPILAN 2: DASHBOARD INPUT AKUN (Jika password benar) -->
  <div v-else class="space-y-10">
    <div class="flex items-center justify-between bg-slate-900 p-4 rounded-xl border border-slate-800">
      <div>
        <h1 class="text-lg font-bold text-emerald-400">Panel Admin Aktif</h1>
        <p class="text-xs text-slate-400">Login sebagai: {{ user.email }}</p>
      </div>
      <button @click="handleLogout" class="px-3 py-1.5 bg-red-500/10 text-red-400 border border-red-500/30 rounded-lg text-xs font-semibold hover:bg-red-500/20">
        Logout
      </button>
    </div>

    <!-- Form Input Akun -->
    <form @submit.prevent="handleAddAccount" class="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
      <h2 class="text-base font-bold text-white border-b border-slate-800 pb-3">+ Tambah Stok Akun Baru</h2>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-xs text-slate-400 mb-1">Pilih Game</label>
          <select v-model="form.game" class="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm">
            <option>Mobile Legends</option>
            <option>Free Fire</option>
            <option>PUBG Mobile</option>
            <option>Valorant</option>
            <option>Roblox</option>
            <option>Lainnya</option>
          </select>
        </div>
        <div>
          <label class="block text-xs text-slate-400 mb-1">Kode Stok (Contoh: ML-01)</label>
          <input v-model="form.code" required placeholder="ML-01" class="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm" />
        </div>
        <div>
          <label class="block text-xs text-slate-400 mb-1">Judul Akun</label>
          <input v-model="form.title" required placeholder="Akun ML Sultan 450 Skin" class="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm" />
        </div>
        <div>
          <label class="block text-xs text-slate-400 mb-1">ID & Server Game</label>
          <input v-model="form.account_id" required placeholder="12345678 (2021)" class="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm" />
        </div>
        <div>
          <label class="block text-xs text-slate-400 mb-1">Harga Normal (Angka saja)</label>
          <input v-model="form.price" type="number" required placeholder="250000" class="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm" />
        </div>
        <div>
          <label class="block text-xs text-slate-400 mb-1">Upload Foto Akun (Screenshot)</label>
          <input ref="fileInput" type="file" accept="image/*" required class="w-full text-xs text-slate-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-slate-800 file:text-emerald-400" />
        </div>
      </div>

      <!-- Opsi Highlight & Promo -->
      <div class="flex flex-wrap gap-6 pt-2">
        <label class="flex items-center gap-2 text-sm cursor-pointer">
          <input v-model="form.is_best" type="checkbox" class="rounded accent-emerald-500" />
          <span>Highlight "Akun Terbagus"</span>
        </label>
        <label class="flex items-center gap-2 text-sm cursor-pointer">
          <input v-model="form.is_promo" type="checkbox" class="rounded accent-emerald-500" />
          <span>Aktifkan Harga Promo 🔥</span>
        </label>
      </div>

      <!-- Kolom Tambahan Jika Promo Dicentang -->
      <div v-if="form.is_promo" class="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-slate-950 rounded-xl border border-amber-500/30">
        <div>
          <label class="block text-xs text-amber-400 mb-1">Harga Promo (Angka saja)</label>
          <input v-model="form.promo_price" type="number" required placeholder="199000" class="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm" />
        </div>
        <div>
          <label class="block text-xs text-amber-400 mb-1">Label Promo Tanggal</label>
          <input v-model="form.promo_label" placeholder="Promo Tahun Baru 1.1" class="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm" />
        </div>
      </div>

      <div>
        <label class="block text-xs text-slate-400 mb-1">Spesifikasi / Deskripsi Akun</label>
        <textarea v-model="form.description" rows="3" required placeholder="Full emblem, recall tas-tas, login Moonton sepaket email..." class="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm"></textarea>
      </div>

      <button type="submit" :disabled="loadingSubmit" class="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-sm transition">
        {{ loadingSubmit ? 'Mengupload Foto & Menyimpan...' : 'Simpan & Publish Akun' }}
      </button>
    </form>

    <!-- Daftar Kelola Stok (Tandai Sold Out / Hapus) -->
    <div class="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
      <h2 class="text-base font-bold text-white mb-4">Kelola Daftar Akun ({{ accounts?.length || 0 }})</h2>
      <div class="space-y-3">
        <div
          v-for="item in accounts"
          :key="item.id"
          class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-950 border border-slate-800 rounded-xl"
        >
          <div class="flex items-center gap-3">
            <img :src="item.cover_image" :alt="item.title" class="w-16 h-12 object-cover rounded-lg bg-slate-800" />
            <div>
              <span class="text-xs font-bold text-emerald-400">[{{ item.code }}] {{ item.game }}</span>
              <h3 class="text-sm font-semibold text-white">{{ item.title }}</h3>
              <p class="text-xs text-slate-400">
                Status:
                <span :class="item.status === 'sold' ? 'text-amber-400 font-semibold' : 'text-emerald-400'">
                  {{ item.status === 'sold' ? `Terjual (${item.sold_date})` : 'Tersedia' }}
                </span>
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <button
              v-if="item.status === 'available'"
              @click="markAsSold(item.id)"
              class="px-3 py-1.5 bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded-lg text-xs font-semibold hover:bg-amber-500/20"
            >
              Tandai Terjual
            </button>
            <button
              @click="deleteAccount(item.id)"
              class="px-3 py-1.5 bg-red-500/10 text-red-400 border border-red-500/30 rounded-lg text-xs font-semibold hover:bg-red-500/20"
            >
              Hapus
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
