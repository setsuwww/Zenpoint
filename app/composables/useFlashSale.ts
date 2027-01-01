import type { FlashSaleSettingsRow } from '~/composables/useSupabase'

let sharedTimer: ReturnType<typeof setInterval> | null = null

export const useFlashSale = () => {
  const supabase = useSupabase()

  const settings = useState<FlashSaleSettingsRow | null>('flash-sale-settings', () => null)
  const nowMs = useState<number>('flash-sale-now-ms', () => 0)
  const isReady = useState<boolean>('flash-sale-ready', () => false)

  const startClock = () => {
    if (!import.meta.client) return
    nowMs.value = Date.now()
    isReady.value = true
    if (!sharedTimer) {
      sharedTimer = setInterval(() => {
        nowMs.value = Date.now()
      }, 1000)
    }
  }

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('flash_sale_settings')
        .select('*')
        .order('updated_at', { ascending: false })
      if (!error && Array.isArray(data) && data.length > 0) {
        settings.value = data[0] as FlashSaleSettingsRow
      } else if (!error) {
        settings.value = null
      }
    } catch {
      // Keep previous settings state on transient errors
    }
  }

  const saveSettings = async (payload: {
    is_active: boolean
    title: string
    end_time: string
  }) => {
    const id = settings.value?.id || 'default'
    const record = {
      id,
      is_active: Boolean(payload.is_active),
      title: payload.title.trim() || 'Flash Sale Spesial',
      end_time: payload.end_time,
      updated_at: new Date().toISOString(),
    }

    const { error } = await supabase.from('flash_sale_settings').upsert(record)
    if (error) return { error }

    settings.value = record
    if (import.meta.client) {
      nowMs.value = Date.now()
    }
    return { error: null }
  }

  const endMs = computed(() => {
    if (!settings.value?.end_time) return 0
    const parsed = new Date(settings.value.end_time).getTime()
    return Number.isFinite(parsed) ? parsed : 0
  })

  const remainingMs = computed(() => {
    if (!isReady.value || !endMs.value) return 0
    return Math.max(0, endMs.value - nowMs.value)
  })

  const isLive = computed(() => {
    if (!isReady.value || !settings.value?.is_active) return false
    return remainingMs.value > 0
  })

  const pad = (n: number) => String(n).padStart(2, '0')

  const timeParts = computed(() => {
    const totalSeconds = Math.floor(remainingMs.value / 1000)
    const days = Math.floor(totalSeconds / 86400)
    const hours = Math.floor((totalSeconds % 86400) / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60
    const totalHours = days * 24 + hours

    return {
      days: pad(days),
      hours: pad(hours),
      minutes: pad(minutes),
      seconds: pad(seconds),
      totalHours: pad(totalHours),
    }
  })

  const compactCountdown = computed(() => {
    const p = timeParts.value
    return `${p.totalHours} : ${p.minutes} : ${p.seconds}`
  })

  return {
    settings,
    isReady,
    isLive,
    remainingMs,
    timeParts,
    compactCountdown,
    startClock,
    fetchSettings,
    saveSettings,
  }
}
