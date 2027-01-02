export interface ZenpoinAdmin {
  id: 'admin-1' | 'admin-2'
  name: string
  shortLabel: string
  role: string
  schedule: string
  phone: string
  displayPhone: string
}

export const ZENPOIN_ADMINS: readonly [ZenpoinAdmin, ZenpoinAdmin] = [
  {
    id: 'admin-1',
    name: 'Admin 1',
    shortLabel: 'Admin 1',
    role: 'Transaksi & Rekber Siang',
    schedule: '07.00 – 18.00 WIB',
    phone: '6285692432479',
    displayPhone: '0856-9243-2479',
  },
  {
    id: 'admin-2',
    name: 'Admin 2',
    shortLabel: 'Admin 2',
    role: 'Transaksi & Rekber Malam',
    schedule: '18.00 – 04.00 WIB',
    phone: '+6289675055262',
    displayPhone: '0896-7505-5262',
  },
] as const

export const ADMIN_1 = ZENPOIN_ADMINS[0]
export const ADMIN_2 = ZENPOIN_ADMINS[1]

export const getWibTimeParts = (now: Date = new Date()) => {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
  const parts = formatter.formatToParts(now)
  const rawHour = parts.find(p => p.type === 'hour')?.value ?? '00'
  const minute = parts.find(p => p.type === 'minute')?.value ?? '00'
  const second = parts.find(p => p.type === 'second')?.value ?? '00'
  const hour = Number(rawHour) % 24
  const hh = String(hour).padStart(2, '0')

  return {
    hour,
    minute,
    second,
    formatted: `${hh}:${minute}:${second}`,
  }
}

export const getActiveAdminByWIB = (now: Date = new Date()) => {
  const { hour } = getWibTimeParts(now)
  const isAdmin1Online = hour >= 7 && hour < 18
  const isAdmin2Online = hour >= 18 || hour < 4

  const activeAdmin: ZenpoinAdmin | null = isAdmin1Online
    ? ADMIN_1
    : isAdmin2Online
      ? ADMIN_2
      : null

  return {
    activeAdmin,
    fallbackAdmin: activeAdmin || ADMIN_1,
    isAnyOnline: Boolean(activeAdmin),
    hourWib: hour,
    isAdmin1Online,
    isAdmin2Online,
  }
}

export const buildWhatsAppUrl = (phone: string, message: string) => {
  const cleanPhone = String(phone || ADMIN_1.phone).replace(/\D/g, '')
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`
}

export const buildAccountOrderMessage = (params: {
  game: string
  title: string
  code: string
  accountId: string
  formattedPrice: string
  priceLabel?: string
}) => {
  const priceText = params.priceLabel
    ? `${params.formattedPrice} ${params.priceLabel}`
    : params.formattedPrice

  return (
    `Halo Admin ZENPOIN, saya ingin membeli akun berikut:\n\n` +
    `- Game: ${params.game}\n` +
    `- Judul Akun: ${params.title}\n` +
    `- Kode Stok / ID: ${params.code} (${params.accountId})\n` +
    `- Harga: ${priceText}\n\n` +
    `Apakah akun ini masih tersedia untuk diproses?`
  )
}
