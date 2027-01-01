export const ACCOUNTS_WITH_GAME_SELECT = '*, games(id, name, icon_url)'

export const getAccountGameId = (account: { game_id?: string | null; games?: { id?: string } | null }) =>
  account?.game_id || account?.games?.id || ''

export const getAccountGameName = (account: { games?: { name?: string } | null }) =>
  account?.games?.name || 'Game Tidak Dikenal'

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
