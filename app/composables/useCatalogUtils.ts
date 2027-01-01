export const ADMIN_WA = '6281401779390'
export const ADMIN_WA_DISPLAY = '081401779390'

export const GENRE_OPTIONS = [
  'MOBA',
  'FPS',
  'Battle Royale',
  'RPG',
  'Strategi',
  'Sandbox',
] as const

export const formatRupiah = (amount: number | string | null | undefined) => {
  const numeric = Number(amount || 0)
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(numeric)
}

export const getEffectivePrice = (account: {
  price?: number
  is_promo?: boolean
  promo_price?: number | null
  is_flash_sale?: boolean
  flash_sale_price?: number | null
}) => {
  if (account?.is_flash_sale && account?.flash_sale_price) {
    return Number(account.flash_sale_price)
  }
  if (account?.is_promo && account?.promo_price) {
    return Number(account.promo_price)
  }
  return Number(account?.price || 0)
}

export const calcDiscountPercent = (price: number, promoPrice: number | null | undefined) => {
  if (!price || !promoPrice || promoPrice >= price) return 0
  return Math.round(((price - promoPrice) / price) * 100)
}

export const buildWhatsAppUrl = (message: string) => {
  return `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(message)}`
}
