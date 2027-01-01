import {
  ADMIN_1,
  ADMIN_2,
  getWibTimeParts,
} from '~/utils/whatsapp'

let sharedWibTimer: ReturnType<typeof setInterval> | null = null

export const useWibClock = () => {
  const currentTimeWib = useState<string>('zenpoin-wib-time', () => '--:--:--')
  const currentHourWib = useState<number | null>('zenpoin-wib-hour', () => null)
  const isClockReady = useState<boolean>('zenpoin-wib-ready', () => false)

  const syncClock = () => {
    const { hour, formatted } = getWibTimeParts(new Date())
    currentTimeWib.value = formatted
    currentHourWib.value = hour
    isClockReady.value = true
  }

  const startWibClock = () => {
    if (!import.meta.client) return
    syncClock()
    if (!sharedWibTimer) {
      sharedWibTimer = setInterval(syncClock, 1000)
    }
  }

  const isAdmin1Online = computed(() => {
    if (currentHourWib.value === null) return false
    return currentHourWib.value >= 7 && currentHourWib.value < 18
  })

  const isAdmin2Online = computed(() => {
    if (currentHourWib.value === null) return false
    return currentHourWib.value >= 18 || currentHourWib.value < 4
  })

  const activeAdmin = computed(() =>
    isAdmin1Online.value ? ADMIN_1 : isAdmin2Online.value ? ADMIN_2 : null
  )

  const fallbackAdmin = computed(() => activeAdmin.value || ADMIN_1)
  const isAnyOnline = computed(() => Boolean(activeAdmin.value))

  return {
    currentTimeWib,
    currentHourWib,
    isClockReady,
    activeAdmin,
    fallbackAdmin,
    isAnyOnline,
    isAdmin1Online,
    isAdmin2Online,
    startWibClock,
  }
}
