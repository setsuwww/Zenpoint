<script setup>
import {
  Lock,
  LogOut,
  UploadCloud,
  Plus,
  CheckCircle2,
  Trash2,
  AlertCircle,
  Tag,
  Gamepad2,
  Layers,
  Image as ImageIcon,
  X,
} from 'lucide-vue-next'

useHead({
  title: 'Admin Dashboard — ZEN POIN',
})

const supabase = useSupabase()
const user = useAuthUser()

// Navigation Tabs
const activeTab = ref('games')

// Auth state
const email = ref('')
const password = ref('')
const authError = ref('')
const isLoggingIn = ref(false)

// Feedback state
const feedback = ref({ type: '', message: '' })
const pendingDeleteAccountId = ref(null)
const pendingDeleteGameId = ref(null)

const showFeedback = (type, message) => {
  feedback.value = { type, message }
  setTimeout(() => {
    if (feedback.value.message === message) {
      feedback.value = { type: '', message: '' }
    }
  }, 4500)
}

// Fetch games & accounts dynamically
const { data: adminData, refresh } = await useAsyncData('admin-dashboard-data', async () => {
  const [gamesRes, accountsRes] = await Promise.all([
    supabase.from('games').select('*').order('created_at', { ascending: false }),
    supabase.from('accounts').select('*').order('created_at', { ascending: false }),
  ])
  return {
    games: gamesRes.data || [],
    accounts: accountsRes.data || [],
  }
})

const games = computed(() => adminData.value?.games || [])
const accounts = computed(() => adminData.value?.accounts || [])

const getAccountCountForGame = (gameName) =>
  accounts.value.filter(a => a.game === gameName).length

// Auth handlers
const handleLogin = async () => {
  isLoggingIn.value = true
  authError.value = ''
  const { error } = await supabase.auth.signInWithPassword({
    email: email.value,
    password: password.value,
  })
  if (error) {
    authError.value = error.message || 'Email atau kata sandi tidak valid.'
  }
  isLoggingIn.value = false
}

const handleLogout = async () => {
  await supabase.auth.signOut()
  showFeedback('success', 'Anda telah keluar dari panel admin.')
}

// === TAB 1: KELOLA GAME BARU ===
const loadingGame = ref(false)
const gameIconInput = ref(null)
const gameIconFile = ref(null)
const gameIconPreview = ref('')

const gameForm = reactive({
  name: '',
  genre: GENRE_OPTIONS[0],
})

const handleGameIconChange = (event) => {
  const file = event.target?.files?.[0]
  if (!file) return
  if (gameIconPreview.value) URL.revokeObjectURL(gameIconPreview.value)
  gameIconFile.value = file
  gameIconPreview.value = URL.createObjectURL(file)
}

const clearGameIcon = () => {
  if (gameIconPreview.value) URL.revokeObjectURL(gameIconPreview.value)
  gameIconPreview.value = ''
  gameIconFile.value = null
  if (gameIconInput.value) gameIconInput.value.value = ''
}

const handleAddGame = async () => {
  const trimmedName = gameForm.name.trim()
  if (!trimmedName) {
    showFeedback('error', 'Masukkan nama game terlebih dahulu.')
    return
  }
  if (!gameIconFile.value) {
    showFeedback('error', 'Unggah ikon/logo game terlebih dahulu.')
    return
  }

  loadingGame.value = true
  try {
    const file = gameIconFile.value
    const fileExt = file.name.split('.').pop() || 'png'
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`

    const { error: uploadError } = await supabase.storage
      .from('games')
      .upload(fileName, file)
    if (uploadError) throw uploadError

    const { data: publicUrlData } = supabase.storage
      .from('games')
      .getPublicUrl(fileName)

    const { error: insertError } = await supabase.from('games').insert({
      name: trimmedName,
      genre: gameForm.genre,
      icon_url: publicUrlData.publicUrl,
    })
    if (insertError) throw insertError

    showFeedback('success', `Game "${trimmedName}" berhasil ditambahkan dan langsung tersedia di dropdown stok & filter.`)
    gameForm.name = ''
    gameForm.genre = GENRE_OPTIONS[0]
    clearGameIcon()
    await refresh()
    if (!accountForm.game) {
      accountForm.game = trimmedName
    }
  } catch (err) {
    showFeedback('error', `Gagal menambahkan game: ${err?.message || 'terjadi kesalahan.'}`)
  } finally {
    loadingGame.value = false
  }
}

const confirmDeleteGame = async (id) => {
  const { error } = await supabase.from('games').delete().eq('id', id)
  pendingDeleteGameId.value = null
  if (error) {
    showFeedback('error', 'Gagal menghapus game.')
    return
  }
  showFeedback('success', 'Game berhasil dihapus dari daftar.')
  await refresh()
}

// === TAB 2: KELOLA STOK AKUN ===
const loadingAccount = ref(false)
const accountFileInput = ref(null)
const accountFile = ref(null)
const accountPreviewUrl = ref('')

const accountForm = reactive({
  code: '',
  title: '',
  account_id: '',
  game: '',
  price: '',
  is_promo: false,
  promo_price: '',
  promo_label: '',
  is_best: false,
  description: '',
})

watch(games, (list) => {
  if (list.length && (!accountForm.game || !list.some(g => g.name === accountForm.game))) {
    accountForm.game = list[0].name
  }
}, { immediate: true })

const handleAccountFileChange = (event) => {
  const file = event.target?.files?.[0]
  if (!file) return
  if (accountPreviewUrl.value) URL.revokeObjectURL(accountPreviewUrl.value)
  accountFile.value = file
  accountPreviewUrl.value = URL.createObjectURL(file)
}

const clearAccountFile = () => {
  if (accountPreviewUrl.value) URL.revokeObjectURL(accountPreviewUrl.value)
  accountPreviewUrl.value = ''
  accountFile.value = null
  if (accountFileInput.value) accountFileInput.value.value = ''
}

const handleAddAccount = async () => {
  if (!accountForm.game) {
    showFeedback('error', 'Tambahkan minimal satu game terlebih dahulu pada tab Kelola Game Baru.')
    return
  }
  if (!accountFile.value) {
    showFeedback('error', 'Pilih foto sampul akun terlebih dahulu.')
    return
  }

  loadingAccount.value = true
  try {
    const file = accountFile.value
    const fileExt = file.name.split('.').pop() || 'jpg'
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`

    const { error: uploadError } = await supabase.storage
      .from('accounts')
      .upload(fileName, file)
    if (uploadError) throw uploadError

    const { data: publicUrlData } = supabase.storage
      .from('accounts')
      .getPublicUrl(fileName)

    const { error: insertError } = await supabase.from('accounts').insert({
      code: accountForm.code,
      title: accountForm.title,
      account_id: accountForm.account_id,
      game: accountForm.game,
      cover_image: publicUrlData.publicUrl,
      price: Number(accountForm.price),
      is_promo: accountForm.is_promo,
      promo_price: accountForm.is_promo && accountForm.promo_price ? Number(accountForm.promo_price) : null,
      promo_label: accountForm.is_promo ? accountForm.promo_label : null,
      is_best: accountForm.is_best,
      status: 'available',
      description: accountForm.description,
    })
    if (insertError) throw insertError

    showFeedback('success', 'Akun baru berhasil disimpan dan dipublikasikan.')
    Object.assign(accountForm, {
      code: '',
      title: '',
      account_id: '',
      game: games.value[0]?.name || '',
      price: '',
      is_promo: false,
      promo_price: '',
      promo_label: '',
      is_best: false,
      description: '',
    })
    clearAccountFile()
    await refresh()
  } catch (err) {
    showFeedback('error', `Gagal menyimpan akun: ${err?.message || 'terjadi kesalahan.'}`)
  } finally {
    loadingAccount.value = false
  }
}

const markAsSold = async (id) => {
  const today = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  const { error } = await supabase
    .from('accounts')
    .update({ status: 'sold', sold_date: today })
    .eq('id', id)
  if (error) {
    showFeedback('error', 'Gagal memperbarui status akun.')
    return
  }
  showFeedback('success', 'Status akun diperbarui menjadi terjual.')
  await refresh()
}

const confirmDeleteAccount = async (id) => {
  const { error } = await supabase.from('accounts').delete().eq('id', id)
  pendingDeleteAccountId.value = null
  if (error) {
    showFeedback('error', 'Gagal menghapus akun.')
    return
  }
  showFeedback('success', 'Akun berhasil dihapus dari daftar.')
  await refresh()
}

onBeforeUnmount(() => {
  if (gameIconPreview.value) URL.revokeObjectURL(gameIconPreview.value)
  if (accountPreviewUrl.value) URL.revokeObjectURL(accountPreviewUrl.value)
})

const inputClasses =
  'w-full px-4 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-950/70 border border-slate-200/90 dark:border-purple-900/40 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-crimson-500/70 focus:ring-2 focus:ring-crimson-500/20 transition-colors'
</script>

<template>
  <div class="space-y-8">
    <!-- Inline Feedback Banner -->
    <div
      v-if="feedback.message"
      role="status"
      class="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium border backdrop-blur-xl"
      :class="feedback.type === 'error'
        ? 'bg-crimson-50/90 dark:bg-crimson-950/50 border-crimson-200 dark:border-crimson-800/60 text-crimson-700 dark:text-crimson-300'
        : 'bg-purple-50/90 dark:bg-purple-950/50 border-purple-200 dark:border-purple-800/60 text-purple-900 dark:text-purple-200'"
    >
      <AlertCircle v-if="feedback.type === 'error'" class="w-4 h-4 shrink-0" />
      <CheckCircle2 v-else class="w-4 h-4 shrink-0" />
      <span class="flex-1">{{ feedback.message }}</span>
      <button
        type="button"
        @click="feedback = { type: '', message: '' }"
        aria-label="Tutup pemberitahuan"
        class="opacity-70 hover:opacity-100"
      >
        <X class="w-4 h-4" />
      </button>
    </div>

    <!-- View 1: Login Form -->
    <section v-if="!user" class="max-w-md mx-auto pt-4 sm:pt-10">
      <div class="rounded-3xl p-8 bg-white/85 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none space-y-6">
        <div class="space-y-2 text-center">
          <div class="w-12 h-12 mx-auto rounded-2xl bg-purple-100 dark:bg-purple-950/80 text-purple-800 dark:text-purple-200 grid place-items-center">
            <Lock class="w-5 h-5" />
          </div>
          <h1 class="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
            Login Admin ZEN POIN
          </h1>
          <p class="text-sm text-slate-600 dark:text-slate-400">
            Masuk menggunakan akun Supabase Auth untuk mengelola daftar game dan stok katalog.
          </p>
        </div>

        <form @submit.prevent="handleLogin" class="space-y-4">
          <div class="space-y-1.5">
            <label for="admin-email" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Email Admin
            </label>
            <input
              id="admin-email"
              v-model="email"
              type="email"
              required
              autocomplete="email"
              placeholder="admin@zenpoin.com"
              :class="inputClasses"
            />
          </div>

          <div class="space-y-1.5">
            <label for="admin-password" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Kata Sandi
            </label>
            <input
              id="admin-password"
              v-model="password"
              type="password"
              required
              autocomplete="current-password"
              placeholder="Masukkan kata sandi"
              :class="inputClasses"
            />
          </div>

          <p
            v-if="authError"
            class="flex items-start gap-2 text-xs font-medium text-crimson-600 dark:text-crimson-400"
          >
            <AlertCircle class="w-4 h-4 shrink-0 mt-0.5" />
            <span>{{ authError }}</span>
          </p>

          <button
            type="submit"
            :disabled="isLoggingIn"
            class="w-full py-3 px-5 rounded-full text-sm font-semibold text-white bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 shadow-sm shadow-crimson-500/20 dark:shadow-[0_0_20px_rgba(225,29,72,0.35)] transition-all duration-200 disabled:opacity-50"
          >
            {{ isLoggingIn ? 'Memverifikasi...' : 'Masuk Dashboard' }}
          </button>
        </form>
      </div>
    </section>

    <!-- View 2: Tabbed Admin Dashboard -->
    <div v-else class="space-y-8">
      <!-- Top Header -->
      <section class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none">
        <div class="space-y-1">
          <h1 class="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
            Dashboard Admin ZEN POIN
          </h1>
          <p class="text-sm text-slate-600 dark:text-slate-400">
            Masuk sebagai {{ user.email }}
            <span aria-hidden="true"> · </span>
            <span class="tabular-nums">{{ games.length }} game · {{ accounts.length }} akun</span>
          </p>
        </div>

        <button
          type="button"
          @click="handleLogout"
          class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-crimson-600 dark:text-crimson-400 bg-crimson-50 dark:bg-crimson-950/40 border border-crimson-200 dark:border-crimson-800/50 hover:bg-crimson-100 dark:hover:bg-crimson-950/70 transition-colors"
        >
          <LogOut class="w-4 h-4" />
          <span>Keluar</span>
        </button>
      </section>

      <!-- Apple-style Segmented Tab Switcher -->
      <div class="inline-flex items-center gap-1 p-1.5 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40">
        <button
          type="button"
          @click="activeTab = 'games'"
          class="inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-200"
          :class="activeTab === 'games'
            ? 'bg-crimson-600 text-white shadow-sm shadow-crimson-500/25'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
        >
          <Gamepad2 class="w-4 h-4" />
          <span>Kelola Game Baru</span>
        </button>
        <button
          type="button"
          @click="activeTab = 'accounts'"
          class="inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-200"
          :class="activeTab === 'accounts'
            ? 'bg-crimson-600 text-white shadow-sm shadow-crimson-500/25'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
        >
          <Layers class="w-4 h-4" />
          <span>Kelola Stok Akun</span>
        </button>
      </div>

      <!-- TAB 1: KELOLA GAME BARU -->
      <div v-if="activeTab === 'games'" class="space-y-8">
        <form
          @submit.prevent="handleAddGame"
          class="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none space-y-6"
        >
          <div class="flex items-center gap-2.5 pb-4 border-b border-slate-200/80 dark:border-purple-900/30">
            <Plus class="w-5 h-5 text-crimson-600 dark:text-crimson-400" />
            <h2 class="text-lg font-bold text-slate-900 dark:text-slate-50">Tambah Game Dinamis</h2>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div class="space-y-1.5">
              <label for="game-name" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Nama Game
              </label>
              <input
                id="game-name"
                v-model="gameForm.name"
                required
                placeholder="Contoh: Genshin Impact"
                :class="inputClasses"
              />
            </div>

            <div class="space-y-1.5">
              <label for="game-genre" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Genre / Kategori
              </label>
              <select id="game-genre" v-model="gameForm.genre" :class="inputClasses">
                <option v-for="genre in GENRE_OPTIONS" :key="genre" :value="genre">
                  {{ genre }}
                </option>
              </select>
            </div>

            <div class="space-y-1.5">
              <label for="game-icon" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Upload Ikon / Logo Game (1:1)
              </label>
              <div class="flex items-center gap-2.5">
                <label
                  for="game-icon"
                  class="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-slate-50 dark:bg-slate-950/70 border border-dashed border-slate-300 dark:border-purple-800/70 text-slate-700 dark:text-slate-300 hover:border-crimson-500/70 cursor-pointer transition-colors"
                >
                  <UploadCloud class="w-4 h-4 text-crimson-600 dark:text-crimson-400 shrink-0" />
                  <span class="truncate">{{ gameIconFile ? gameIconFile.name : 'Pilih ikon gambar' }}</span>
                </label>
                <input
                  id="game-icon"
                  ref="gameIconInput"
                  type="file"
                  accept="image/*"
                  class="sr-only"
                  @change="handleGameIconChange"
                />
                <button
                  v-if="gameIconFile"
                  type="button"
                  @click="clearGameIcon"
                  aria-label="Hapus ikon pilihan"
                  class="w-10 h-10 rounded-xl grid place-items-center bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-crimson-600"
                >
                  <X class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div v-if="gameIconPreview" class="flex items-center gap-4">
            <div class="w-16 h-16 aspect-square rounded-2xl overflow-hidden border border-slate-200/80 dark:border-purple-900/40 bg-slate-950 shrink-0">
              <img :src="gameIconPreview" alt="Pratinjau ikon game" class="w-full h-full object-cover" />
            </div>
            <div class="text-xs text-slate-600 dark:text-slate-400 space-y-0.5">
              <p class="font-semibold text-slate-900 dark:text-slate-100">Pratinjau Ikon 1:1</p>
              <p>Akan diunggah ke bucket Storage <span class="font-mono">games</span>.</p>
            </div>
          </div>

          <button
            type="submit"
            :disabled="loadingGame"
            class="w-full sm:w-auto px-8 py-3 rounded-full text-sm font-semibold text-white bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 shadow-sm shadow-crimson-500/20 dark:shadow-[0_0_20px_rgba(225,29,72,0.35)] transition-all duration-200 disabled:opacity-50"
          >
            {{ loadingGame ? 'Mengunggah & Menyimpan...' : 'Simpan Game Baru' }}
          </button>
        </form>

        <!-- Existing Games List -->
        <section class="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none space-y-5">
          <div class="flex items-center justify-between gap-4">
            <h2 class="text-lg font-bold text-slate-900 dark:text-slate-50">Daftar Game Aktif</h2>
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              {{ games.length }} game terdaftar
            </span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div
              v-for="game in games"
              :key="game.id"
              class="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-purple-900/40 flex items-center justify-between gap-3"
            >
              <div class="flex items-center gap-3 min-w-0">
                <GameIcon
                  :src="game.icon_url"
                  :alt="game.name"
                  size-class="w-12 h-12"
                  rounded-class="rounded-2xl"
                />
                <div class="min-w-0 space-y-0.5">
                  <h3 class="text-sm font-bold text-slate-900 dark:text-slate-50 truncate">
                    {{ game.name }}
                  </h3>
                  <p class="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                    {{ game.genre }}
                    <span aria-hidden="true"> · </span>
                    {{ getAccountCountForGame(game.name) }} akun
                  </p>
                </div>
              </div>

              <div class="shrink-0">
                <div v-if="pendingDeleteGameId === game.id" class="flex items-center gap-1.5">
                  <button
                    type="button"
                    @click="confirmDeleteGame(game.id)"
                    class="px-2.5 py-1.5 rounded-full text-xs font-semibold bg-crimson-600 text-white hover:bg-crimson-700"
                  >
                    Hapus
                  </button>
                  <button
                    type="button"
                    @click="pendingDeleteGameId = null"
                    class="px-2.5 py-1.5 rounded-full text-xs font-medium bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                  >
                    Batal
                  </button>
                </div>
                <button
                  v-else
                  type="button"
                  @click="pendingDeleteGameId = game.id"
                  :aria-label="`Hapus game ${game.name}`"
                  class="w-9 h-9 rounded-full grid place-items-center text-slate-500 hover:text-crimson-600 hover:bg-crimson-50 dark:hover:bg-crimson-950/50 transition-colors"
                >
                  <Trash2 class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- TAB 2: KELOLA STOK AKUN -->
      <div v-else class="space-y-8">
        <form
          @submit.prevent="handleAddAccount"
          class="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none space-y-6"
        >
          <div class="flex items-center gap-2.5 pb-4 border-b border-slate-200/80 dark:border-purple-900/30">
            <Plus class="w-5 h-5 text-crimson-600 dark:text-crimson-400" />
            <h2 class="text-lg font-bold text-slate-900 dark:text-slate-50">Tambah Stok Akun Baru</h2>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <!-- Dynamic Game Dropdown pulling directly from `games` table -->
            <div class="space-y-1.5">
              <label for="acc-game" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Pilih Game (otomatis dari tabel games)
              </label>
              <select id="acc-game" v-model="accountForm.game" required :class="inputClasses">
                <option v-if="!games.length" value="" disabled>Belum ada game terdaftar</option>
                <option v-for="game in games" :key="game.id" :value="game.name">
                  {{ game.name }} ({{ game.genre }})
                </option>
              </select>
            </div>

            <div class="space-y-1.5">
              <label for="acc-code" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">Kode Stok</label>
              <input id="acc-code" v-model="accountForm.code" required placeholder="Contoh: ML-021" :class="inputClasses" />
            </div>

            <div class="space-y-1.5">
              <label for="acc-title" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">Judul Akun</label>
              <input id="acc-title" v-model="accountForm.title" required placeholder="Contoh: Akun ML Collector 450 Skin" :class="inputClasses" />
            </div>

            <div class="space-y-1.5">
              <label for="acc-id" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">ID dan Server Game</label>
              <input id="acc-id" v-model="accountForm.account_id" required placeholder="Contoh: 12345678 (2021)" :class="inputClasses" />
            </div>

            <div class="space-y-1.5">
              <label for="acc-price" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">Harga Normal (IDR)</label>
              <input id="acc-price" v-model="accountForm.price" type="number" min="0" required placeholder="500000" :class="inputClasses" />
            </div>

            <div class="space-y-1.5">
              <label for="acc-photo" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">Foto Sampul (16:9)</label>
              <div class="flex items-center gap-2.5">
                <label
                  for="acc-photo"
                  class="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-slate-50 dark:bg-slate-950/70 border border-dashed border-slate-300 dark:border-purple-800/70 text-slate-700 dark:text-slate-300 hover:border-crimson-500/70 cursor-pointer transition-colors"
                >
                  <UploadCloud class="w-4 h-4 text-crimson-600 dark:text-crimson-400 shrink-0" />
                  <span class="truncate">{{ accountFile ? accountFile.name : 'Pilih file gambar' }}</span>
                </label>
                <input
                  id="acc-photo"
                  ref="accountFileInput"
                  type="file"
                  accept="image/*"
                  class="sr-only"
                  @change="handleAccountFileChange"
                />
                <button
                  v-if="accountFile"
                  type="button"
                  @click="clearAccountFile"
                  aria-label="Hapus foto pilihan"
                  class="w-10 h-10 rounded-xl grid place-items-center bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-crimson-600"
                >
                  <X class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div v-if="accountPreviewUrl" class="max-w-sm rounded-2xl overflow-hidden border border-slate-200/80 dark:border-purple-900/40 bg-slate-950 aspect-video">
            <img
              :src="accountPreviewUrl"
              alt="Pratinjau foto akun"
              decoding="async"
              class="w-full h-full object-cover"
            />
          </div>

          <div class="flex flex-wrap gap-6 pt-1">
            <label class="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
              <input v-model="accountForm.is_best" type="checkbox" class="w-4 h-4 rounded accent-crimson-600" />
              <span>Tampilkan di Akun Pilihan Terbaik</span>
            </label>
            <label class="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
              <input v-model="accountForm.is_promo" type="checkbox" class="w-4 h-4 rounded accent-crimson-600" />
              <span>Aktifkan Harga Promo</span>
            </label>
          </div>

          <div
            v-if="accountForm.is_promo"
            class="grid grid-cols-1 md:grid-cols-2 gap-5 p-5 rounded-2xl bg-crimson-50/70 dark:bg-purple-950/30 border border-crimson-200/80 dark:border-crimson-900/40"
          >
            <div class="space-y-1.5">
              <label for="acc-promo-price" class="inline-flex items-center gap-1.5 text-xs font-semibold text-crimson-700 dark:text-crimson-300">
                <Tag class="w-3.5 h-3.5" />
                <span>Harga Promo (IDR)</span>
              </label>
              <input id="acc-promo-price" v-model="accountForm.promo_price" type="number" min="0" required placeholder="350000" :class="inputClasses" />
            </div>
            <div class="space-y-1.5">
              <label for="acc-promo-label" class="block text-xs font-semibold text-crimson-700 dark:text-crimson-300">Label Promo</label>
              <input id="acc-promo-label" v-model="accountForm.promo_label" placeholder="Contoh: Diskon Akhir Tahun" :class="inputClasses" />
            </div>
          </div>

          <div class="space-y-1.5">
            <label for="acc-desc" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">Spesifikasi Lengkap</label>
            <textarea
              id="acc-desc"
              v-model="accountForm.description"
              rows="3"
              required
              placeholder="Tuliskan jumlah skin, rank, status email, dan detail penting lainnya..."
              :class="inputClasses"
            />
          </div>

          <button
            type="submit"
            :disabled="loadingAccount"
            class="w-full sm:w-auto px-8 py-3 rounded-full text-sm font-semibold text-white bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 shadow-sm shadow-crimson-500/20 dark:shadow-[0_0_20px_rgba(225,29,72,0.35)] transition-all duration-200 disabled:opacity-50"
          >
            {{ loadingAccount ? 'Mengunggah & Menyimpan...' : 'Simpan & Publikasikan' }}
          </button>
        </form>

        <!-- Account Management List -->
        <section class="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none space-y-5">
          <div class="flex items-center justify-between gap-4">
            <h2 class="text-lg font-bold text-slate-900 dark:text-slate-50">
              Kelola Daftar Akun
            </h2>
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              {{ accounts.length }} unit tercatat
            </span>
          </div>

          <div class="divide-y divide-slate-200/80 dark:divide-purple-900/30">
            <div
              v-for="item in accounts"
              :key="item.id"
              class="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div class="flex items-center gap-4 min-w-0">
                <div class="w-20 aspect-video rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-950 shrink-0 grid place-items-center">
                  <img
                    v-if="item.cover_image"
                    :src="item.cover_image"
                    :alt="item.title"
                    loading="lazy"
                    decoding="async"
                    class="w-full h-full object-cover"
                  />
                  <ImageIcon v-else class="w-4 h-4 text-slate-400" />
                </div>
                <div class="min-w-0 space-y-0.5">
                  <p class="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                    {{ item.code }} · {{ item.game }}
                  </p>
                  <h3 class="text-sm font-bold text-slate-900 dark:text-slate-50 truncate">
                    {{ item.title }}
                  </h3>
                  <p class="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                    {{ formatRupiah(item.is_promo && item.promo_price ? item.promo_price : item.price) }}
                    <span aria-hidden="true" class="mx-1">·</span>
                    <span :class="item.status === 'sold' ? 'text-slate-500 dark:text-slate-400 font-medium' : 'text-crimson-600 dark:text-crimson-400 font-medium'">
                      {{ item.status === 'sold' ? `Terjual (${item.sold_date || 'Selesai'})` : 'Tersedia' }}
                    </span>
                  </p>
                </div>
              </div>

              <div class="flex items-center gap-2 shrink-0">
                <button
                  v-if="item.status === 'available'"
                  type="button"
                  @click="markAsSold(item.id)"
                  class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-purple-100 dark:bg-purple-950/70 text-purple-900 dark:text-purple-200 border border-purple-200 dark:border-purple-800/50 hover:border-crimson-500/50 transition-colors"
                >
                  <CheckCircle2 class="w-3.5 h-3.5" />
                  <span>Tandai Terjual</span>
                </button>

                <template v-if="pendingDeleteAccountId === item.id">
                  <button
                    type="button"
                    @click="confirmDeleteAccount(item.id)"
                    class="px-3.5 py-2 rounded-full text-xs font-semibold bg-crimson-600 text-white hover:bg-crimson-700 transition-colors"
                  >
                    Konfirmasi Hapus
                  </button>
                  <button
                    type="button"
                    @click="pendingDeleteAccountId = null"
                    class="px-3 py-2 rounded-full text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  >
                    Batal
                  </button>
                </template>
                <button
                  v-else
                  type="button"
                  @click="pendingDeleteAccountId = item.id"
                  class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-crimson-600 dark:text-crimson-400 bg-crimson-50 dark:bg-crimson-950/40 border border-crimson-200 dark:border-crimson-800/50 hover:bg-crimson-100 dark:hover:bg-crimson-950/70 transition-colors"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
