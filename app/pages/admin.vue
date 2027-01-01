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
  PlayCircle,
  Share2,
  Search,
  BadgeCheck,
  RotateCcw,
  Zap,
  Clock,
  Eye,
  EyeOff,
  Pencil,
  Star,
} from 'lucide-vue-next'

useSeoMeta({
  title: 'Admin Dashboard',
  description: 'Panel administrasi internal ZENPOIN.',
  robots: 'noindex, nofollow',
})

const supabase = useSupabase()
const user = useAuthUser()
const {
  settings: flashSaleSettings,
  isLive: isFlashSaleLive,
  compactCountdown: flashSaleCountdown,
  startClock: startFlashSaleClock,
  fetchSettings: fetchFlashSaleSettings,
  saveSettings: saveFlashSaleSettings,
} = useFlashSale()

// Navigation Tabs ('games' | 'accounts' | 'tutorials' | 'socials' | 'flash-sale')
const activeTab = ref('games')

// Auth state
const email = ref('')
const password = ref('')
const showPassword = ref(false)
const authError = ref('')
const isLoggingIn = ref(false)

// Feedback & Delete Confirmation States
const feedback = ref({ type: '', message: '' })
const pendingDeleteAccountId = ref(null)
const pendingDeleteGameId = ref(null)
const pendingDeleteTutorialId = ref(null)
const pendingDeleteSocialId = ref(null)

// Edit Mode States
const editingGameId = ref(null)
const editingGameName = ref('')
const existingGameIconUrl = ref('')

const editingAccountId = ref(null)
const editingAccountTitle = ref('')
const existingAccountCoverUrl = ref('')
const editingAccountSoldDate = ref(null)

const editingTutorialId = ref(null)
const editingTutorialTitle = ref('')

const editingSocialId = ref(null)
const editingSocialName = ref('')

const scrollToTop = () => {
  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

const revokeBlobUrl = (url) => {
  if (url && typeof url === 'string' && url.startsWith('blob:')) {
    URL.revokeObjectURL(url)
  }
}

const showFeedback = (type, message) => {
  feedback.value = { type, message }
  setTimeout(() => {
    if (feedback.value.message === message) {
      feedback.value = { type: '', message: '' }
    }
  }, 4500)
}

// Fetch games, accounts, tutorials, & socials dynamically
const { data: adminData, refresh } = await useAsyncData('admin-dashboard-data', async () => {
  const [gamesRes, accountsRes, tutorialsRes, socialsRes] = await Promise.all([
    supabase.from('games').select('*').order('created_at', { ascending: false }),
    supabase.from('accounts').select(ACCOUNTS_WITH_GAME_SELECT).order('created_at', { ascending: false }),
    supabase.from('tutorials').select('*').order('created_at', { ascending: false }),
    supabase.from('socials').select('*').order('created_at', { ascending: true }),
  ])
  return {
    games: gamesRes.data || [],
    accounts: accountsRes.data || [],
    tutorials: tutorialsRes.data || [],
    socials: socialsRes.data || [],
  }
})

const games = computed(() => adminData.value?.games || [])
const accounts = computed(() => adminData.value?.accounts || [])
const tutorials = computed(() => adminData.value?.tutorials || [])
const socials = computed(() => adminData.value?.socials || [])

const getAccountCountForGame = (gameId) =>
  accounts.value.filter(a => getAccountGameId(a) === gameId).length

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
})

const handleGameIconChange = (event) => {
  const file = event.target?.files?.[0]
  if (!file) return
  revokeBlobUrl(gameIconPreview.value)
  gameIconFile.value = file
  gameIconPreview.value = URL.createObjectURL(file)
}

const clearGameIcon = () => {
  revokeBlobUrl(gameIconPreview.value)
  gameIconFile.value = null
  gameIconPreview.value = editingGameId.value ? existingGameIconUrl.value : ''
  if (gameIconInput.value) gameIconInput.value.value = ''
}

const resetGameForm = () => {
  editingGameId.value = null
  editingGameName.value = ''
  existingGameIconUrl.value = ''
  gameForm.name = ''
  revokeBlobUrl(gameIconPreview.value)
  gameIconPreview.value = ''
  gameIconFile.value = null
  if (gameIconInput.value) gameIconInput.value.value = ''
}

const startEditGame = (game) => {
  pendingDeleteGameId.value = null
  editingGameId.value = game.id
  editingGameName.value = game.name || ''
  existingGameIconUrl.value = game.icon_url || ''
  gameForm.name = game.name || ''
  revokeBlobUrl(gameIconPreview.value)
  gameIconFile.value = null
  if (gameIconInput.value) gameIconInput.value.value = ''
  gameIconPreview.value = game.icon_url || ''
  scrollToTop()
}

const cancelEditGame = () => {
  resetGameForm()
}

const handleSaveGame = async () => {
  const trimmedName = gameForm.name.trim()
  if (!trimmedName) {
    showFeedback('error', 'Masukkan nama game terlebih dahulu.')
    return
  }

  const isEditing = Boolean(editingGameId.value)
  if (!isEditing && !gameIconFile.value) {
    showFeedback('error', 'Unggah ikon/logo game terlebih dahulu.')
    return
  }

  loadingGame.value = true
  try {
    let iconUrl = existingGameIconUrl.value

    if (gameIconFile.value) {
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
      iconUrl = publicUrlData.publicUrl
    }

    if (isEditing) {
      const { error: updateError } = await supabase
        .from('games')
        .update({
          name: trimmedName,
          icon_url: iconUrl,
        })
        .eq('id', editingGameId.value)
      if (updateError) throw updateError

      showFeedback('success', 'Perubahan berhasil disimpan.')
    } else {
      const { error: insertError } = await supabase.from('games').insert({
        name: trimmedName,
        icon_url: iconUrl,
      })
      if (insertError) throw insertError

      showFeedback('success', `Game "${trimmedName}" berhasil ditambahkan dan langsung tersedia di dropdown stok & filter.`)
    }

    resetGameForm()
    await refresh()
  } catch (err) {
    showFeedback(
      'error',
      `${isEditing ? 'Gagal memperbarui game' : 'Gagal menambahkan game'}: ${err?.message || 'terjadi kesalahan.'}`
    )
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
  if (editingGameId.value === id) resetGameForm()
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
  game_id: '',
  price: '',
  is_promo: false,
  promo_price: '',
  promo_label: '',
  is_best: false,
  is_flash_sale: false,
  flash_sale_price: '',
  status: 'available',
  description: '',
})

watch(games, (list) => {
  if (list.length && (!accountForm.game_id || !list.some(g => g.id === accountForm.game_id))) {
    accountForm.game_id = list[0].id
  }
}, { immediate: true })

const handleAccountFileChange = (event) => {
  const file = event.target?.files?.[0]
  if (!file) return
  revokeBlobUrl(accountPreviewUrl.value)
  accountFile.value = file
  accountPreviewUrl.value = URL.createObjectURL(file)
}

const clearAccountFile = () => {
  revokeBlobUrl(accountPreviewUrl.value)
  accountFile.value = null
  accountPreviewUrl.value = editingAccountId.value ? existingAccountCoverUrl.value : ''
  if (accountFileInput.value) accountFileInput.value.value = ''
}

const resetAccountForm = () => {
  editingAccountId.value = null
  editingAccountTitle.value = ''
  existingAccountCoverUrl.value = ''
  editingAccountSoldDate.value = null
  Object.assign(accountForm, {
    code: '',
    title: '',
    account_id: '',
    game_id: games.value[0]?.id || '',
    price: '',
    is_promo: false,
    promo_price: '',
    promo_label: '',
    is_best: false,
    is_flash_sale: false,
    flash_sale_price: '',
    status: 'available',
    description: '',
  })
  revokeBlobUrl(accountPreviewUrl.value)
  accountPreviewUrl.value = ''
  accountFile.value = null
  if (accountFileInput.value) accountFileInput.value.value = ''
}

const startEditAccount = (item) => {
  pendingDeleteAccountId.value = null
  activeTab.value = 'accounts'
  editingAccountId.value = item.id
  editingAccountTitle.value = item.title || item.code || ''
  existingAccountCoverUrl.value = item.cover_image || ''
  editingAccountSoldDate.value = item.sold_date || null

  Object.assign(accountForm, {
    code: item.code || '',
    title: item.title || '',
    account_id: item.account_id || '',
    game_id: getAccountGameId(item) || games.value[0]?.id || '',
    price: item.price ?? '',
    is_promo: Boolean(item.is_promo),
    promo_price: item.promo_price ?? '',
    promo_label: item.promo_label || '',
    is_best: Boolean(item.is_best),
    is_flash_sale: Boolean(item.is_flash_sale),
    flash_sale_price: item.flash_sale_price ?? '',
    status: item.status === 'sold' ? 'sold' : 'available',
    description: item.description || '',
  })

  revokeBlobUrl(accountPreviewUrl.value)
  accountFile.value = null
  if (accountFileInput.value) accountFileInput.value.value = ''
  accountPreviewUrl.value = item.cover_image || ''
  scrollToTop()
}

const cancelEditAccount = () => {
  resetAccountForm()
}

const handleSaveAccount = async () => {
  if (!accountForm.game_id) {
    showFeedback('error', 'Tambahkan minimal satu game terlebih dahulu pada tab Kelola Game Baru.')
    return
  }

  const isEditing = Boolean(editingAccountId.value)
  if (!isEditing && !accountFile.value) {
    showFeedback('error', 'Pilih foto sampul akun terlebih dahulu.')
    return
  }

  loadingAccount.value = true
  try {
    let coverImageUrl = existingAccountCoverUrl.value

    if (accountFile.value) {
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
      coverImageUrl = publicUrlData.publicUrl
    }

    const today = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
    const nextStatus = accountForm.status === 'sold' ? 'sold' : 'available'
    const nextSoldDate = nextStatus === 'sold' ? (editingAccountSoldDate.value || today) : null

    const payload = {
      code: String(accountForm.code || '').trim(),
      title: String(accountForm.title || '').trim(),
      account_id: String(accountForm.account_id || '').trim(),
      game_id: accountForm.game_id,
      cover_image: coverImageUrl,
      price: Number(accountForm.price),
      is_promo: Boolean(accountForm.is_promo),
      promo_price: accountForm.is_promo && accountForm.promo_price ? Number(accountForm.promo_price) : null,
      promo_label: accountForm.is_promo ? String(accountForm.promo_label || '').trim() || null : null,
      is_best: Boolean(accountForm.is_best),
      is_flash_sale: Boolean(accountForm.is_flash_sale),
      flash_sale_price: accountForm.is_flash_sale && accountForm.flash_sale_price ? Number(accountForm.flash_sale_price) : null,
      status: isEditing ? nextStatus : 'available',
      sold_date: isEditing ? nextSoldDate : null,
      description: String(accountForm.description || '').trim(),
    }

    if (isEditing) {
      const { error: updateError } = await supabase
        .from('accounts')
        .update(payload)
        .eq('id', editingAccountId.value)
      if (updateError) throw updateError

      showFeedback('success', 'Perubahan berhasil disimpan.')
    } else {
      const { error: insertError } = await supabase.from('accounts').insert(payload)
      if (insertError) throw insertError

      showFeedback('success', 'Akun baru berhasil disimpan dan dipublikasikan.')
    }

    resetAccountForm()
    await refresh()
  } catch (err) {
    showFeedback(
      'error',
      `${isEditing ? 'Gagal memperbarui akun' : 'Gagal menyimpan akun'}: ${err?.message || 'terjadi kesalahan.'}`
    )
  } finally {
    loadingAccount.value = false
  }
}

// Search & Status Filter on Stok Akun list
const adminSearchQuery = ref('')
const adminStatusFilter = ref('all')

const availableCount = computed(() => accounts.value.filter(a => a.status === 'available').length)
const soldCount = computed(() => accounts.value.filter(a => a.status === 'sold').length)

const filteredAdminAccounts = computed(() => {
  const q = adminSearchQuery.value.trim().toLowerCase()
  return accounts.value.filter((item) => {
    const matchStatus =
      adminStatusFilter.value === 'all' ||
      (adminStatusFilter.value === 'available' && item.status === 'available') ||
      (adminStatusFilter.value === 'sold' && item.status === 'sold')
    const matchSearch =
      !q ||
      String(item.title || '').toLowerCase().includes(q) ||
      String(item.code || '').toLowerCase().includes(q) ||
      String(getAccountGameName(item) || '').toLowerCase().includes(q)
    return matchStatus && matchSearch
  })
})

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
  showFeedback('success', 'Akun berhasil ditandai SOLD OUT dan dipindahkan ke halaman Terjual.')
  await refresh()
}

const relistAccount = async (id) => {
  const { error } = await supabase
    .from('accounts')
    .update({ status: 'available', sold_date: null })
    .eq('id', id)
  if (error) {
    showFeedback('error', 'Gagal mengembalikan akun ke stok tersedia.')
    return
  }
  showFeedback('success', 'Akun dikembalikan ke stok Tersedia (Relist berhasil).')
  await refresh()
}

const confirmDeleteAccount = async (id) => {
  const { error } = await supabase.from('accounts').delete().eq('id', id)
  pendingDeleteAccountId.value = null
  if (error) {
    showFeedback('error', 'Gagal menghapus akun.')
    return
  }
  if (editingAccountId.value === id) resetAccountForm()
  showFeedback('success', 'Akun berhasil dihapus dari daftar.')
  await refresh()
}

// === TAB 3: VIDEO TUTORIAL AMANIN AKUN ===
const loadingTutorial = ref(false)
const tutorialForm = reactive({
  title: '',
  game_category: 'Umum / Semua Game',
  video_url: '',
  description: '',
})

const resetTutorialForm = () => {
  editingTutorialId.value = null
  editingTutorialTitle.value = ''
  Object.assign(tutorialForm, {
    title: '',
    game_category: 'Umum / Semua Game',
    video_url: '',
    description: '',
  })
}

const startEditTutorial = (tut) => {
  pendingDeleteTutorialId.value = null
  editingTutorialId.value = tut.id
  editingTutorialTitle.value = tut.title || ''
  Object.assign(tutorialForm, {
    title: tut.title || '',
    game_category: tut.game_category || 'Umum / Semua Game',
    video_url: tut.video_url || '',
    description: tut.description || '',
  })
  scrollToTop()
}

const cancelEditTutorial = () => {
  resetTutorialForm()
}

const handleSaveTutorial = async () => {
  if (!tutorialForm.title.trim() || !tutorialForm.video_url.trim()) {
    showFeedback('error', 'Judul panduan dan link video wajib diisi.')
    return
  }
  const isEditing = Boolean(editingTutorialId.value)
  loadingTutorial.value = true
  const payload = {
    title: tutorialForm.title.trim(),
    game_category: tutorialForm.game_category.trim(),
    video_url: tutorialForm.video_url.trim(),
    description: tutorialForm.description.trim(),
  }

  const { error } = isEditing
    ? await supabase.from('tutorials').update(payload).eq('id', editingTutorialId.value)
    : await supabase.from('tutorials').insert(payload)

  if (error) {
    showFeedback('error', `${isEditing ? 'Gagal memperbarui video' : 'Gagal menambah video'}: ${error.message}`)
  } else {
    showFeedback('success', isEditing ? 'Perubahan berhasil disimpan.' : 'Video tutorial berhasil ditambahkan!')
    resetTutorialForm()
    await refresh()
  }
  loadingTutorial.value = false
}

const confirmDeleteTutorial = async (id) => {
  const { error } = await supabase.from('tutorials').delete().eq('id', id)
  pendingDeleteTutorialId.value = null
  if (error) {
    showFeedback('error', 'Gagal menghapus video tutorial.')
    return
  }
  if (editingTutorialId.value === id) resetTutorialForm()
  showFeedback('success', 'Video tutorial berhasil dihapus.')
  await refresh()
}

// === TAB 4: SOSMED OWNER ===
const loadingSocial = ref(false)
const socialForm = reactive({
  platform: 'TikTok',
  username: '',
  profile_url: '',
})

const resetSocialForm = () => {
  editingSocialId.value = null
  editingSocialName.value = ''
  Object.assign(socialForm, {
    platform: 'TikTok',
    username: '',
    profile_url: '',
  })
}

const startEditSocial = (soc) => {
  pendingDeleteSocialId.value = null
  editingSocialId.value = soc.id
  editingSocialName.value = soc.username || soc.platform || ''
  Object.assign(socialForm, {
    platform: soc.platform || 'TikTok',
    username: soc.username || '',
    profile_url: soc.profile_url || '',
  })
  scrollToTop()
}

const cancelEditSocial = () => {
  resetSocialForm()
}

const handleSaveSocial = async () => {
  if (!socialForm.username.trim() || !socialForm.profile_url.trim()) {
    showFeedback('error', 'Username dan link profil wajib diisi.')
    return
  }
  const isEditing = Boolean(editingSocialId.value)
  loadingSocial.value = true
  const payload = {
    platform: socialForm.platform,
    username: socialForm.username.trim(),
    profile_url: socialForm.profile_url.trim(),
  }

  const { error } = isEditing
    ? await supabase.from('socials').update(payload).eq('id', editingSocialId.value)
    : await supabase.from('socials').insert(payload)

  if (error) {
    showFeedback('error', `${isEditing ? 'Gagal memperbarui sosmed' : 'Gagal menambah sosmed'}: ${error.message}`)
  } else {
    showFeedback('success', isEditing ? 'Perubahan berhasil disimpan.' : 'Sosmed owner berhasil ditambahkan!')
    resetSocialForm()
    await refresh()
  }
  loadingSocial.value = false
}

const confirmDeleteSocial = async (id) => {
  const { error } = await supabase.from('socials').delete().eq('id', id)
  pendingDeleteSocialId.value = null
  if (error) {
    showFeedback('error', 'Gagal menghapus sosmed.')
    return
  }
  if (editingSocialId.value === id) resetSocialForm()
  showFeedback('success', 'Sosmed owner berhasil dihapus.')
  await refresh()
}

// === TAB 5: PENGATURAN FLASH SALE ===
const loadingFlashSale = ref(false)
const flashSaleForm = reactive({
  title: 'Flash Sale Spesial',
  end_time_local: '',
  is_active: false,
})

const toDatetimeLocal = (isoStr) => {
  if (!isoStr) return ''
  const d = new Date(isoStr)
  if (Number.isNaN(d.getTime())) return ''
  const offsetMs = d.getTimezoneOffset() * 60000
  return new Date(d.getTime() - offsetMs).toISOString().slice(0, 16)
}

const syncFlashSaleForm = () => {
  if (!flashSaleSettings.value) {
    const defaultEnd = new Date(Date.now() + 18 * 3600 * 1000)
    flashSaleForm.title = 'Flash Sale Spesial'
    flashSaleForm.end_time_local = toDatetimeLocal(defaultEnd.toISOString())
    flashSaleForm.is_active = false
    return
  }
  flashSaleForm.title = flashSaleSettings.value.title || 'Flash Sale Spesial'
  flashSaleForm.end_time_local = toDatetimeLocal(flashSaleSettings.value.end_time)
  flashSaleForm.is_active = Boolean(flashSaleSettings.value.is_active)
}

const handleSaveFlashSale = async () => {
  if (!flashSaleForm.title.trim()) {
    showFeedback('error', 'Judul event Flash Sale wajib diisi.')
    return
  }
  if (!flashSaleForm.end_time_local) {
    showFeedback('error', 'Tentukan tanggal dan jam berakhir Flash Sale.')
    return
  }
  const parsedEnd = new Date(flashSaleForm.end_time_local)
  if (Number.isNaN(parsedEnd.getTime())) {
    showFeedback('error', 'Format tanggal dan jam berakhir tidak valid.')
    return
  }

  loadingFlashSale.value = true
  const { error } = await saveFlashSaleSettings({
    is_active: flashSaleForm.is_active,
    title: flashSaleForm.title.trim(),
    end_time: parsedEnd.toISOString(),
  })
  loadingFlashSale.value = false

  if (error) {
    showFeedback('error', `Gagal menyimpan pengaturan Flash Sale: ${error.message || 'terjadi kesalahan.'}`)
    return
  }
  showFeedback(
    'success',
    flashSaleForm.is_active
      ? 'Event Flash Sale aktif dan countdown di Navbar langsung diperbarui.'
      : 'Pengaturan disimpan. Status Flash Sale saat ini nonaktif.'
  )
}

const flashSaleTaggedAccounts = computed(() =>
  accounts.value.filter(item => Boolean(item.is_flash_sale))
)

const removeFromFlashSale = async (id) => {
  const { error } = await supabase
    .from('accounts')
    .update({ is_flash_sale: false })
    .eq('id', id)
  if (error) {
    showFeedback('error', 'Gagal mengeluarkan akun dari Flash Sale.')
    return
  }
  showFeedback('success', 'Akun berhasil dikeluarkan dari daftar Flash Sale.')
  await refresh()
}

onMounted(async () => {
  await fetchFlashSaleSettings()
  startFlashSaleClock()
  syncFlashSaleForm()
})

onBeforeUnmount(() => {
  revokeBlobUrl(gameIconPreview.value)
  revokeBlobUrl(accountPreviewUrl.value)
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
            Login Admin ZENPOIN
          </h1>
          <p class="text-sm text-slate-600 dark:text-slate-400">
            Masuk menggunakan akun Supabase Auth untuk mengelola daftar game, stok Marketplace, tutorial, dan sosmed.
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
            <div class="relative">
              <input
                id="admin-password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                required
                autocomplete="current-password"
                placeholder="Masukkan kata sandi"
                :class="[inputClasses, 'pr-11']"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                :aria-label="showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
                :aria-pressed="showPassword"
                class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-crimson-600 dark:hover:text-crimson-400 transition-colors focus-visible:outline-none focus-visible:text-crimson-600 dark:focus-visible:text-crimson-400"
              >
                <EyeOff v-if="showPassword" class="w-4 h-4" />
                <Eye v-else class="w-4 h-4" />
              </button>
            </div>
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
            Dashboard Admin ZENPOIN
          </h1>
          <p class="text-sm text-slate-600 dark:text-slate-400">
            Masuk sebagai {{ user.email }}
            <span aria-hidden="true"> · </span>
            <span class="tabular-nums">{{ games.length }} game · {{ accounts.length }} akun · {{ tutorials.length }} tutorial</span>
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

      <!-- Apple-style Segmented Tab Switcher (5 Tabs) -->
      <div class="flex items-center gap-1 p-1.5 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 overflow-x-auto max-w-full">
        <button
          type="button"
          @click="activeTab = 'games'"
          class="inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-200"
          :class="activeTab === 'games'
            ? 'bg-crimson-600 text-white shadow-sm shadow-crimson-500/25'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
        >
          <Gamepad2 class="w-4 h-4" />
          <span>Kelola Game</span>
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
          <span>Stok Akun</span>
        </button>
        <button
          type="button"
          @click="activeTab = 'tutorials'"
          class="inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-200"
          :class="activeTab === 'tutorials'
            ? 'bg-crimson-600 text-white shadow-sm shadow-crimson-500/25'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
        >
          <PlayCircle class="w-4 h-4" />
          <span>Video Tutorial</span>
        </button>
        <button
          type="button"
          @click="activeTab = 'socials'"
          class="inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-200"
          :class="activeTab === 'socials'
            ? 'bg-crimson-600 text-white shadow-sm shadow-crimson-500/25'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
        >
          <Share2 class="w-4 h-4" />
          <span>Sosmed Owner</span>
        </button>
        <button
          type="button"
          @click="activeTab = 'flash-sale'; syncFlashSaleForm()"
          class="inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-200"
          :class="activeTab === 'flash-sale'
            ? 'bg-crimson-600 text-white shadow-sm shadow-crimson-500/25'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
        >
          <Zap class="w-4 h-4" />
          <span>Flash Sale</span>
        </button>
      </div>

      <!-- TAB 1: KELOLA GAME BARU -->
      <div v-if="activeTab === 'games'" class="space-y-8">
        <form
          @submit.prevent="handleSaveGame"
          class="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border shadow-sm dark:shadow-none space-y-6 transition-all duration-200"
          :class="editingGameId
            ? 'border-amber-400/80 dark:border-purple-500/70 ring-1 ring-amber-400/25 dark:ring-purple-500/25'
            : 'border-slate-200/80 dark:border-purple-900/40'"
        >
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-purple-900/30">
            <div class="flex flex-wrap items-center gap-2.5 min-w-0">
              <Pencil v-if="editingGameId" class="w-5 h-5 text-amber-600 dark:text-purple-400 shrink-0" />
              <Plus v-else class="w-5 h-5 text-crimson-600 dark:text-crimson-400 shrink-0" />
              <h2 class="text-lg font-bold text-slate-900 dark:text-slate-50 truncate">
                {{ editingGameId ? `Edit Data ${editingGameName || gameForm.name}` : 'Tambah Game Dinamis' }}
              </h2>
              <span
                v-if="editingGameId"
                class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 dark:bg-purple-950/90 text-amber-800 dark:text-purple-200 border border-amber-300/70 dark:border-purple-700/60"
              >
                Mode Edit Aktif
              </span>
            </div>

            <button
              v-if="editingGameId"
              type="button"
              @click="cancelEditGame"
              class="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 hover:border-crimson-500/50 transition-colors shrink-0"
            >
              <X class="w-3.5 h-3.5" />
              <span>Batal Edit</span>
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div class="space-y-1.5">
              <label for="game-name" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Nama Game
              </label>
              <input
                id="game-name"
                v-model="gameForm.name"
                required
                placeholder="Contoh: Point Blank"
                :class="inputClasses"
              />
            </div>

            <div class="space-y-1.5">
              <label for="game-icon" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {{ editingGameId ? 'Ganti Ikon Game 1:1 (Opsional)' : 'Upload Ikon / Logo Game (1:1)' }}
              </label>
              <div class="flex items-center gap-2.5">
                <label
                  for="game-icon"
                  class="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-slate-50 dark:bg-slate-950/70 border border-dashed border-slate-300 dark:border-purple-800/70 text-slate-700 dark:text-slate-300 hover:border-crimson-500/70 cursor-pointer transition-colors"
                >
                  <UploadCloud class="w-4 h-4 text-crimson-600 dark:text-crimson-400 shrink-0" />
                  <span class="truncate">
                    {{ gameIconFile ? gameIconFile.name : (editingGameId ? 'Pilih ikon baru (opsional)' : 'Pilih ikon gambar') }}
                  </span>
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
              <p class="font-semibold text-slate-900 dark:text-slate-100">
                {{ editingGameId && !gameIconFile ? 'Ikon Game Saat Ini' : 'Pratinjau Ikon 1:1 Baru' }}
              </p>
              <p v-if="editingGameId && !gameIconFile">
                Biarkan kosong jika tidak ingin mengganti ikon lama.
              </p>
              <p v-else>
                Akan diunggah ke bucket Storage <span class="font-mono">games</span>.
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              :disabled="loadingGame"
              class="w-full sm:w-auto px-8 py-3 rounded-full text-sm font-semibold text-white bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 shadow-sm shadow-crimson-500/20 dark:shadow-[0_0_20px_rgba(225,29,72,0.35)] transition-all duration-200 disabled:opacity-50"
            >
              {{ loadingGame ? 'Menyimpan...' : (editingGameId ? 'Simpan Perubahan' : 'Simpan Game Baru') }}
            </button>
            <button
              v-if="editingGameId"
              type="button"
              @click="cancelEditGame"
              class="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-6 py-3 rounded-full text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 hover:border-crimson-500/50 transition-colors"
            >
              <X class="w-4 h-4" />
              <span>Batal Edit</span>
            </button>
          </div>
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
              class="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-950/60 border flex items-center justify-between gap-3 transition-colors"
              :class="editingGameId === game.id
                ? 'border-amber-400/80 dark:border-purple-500/70 ring-1 ring-amber-400/20 dark:ring-purple-500/20'
                : 'border-slate-200/80 dark:border-purple-900/40'"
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
                    {{ getAccountCountForGame(game.id) }} akun tersedia
                  </p>
                </div>
              </div>

              <div class="flex items-center gap-1.5 shrink-0">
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
                <template v-else>
                  <button
                    type="button"
                    @click="startEditGame(game)"
                    :aria-label="`Edit game ${game.name}`"
                    class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 hover:border-crimson-500/50 transition-colors"
                  >
                    <Pencil class="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    @click="pendingDeleteGameId = game.id"
                    :aria-label="`Hapus game ${game.name}`"
                    class="w-9 h-9 rounded-full grid place-items-center text-slate-500 hover:text-crimson-600 hover:bg-crimson-50 dark:hover:bg-crimson-950/50 transition-colors"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </template>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- TAB 2: KELOLA STOK AKUN -->
      <div v-else-if="activeTab === 'accounts'" class="space-y-8">
        <form
          @submit.prevent="handleSaveAccount"
          class="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border shadow-sm dark:shadow-none space-y-6 transition-all duration-200"
          :class="editingAccountId
            ? 'border-amber-400/80 dark:border-purple-500/70 ring-1 ring-amber-400/25 dark:ring-purple-500/25'
            : 'border-slate-200/80 dark:border-purple-900/40'"
        >
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-purple-900/30">
            <div class="flex flex-wrap items-center gap-2.5 min-w-0">
              <Pencil v-if="editingAccountId" class="w-5 h-5 text-amber-600 dark:text-purple-400 shrink-0" />
              <Plus v-else class="w-5 h-5 text-crimson-600 dark:text-crimson-400 shrink-0" />
              <h2 class="text-lg font-bold text-slate-900 dark:text-slate-50 truncate">
                {{ editingAccountId ? `Edit Data ${editingAccountTitle || accountForm.title}` : 'Tambah Stok Akun Baru' }}
              </h2>
              <span
                v-if="editingAccountId"
                class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 dark:bg-purple-950/90 text-amber-800 dark:text-purple-200 border border-amber-300/70 dark:border-purple-700/60"
              >
                Mode Edit Aktif
              </span>
            </div>

            <button
              v-if="editingAccountId"
              type="button"
              @click="cancelEditAccount"
              class="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 hover:border-crimson-500/50 transition-colors shrink-0"
            >
              <X class="w-3.5 h-3.5" />
              <span>Batal Edit</span>
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div class="space-y-1.5">
              <label for="acc-game" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Pilih Game (otomatis dari tabel games)
              </label>
              <select id="acc-game" v-model="accountForm.game_id" required :class="inputClasses">
                <option v-if="!games.length" value="" disabled>Belum ada game terdaftar</option>
                <option v-for="game in games" :key="game.id" :value="game.id">
                  {{ game.name }}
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
              <label for="acc-photo" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {{ editingAccountId ? 'Ganti Foto Sampul Akun 9:16 (Opsional)' : 'Foto Sampul Akun (9:16)' }}
              </label>
              <div class="flex items-center gap-2.5">
                <label
                  for="acc-photo"
                  class="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-slate-50 dark:bg-slate-950/70 border border-dashed border-slate-300 dark:border-purple-800/70 text-slate-700 dark:text-slate-300 hover:border-crimson-500/70 cursor-pointer transition-colors"
                >
                  <UploadCloud class="w-4 h-4 text-crimson-600 dark:text-crimson-400 shrink-0" />
                  <span class="truncate">
                    {{ accountFile ? accountFile.name : (editingAccountId ? 'Pilih foto baru (opsional)' : 'Pilih file gambar') }}
                  </span>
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

          <div v-if="accountPreviewUrl" class="flex flex-col sm:flex-row sm:items-center gap-5">
            <div class="w-full max-w-[220px] rounded-2xl overflow-hidden border border-slate-200/80 dark:border-purple-900/40 bg-slate-950 aspect-[9/16] shrink-0">
              <img
                :src="accountPreviewUrl"
                alt="Pratinjau foto akun"
                decoding="async"
                class="w-full h-full object-contain bg-slate-950"
              />
            </div>
            <div class="text-xs text-slate-600 dark:text-slate-400 space-y-1">
              <p class="font-semibold text-slate-900 dark:text-slate-100">
                {{ editingAccountId && !accountFile ? 'Foto Sampul Saat Ini' : 'Pratinjau Foto Sampul Baru' }}
              </p>
              <p v-if="editingAccountId && !accountFile">
                Tidak perlu upload ulang jika tidak ingin mengganti foto sampul lama.
              </p>
              <p v-else>
                Foto baru akan diunggah ke bucket Storage <span class="font-mono">accounts</span> saat disimpan.
              </p>
            </div>
          </div>

          <div class="flex flex-wrap gap-6 pt-1">
            <label class="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
              <input v-model="accountForm.is_promo" type="checkbox" class="w-4 h-4 rounded accent-crimson-600" />
              <span>Aktifkan Harga Promo</span>
            </label>

            <label class="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
              <input v-model="accountForm.is_flash_sale" type="checkbox" class="w-4 h-4 rounded accent-crimson-600" />
              <span class="inline-flex items-center gap-1.5">
                <Zap class="w-3.5 h-3.5 text-crimson-600 dark:text-crimson-400" />
                <span>Masukkan ke Flash Sale</span>
              </span>
            </label>

            <label class="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
              <input v-model="accountForm.is_best" type="checkbox" class="w-4 h-4 rounded accent-crimson-600" />
              <span class="inline-flex items-center gap-1.5">
                <Star class="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                <span>Akun Pilihan Terbaik</span>
              </span>
            </label>
          </div>

          <!-- Status Ketersediaan (Tersedia / Sold Out) saat Mode Edit -->
          <div
            v-if="editingAccountId"
            class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/80 dark:border-purple-900/40"
          >
            <div class="space-y-0.5">
              <p class="text-sm font-bold text-slate-900 dark:text-slate-50">
                Status Ketersediaan Akun
              </p>
              <p class="text-xs text-slate-600 dark:text-slate-400">
                Kembalikan ke Tersedia (Relist) jika sebelumnya tidak sengaja ditandai Sold Out.
              </p>
            </div>
            <div class="inline-flex items-center gap-1 p-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-purple-900/40 self-start sm:self-auto">
              <button
                type="button"
                @click="accountForm.status = 'available'"
                class="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors"
                :class="accountForm.status === 'available'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
              >
                <RotateCcw class="w-3.5 h-3.5" />
                <span>Tersedia (Relist)</span>
              </button>
              <button
                type="button"
                @click="accountForm.status = 'sold'"
                class="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors"
                :class="accountForm.status === 'sold'
                  ? 'bg-crimson-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
              >
                <BadgeCheck class="w-3.5 h-3.5" />
                <span>Sold Out</span>
              </button>
            </div>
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

          <div
            v-if="accountForm.is_flash_sale"
            class="grid grid-cols-1 md:grid-cols-2 gap-5 p-5 rounded-2xl bg-purple-50/80 dark:bg-crimson-950/25 border border-crimson-300/80 dark:border-crimson-500/40"
          >
            <div class="space-y-1.5">
              <label for="acc-flash-price" class="inline-flex items-center gap-1.5 text-xs font-semibold text-crimson-700 dark:text-crimson-300">
                <Zap class="w-3.5 h-3.5" />
                <span>Harga Flash Sale (IDR)</span>
              </label>
              <input
                id="acc-flash-price"
                v-model="accountForm.flash_sale_price"
                type="number"
                min="0"
                required
                placeholder="299000"
                :class="inputClasses"
              />
            </div>
            <div class="flex items-end pb-1">
              <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Harga ini akan otomatis diprioritaskan di halaman Beranda, Marketplace, dan Flash Sale selama event berlangsung.
              </p>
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

          <div class="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              :disabled="loadingAccount"
              class="w-full sm:w-auto px-8 py-3 rounded-full text-sm font-semibold text-white bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 shadow-sm shadow-crimson-500/20 dark:shadow-[0_0_20px_rgba(225,29,72,0.35)] transition-all duration-200 disabled:opacity-50"
            >
              {{ loadingAccount ? 'Menyimpan...' : (editingAccountId ? 'Simpan Perubahan' : 'Simpan & Publikasikan') }}
            </button>
            <button
              v-if="editingAccountId"
              type="button"
              @click="cancelEditAccount"
              class="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-6 py-3 rounded-full text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 hover:border-crimson-500/50 transition-colors"
            >
              <X class="w-4 h-4" />
              <span>Batal Edit</span>
            </button>
          </div>
        </form>

          <!-- Daftar Stok Akun -->
          <section class="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none space-y-6">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div class="space-y-0.5">
                <h2 class="text-lg font-bold text-slate-900 dark:text-slate-50">Kelola Daftar Akun</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  Menampilkan {{ filteredAdminAccounts.length }} dari {{ accounts.length }} unit
                </p>
              </div>

              <!-- Filter Status Cepat -->
              <div class="inline-flex items-center gap-1 p-1 rounded-full bg-slate-100/90 dark:bg-slate-950/70 border border-slate-200/80 dark:border-purple-900/40 self-start sm:self-auto">
                <button
                  type="button"
                  @click="adminStatusFilter = 'all'"
                  class="px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors tabular-nums"
                  :class="adminStatusFilter === 'all'
                    ? 'bg-white dark:bg-purple-950 text-slate-900 dark:text-slate-50 shadow-sm dark:shadow-none'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
                >
                  Semua ({{ accounts.length }})
                </button>
                <button
                  type="button"
                  @click="adminStatusFilter = 'available'"
                  class="px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors tabular-nums"
                  :class="adminStatusFilter === 'available'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
                >
                  Tersedia ({{ availableCount }})
                </button>
                <button
                  type="button"
                  @click="adminStatusFilter = 'sold'"
                  class="px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors tabular-nums"
                  :class="adminStatusFilter === 'sold'
                    ? 'bg-crimson-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
                >
                  Sold Out ({{ soldCount }})
                </button>
              </div>
            </div>

            <!-- Real-Time Search Bar (Judul Akun & Kode Stok) -->
            <div class="relative">
              <Search class="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                v-model="adminSearchQuery"
                type="text"
                placeholder="Cari judul akun atau kode stok (misal: ML-001, Collector)..."
                class="w-full pl-11 pr-10 py-2.5 rounded-2xl text-sm bg-slate-50 dark:bg-slate-950/70 border border-slate-200/90 dark:border-purple-900/40 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-crimson-500/70 focus:ring-2 focus:ring-crimson-500/20 transition-colors"
              />
              <button
                v-if="adminSearchQuery"
                type="button"
                @click="adminSearchQuery = ''"
                aria-label="Hapus pencarian"
                class="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X class="w-4 h-4" />
              </button>
            </div>

            <div v-if="filteredAdminAccounts.length" class="divide-y divide-slate-200/80 dark:divide-purple-900/30">
              <div
                v-for="item in filteredAdminAccounts"
                :key="item.id"
                class="py-4 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-center justify-between gap-4 px-2 -mx-2 rounded-2xl transition-colors"
                :class="editingAccountId === item.id ? 'bg-amber-50/70 dark:bg-purple-950/35 ring-1 ring-amber-400/40 dark:ring-purple-500/40' : ''"
              >
                <div class="flex items-center gap-4 min-w-0">
                  <div class="relative w-12 aspect-[9/16] rounded-xl overflow-hidden bg-slate-950 shrink-0 grid place-items-center border border-slate-200/60 dark:border-purple-900/40">
                    <img
                      v-if="item.cover_image"
                      :src="item.cover_image"
                      :alt="item.title"
                      loading="lazy"
                      decoding="async"
                      class="w-full h-full object-contain bg-slate-950"
                      :class="item.status === 'sold' ? 'grayscale brightness-75' : ''"
                    />
                    <ImageIcon v-else class="w-4 h-4 text-slate-400" />
                    <span
                      v-if="item.status === 'sold'"
                      class="absolute inset-0 bg-slate-950/60 grid place-items-center text-[10px] font-bold tracking-wider text-white uppercase"
                    >
                      SOLD OUT
                    </span>
                  </div>
                  <div class="min-w-0 space-y-0.5">
                    <p class="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                      {{ item.code }} · {{ getAccountGameName(item) }}
                    </p>
                    <h3 class="text-sm font-bold text-slate-900 dark:text-slate-50 truncate">
                      {{ item.title }}
                    </h3>
                    <p class="text-xs text-slate-600 dark:text-slate-400 tabular-nums flex flex-wrap items-center gap-1.5">
                      <span>{{ formatRupiah(getEffectivePrice(item)) }}</span>
                      <span aria-hidden="true">·</span>
                      <span :class="item.status === 'sold' ? 'text-crimson-600 dark:text-crimson-400 font-semibold' : 'text-emerald-600 dark:text-emerald-400 font-semibold'">
                        {{ item.status === 'sold' ? `SOLD OUT (${item.sold_date || 'Selesai'})` : 'Tersedia' }}
                      </span>
                      <span
                        v-if="item.is_flash_sale"
                        class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-crimson-600/15 border border-crimson-500/40 text-crimson-600 dark:text-crimson-300 text-[10px] font-bold"
                      >
                        <Zap class="w-3 h-3" />
                        <span>Flash Sale</span>
                      </span>
                      <span
                        v-if="item.is_best"
                        class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/50 border border-amber-300/70 dark:border-amber-700/50 text-amber-800 dark:text-amber-300 text-[10px] font-bold"
                      >
                        <Star class="w-3 h-3" />
                        <span>Terbaik</span>
                      </span>
                    </p>
                  </div>
                </div>

                <div class="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    v-if="item.status === 'available'"
                    type="button"
                    @click="markAsSold(item.id)"
                    class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white shadow-sm transition-colors"
                  >
                    <BadgeCheck class="w-4 h-4" />
                    <span>Mark as Sold Out</span>
                  </button>

                  <button
                    v-else
                    type="button"
                    @click="relistAccount(item.id)"
                    class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-purple-100 dark:bg-purple-950/80 text-purple-900 dark:text-purple-200 border border-purple-200 dark:border-purple-800/60 hover:border-crimson-500/50 transition-colors"
                  >
                    <RotateCcw class="w-3.5 h-3.5" />
                    <span>Relist</span>
                  </button>

                  <button
                    type="button"
                    @click="startEditAccount(item)"
                    class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 hover:border-crimson-500/50 transition-colors"
                  >
                    <Pencil class="w-3.5 h-3.5" />
                    <span>Edit</span>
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

            <div
              v-else
              class="py-10 text-center space-y-3"
            >
              <p class="text-sm text-slate-600 dark:text-slate-400">
                Tidak ada akun yang sesuai dengan pencarian atau filter status saat ini.
              </p>
              <button
                type="button"
                @click="adminSearchQuery = ''; adminStatusFilter = 'all'"
                class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-slate-100 dark:bg-purple-950/70 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-purple-900/50 hover:border-crimson-500/50 transition-colors"
              >
                <RotateCcw class="w-3.5 h-3.5" />
                <span>Reset Filter</span>
              </button>
            </div>
          </section>
        </div>

        <!-- TAB 3: VIDEO TUTORIAL AMANIN AKUN -->
        <div v-else-if="activeTab === 'tutorials'" class="space-y-8">
          <form
            @submit.prevent="handleSaveTutorial"
            class="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border shadow-sm dark:shadow-none space-y-6 transition-all duration-200"
            :class="editingTutorialId
              ? 'border-amber-400/80 dark:border-purple-500/70 ring-1 ring-amber-400/25 dark:ring-purple-500/25'
              : 'border-slate-200/80 dark:border-purple-900/40'"
          >
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-purple-900/30">
              <div class="flex flex-wrap items-center gap-2.5 min-w-0">
                <Pencil v-if="editingTutorialId" class="w-5 h-5 text-amber-600 dark:text-purple-400 shrink-0" />
                <PlayCircle v-else class="w-5 h-5 text-crimson-600 dark:text-crimson-400 shrink-0" />
                <h2 class="text-lg font-bold text-slate-900 dark:text-slate-50 truncate">
                  {{ editingTutorialId ? `Edit Data ${editingTutorialTitle || tutorialForm.title}` : 'Tambah Video Tutorial Amanin Akun' }}
                </h2>
                <span
                  v-if="editingTutorialId"
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 dark:bg-purple-950/90 text-amber-800 dark:text-purple-200 border border-amber-300/70 dark:border-purple-700/60"
                >
                  Mode Edit Aktif
                </span>
              </div>

              <button
                v-if="editingTutorialId"
                type="button"
                @click="cancelEditTutorial"
                class="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 hover:border-crimson-500/50 transition-colors shrink-0"
              >
                <X class="w-3.5 h-3.5" />
                <span>Batal Edit</span>
              </button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div class="space-y-1.5">
                <label for="tut-title" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">Judul Panduan</label>
                <input id="tut-title" v-model="tutorialForm.title" required placeholder="Contoh: Cara Ganti Email Moonton Aman" :class="inputClasses" />
              </div>
              <div class="space-y-1.5">
                <label for="tut-cat" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">Kategori / Game</label>
                <input id="tut-cat" v-model="tutorialForm.game_category" required placeholder="Mobile Legends / Umum" :class="inputClasses" />
              </div>
              <div class="space-y-1.5">
                <label for="tut-url" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">Link Video (YouTube / TikTok / MP4)</label>
                <input id="tut-url" v-model="tutorialForm.video_url" type="url" required placeholder="https://youtu.be..." :class="inputClasses" />
              </div>
            </div>

            <div class="space-y-1.5">
              <label for="tut-desc" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">Catatan Singkat (Opsional)</label>
              <textarea id="tut-desc" v-model="tutorialForm.description" rows="2" placeholder="Langkah singkat yang perlu diperhatikan pembeli..." :class="inputClasses" />
            </div>

            <div class="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                :disabled="loadingTutorial"
                class="w-full sm:w-auto px-8 py-3 rounded-full text-sm font-semibold text-white bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 shadow-sm shadow-crimson-500/20 transition-all duration-200 disabled:opacity-50"
              >
                {{ loadingTutorial ? 'Menyimpan...' : (editingTutorialId ? 'Simpan Perubahan' : 'Simpan Video Tutorial') }}
              </button>
              <button
                v-if="editingTutorialId"
                type="button"
                @click="cancelEditTutorial"
                class="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-6 py-3 rounded-full text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 hover:border-crimson-500/50 transition-colors"
              >
                <X class="w-4 h-4" />
                <span>Batal Edit</span>
              </button>
            </div>
          </form>

          <section class="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 space-y-5">
            <div class="flex items-center justify-between">
              <h2 class="text-lg font-bold text-slate-900 dark:text-slate-50">Daftar Video Tutorial</h2>
              <span class="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                {{ tutorials.length }} video
              </span>
            </div>

            <div class="divide-y divide-slate-200/80 dark:divide-purple-900/30">
              <div
                v-for="tut in tutorials"
                :key="tut.id"
                class="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-2 -mx-2 rounded-2xl transition-colors"
                :class="editingTutorialId === tut.id ? 'bg-amber-50/70 dark:bg-purple-950/35 ring-1 ring-amber-400/40 dark:ring-purple-500/40' : ''"
              >
                <div class="space-y-1 min-w-0">
                  <span class="inline-block px-2.5 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200 text-[11px] font-semibold">
                    {{ tut.game_category }}
                  </span>
                  <h3 class="text-sm font-bold text-slate-900 dark:text-slate-50 truncate">{{ tut.title }}</h3>
                  <p class="text-xs text-slate-500 dark:text-slate-400 truncate">{{ tut.video_url }}</p>
                </div>

                <div class="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    @click="startEditTutorial(tut)"
                    class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 hover:border-crimson-500/50 transition-colors"
                  >
                    <Pencil class="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  <template v-if="pendingDeleteTutorialId === tut.id">
                    <button
                      type="button"
                      @click="confirmDeleteTutorial(tut.id)"
                      class="px-3.5 py-2 rounded-full text-xs font-semibold bg-crimson-600 text-white hover:bg-crimson-700"
                    >
                      Konfirmasi Hapus
                    </button>
                    <button
                      type="button"
                      @click="pendingDeleteTutorialId = null"
                      class="px-3 py-2 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    >
                      Batal
                    </button>
                  </template>
                  <button
                    v-else
                    type="button"
                    @click="pendingDeleteTutorialId = tut.id"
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

        <!-- TAB 4: SOSMED OWNER -->
        <div v-else-if="activeTab === 'socials'" class="space-y-8">
          <form
            @submit.prevent="handleSaveSocial"
            class="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border shadow-sm dark:shadow-none space-y-6 transition-all duration-200"
            :class="editingSocialId
              ? 'border-amber-400/80 dark:border-purple-500/70 ring-1 ring-amber-400/25 dark:ring-purple-500/25'
              : 'border-slate-200/80 dark:border-purple-900/40'"
          >
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-purple-900/30">
              <div class="flex flex-wrap items-center gap-2.5 min-w-0">
                <Pencil v-if="editingSocialId" class="w-5 h-5 text-amber-600 dark:text-purple-400 shrink-0" />
                <Share2 v-else class="w-5 h-5 text-crimson-600 dark:text-crimson-400 shrink-0" />
                <h2 class="text-lg font-bold text-slate-900 dark:text-slate-50 truncate">
                  {{ editingSocialId ? `Edit Data ${editingSocialName || socialForm.username}` : 'Tambah Sosmed Owner' }}
                </h2>
                <span
                  v-if="editingSocialId"
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 dark:bg-purple-950/90 text-amber-800 dark:text-purple-200 border border-amber-300/70 dark:border-purple-700/60"
                >
                  Mode Edit Aktif
                </span>
              </div>

              <button
                v-if="editingSocialId"
                type="button"
                @click="cancelEditSocial"
                class="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 hover:border-crimson-500/50 transition-colors shrink-0"
              >
                <X class="w-3.5 h-3.5" />
                <span>Batal Edit</span>
              </button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div class="space-y-1.5">
                <label for="soc-platform" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">Platform</label>
                <select id="soc-platform" v-model="socialForm.platform" :class="inputClasses">
                  <option>TikTok</option>
                  <option>YouTube</option>
                  <option>Instagram</option>
                  <option>Facebook</option>
                </select>
              </div>
              <div class="space-y-1.5">
                <label for="soc-usn" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">Username (Yang Ditampilkan)</label>
                <input id="soc-usn" v-model="socialForm.username" required placeholder="Contoh: @zenpoin.id" :class="inputClasses" />
              </div>
              <div class="space-y-1.5">
                <label for="soc-url" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">Link Profil Lengkap</label>
                <input id="soc-url" v-model="socialForm.profile_url" type="url" required placeholder="https://tiktok.com" :class="inputClasses" />
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                :disabled="loadingSocial"
                class="w-full sm:w-auto px-8 py-3 rounded-full text-sm font-semibold text-white bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 shadow-sm shadow-crimson-500/20 transition-all duration-200 disabled:opacity-50"
              >
                {{ loadingSocial ? 'Menyimpan...' : (editingSocialId ? 'Simpan Perubahan' : 'Simpan Sosmed') }}
              </button>
              <button
                v-if="editingSocialId"
                type="button"
                @click="cancelEditSocial"
                class="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-6 py-3 rounded-full text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 hover:border-crimson-500/50 transition-colors"
              >
                <X class="w-4 h-4" />
                <span>Batal Edit</span>
              </button>
            </div>
          </form>

          <section class="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 space-y-5">
            <div class="flex items-center justify-between">
              <h2 class="text-lg font-bold text-slate-900 dark:text-slate-50">Daftar Sosmed Owner</h2>
              <span class="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                {{ socials.length }} akun sosmed
              </span>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div
                v-for="soc in socials"
                :key="soc.id"
                class="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-950/60 border flex items-center justify-between gap-3 transition-colors"
                :class="editingSocialId === soc.id
                  ? 'border-amber-400/80 dark:border-purple-500/70 ring-1 ring-amber-400/20 dark:ring-purple-500/20'
                  : 'border-slate-200/80 dark:border-purple-900/40'"
              >
                <div class="min-w-0 space-y-0.5">
                  <span class="text-[11px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400">
                    {{ soc.platform }}
                  </span>
                  <h3 class="text-sm font-bold text-slate-900 dark:text-slate-50 truncate">{{ soc.username }}</h3>
                  <p class="text-xs text-slate-500 dark:text-slate-400 truncate">{{ soc.profile_url }}</p>
                </div>

                <div class="flex items-center gap-1.5 shrink-0">
                  <div v-if="pendingDeleteSocialId === soc.id" class="flex items-center gap-1.5">
                    <button
                      type="button"
                      @click="confirmDeleteSocial(soc.id)"
                      class="px-2.5 py-1.5 rounded-full text-xs font-semibold bg-crimson-600 text-white hover:bg-crimson-700"
                    >
                      Hapus
                    </button>
                    <button
                      type="button"
                      @click="pendingDeleteSocialId = null"
                      class="px-2.5 py-1.5 rounded-full text-xs font-medium bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                    >
                      Batal
                    </button>
                  </div>
                  <template v-else>
                    <button
                      type="button"
                      @click="startEditSocial(soc)"
                      :aria-label="`Edit sosmed ${soc.platform}`"
                      class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 hover:border-crimson-500/50 transition-colors"
                    >
                      <Pencil class="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      @click="pendingDeleteSocialId = soc.id"
                      :aria-label="`Hapus sosmed ${soc.platform}`"
                      class="w-9 h-9 rounded-full grid place-items-center text-slate-500 hover:text-crimson-600 hover:bg-crimson-50 dark:hover:bg-crimson-950/50 transition-colors"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </template>
                </div>
              </div>
            </div>
          </section>
        </div>

        <!-- TAB 5: FLASH SALE -->
        <div v-else-if="activeTab === 'flash-sale'" class="space-y-8">
          <form
            @submit.prevent="handleSaveFlashSale"
            class="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none space-y-6"
          >
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-purple-900/30">
              <div class="flex items-center gap-2.5">
                <Zap class="w-5 h-5 text-crimson-600 dark:text-crimson-400" />
                <h2 class="text-lg font-bold text-slate-900 dark:text-slate-50">Pengaturan Event Flash Sale</h2>
              </div>

              <!-- Live Status Preview -->
              <div
                class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border self-start sm:self-auto"
                :class="isFlashSaleLive
                  ? 'bg-crimson-600/15 border-crimson-500/40 text-crimson-600 dark:text-crimson-300'
                  : 'bg-slate-100 dark:bg-slate-800/80 border-slate-300/70 dark:border-slate-700 text-slate-600 dark:text-slate-300'"
              >
                <Clock class="w-3.5 h-3.5" />
                <span v-if="isFlashSaleLive" class="font-mono tabular-nums">LIVE · {{ flashSaleCountdown }}</span>
                <span v-else>Tidak Aktif / Berakhir</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div class="space-y-1.5">
                <label for="fs-title" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Judul Event Flash Sale
                </label>
                <input
                  id="fs-title"
                  v-model="flashSaleForm.title"
                  required
                  placeholder="Contoh: Flash Sale Weekend Special"
                  :class="inputClasses"
                />
              </div>

              <div class="space-y-1.5">
                <label for="fs-end-time" class="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Tanggal &amp; Jam Berakhir
                </label>
                <input
                  id="fs-end-time"
                  v-model="flashSaleForm.end_time_local"
                  type="datetime-local"
                  required
                  :class="inputClasses"
                />
              </div>
            </div>

            <!-- Toggle Aktifkan / Nonaktifkan Flash Sale -->
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/80 dark:border-purple-900/40">
              <div class="space-y-0.5">
                <p class="text-sm font-bold text-slate-900 dark:text-slate-50">
                  Aktifkan / Nonaktifkan Flash Sale
                </p>
                <p class="text-xs text-slate-600 dark:text-slate-400">
                  Saat aktif dan waktu belum habis, badge hitung mundur muncul otomatis di Navbar, Beranda, dan halaman Flash Sale.
                </p>
              </div>

              <button
                type="button"
                role="switch"
                :aria-checked="flashSaleForm.is_active"
                @click="flashSaleForm.is_active = !flashSaleForm.is_active"
                class="relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-crimson-500/40"
                :class="flashSaleForm.is_active ? 'bg-crimson-600' : 'bg-slate-300 dark:bg-slate-700'"
              >
                <span class="sr-only">Aktifkan Flash Sale</span>
                <span
                  class="inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200"
                  :class="flashSaleForm.is_active ? 'translate-x-6' : 'translate-x-1'"
                />
              </button>
            </div>

            <div class="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                :disabled="loadingFlashSale"
                class="w-full sm:w-auto px-8 py-3 rounded-full text-sm font-semibold text-white bg-crimson-600 hover:bg-crimson-700 dark:hover:bg-crimson-500 shadow-sm shadow-crimson-500/20 dark:shadow-[0_0_20px_rgba(225,29,72,0.35)] transition-all duration-200 disabled:opacity-50"
              >
                {{ loadingFlashSale ? 'Menyimpan...' : 'Simpan Pengaturan Flash Sale' }}
              </button>
              <NuxtLink
                to="/flash-sale"
                class="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-purple-950/70 border border-slate-200/80 dark:border-purple-900/50 hover:border-crimson-500/50 transition-colors"
              >
                <span>Buka Halaman Flash Sale</span>
              </NuxtLink>
            </div>
          </form>

          <!-- Daftar Akun yang Sedang Masuk Flash Sale -->
          <section class="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-purple-900/40 shadow-sm dark:shadow-none space-y-5">
            <div class="flex items-center justify-between gap-4">
              <div class="space-y-0.5">
                <h2 class="text-lg font-bold text-slate-900 dark:text-slate-50">Akun dalam Flash Sale</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400">
                  Tambahkan akun baru ke Flash Sale melalui tab Stok Akun dengan mencentang opsi Masukkan ke Flash Sale.
                </p>
              </div>
              <span class="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                {{ flashSaleTaggedAccounts.length }} akun
              </span>
            </div>

            <div v-if="flashSaleTaggedAccounts.length" class="divide-y divide-slate-200/80 dark:divide-purple-900/30">
              <div
                v-for="item in flashSaleTaggedAccounts"
                :key="`fs-${item.id}`"
                class="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div class="flex items-center gap-4 min-w-0">
                  <div class="w-12 aspect-[9/16] rounded-xl overflow-hidden bg-slate-950 shrink-0 grid place-items-center border border-slate-200/60 dark:border-purple-900/40">
                    <img
                      v-if="item.cover_image"
                      :src="item.cover_image"
                      :alt="item.title"
                      loading="lazy"
                      decoding="async"
                      class="w-full h-full object-contain bg-slate-950"
                    />
                    <ImageIcon v-else class="w-4 h-4 text-slate-400" />
                  </div>
                  <div class="min-w-0 space-y-0.5">
                    <p class="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                      {{ item.code }} · {{ getAccountGameName(item) }}
                    </p>
                    <h3 class="text-sm font-bold text-slate-900 dark:text-slate-50 truncate">
                      {{ item.title }}
                    </h3>
                    <p class="text-xs tabular-nums flex flex-wrap items-center gap-2">
                      <span class="line-through text-slate-400">{{ formatRupiah(item.price) }}</span>
                      <span class="font-bold text-crimson-600 dark:text-crimson-400">
                        {{ formatRupiah(item.flash_sale_price || item.promo_price || item.price) }}
                      </span>
                      <span
                        class="text-[11px] font-semibold"
                        :class="item.status === 'sold' ? 'text-slate-500' : 'text-emerald-600 dark:text-emerald-400'"
                      >
                        {{ item.status === 'sold' ? 'SOLD OUT' : 'Tersedia' }}
                      </span>
                    </p>
                  </div>
                </div>

                <div class="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
                  <button
                    type="button"
                    @click="startEditAccount(item)"
                    class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 hover:border-crimson-500/50 transition-colors"
                  >
                    <Pencil class="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    @click="removeFromFlashSale(item.id)"
                    class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-crimson-600 dark:text-crimson-400 bg-crimson-50 dark:bg-crimson-950/40 border border-crimson-200 dark:border-crimson-800/50 hover:bg-crimson-100 dark:hover:bg-crimson-950/70 transition-colors"
                  >
                    <X class="w-3.5 h-3.5" />
                    <span>Keluarkan</span>
                  </button>
                </div>
              </div>
            </div>

            <div v-else class="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Belum ada akun yang ditandai untuk Flash Sale saat ini.
            </div>
          </section>
        </div>
      </div>
    </div>
  </template>
