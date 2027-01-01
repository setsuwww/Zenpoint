import { createClient } from '@supabase/supabase-js'
import accountsData from '~/data/accounts.json'
import gamesData from '~/data/games.json'

export interface GameRow {
  id: string
  name: string
  icon_url: string
  created_at: string
}

export interface JoinedGame {
  id: string
  name: string
  icon_url: string
}

export interface AccountRow {
  id: string
  code: string
  title: string
  account_id: string
  game_id: string
  games?: JoinedGame | null
  cover_image: string
  price: number
  is_promo: boolean
  promo_price: number | null
  promo_label: string | null
  is_flash_sale: boolean
  flash_sale_price: number | null
  is_best: boolean
  status: string
  sold_date: string | null
  description: string
  created_at: string
}

export interface FlashSaleSettingsRow {
  id: string
  is_active: boolean
  title: string
  end_time: string
  updated_at: string
}

let client: ReturnType<typeof createClient> | any | null = null
let warnedMissingSupabase = false

const seedGames = (): GameRow[] =>
  (gamesData as Array<Record<string, any>>).map(item => ({
    id: item.id,
    name: item.name,
    icon_url: item.icon_url,
    created_at: item.created_at || new Date().toISOString(),
  }))

const seedAccounts = (games: GameRow[]): AccountRow[] => {
  const idByName = new Map(games.map(g => [g.name.toLowerCase(), g.id]))

  return (accountsData as Array<Record<string, any>>).map((item, idx) => {
    const gameId =
      item.game_id ||
      item.gameId ||
      idByName.get(String(item.game || '').toLowerCase()) ||
      games[0]?.id ||
      ''

    return {
      id: item.id,
      code: item.id,
      title: item.title,
      account_id: item.accountId,
      game_id: gameId,
      cover_image: item.coverImage,
      price: item.price,
      is_promo: Boolean(item.isPromo),
      promo_price: item.promoPrice ?? null,
      promo_label: item.promoLabel || null,
      is_flash_sale: Boolean(item.isFlashSale),
      flash_sale_price: item.flashSalePrice ?? null,
      is_best: Boolean(item.isBestAccount),
      status: item.status || 'available',
      sold_date: item.soldDate || null,
      description: item.description || '',
      created_at: new Date(Date.now() - idx * 60000).toISOString(),
    }
  })
}

const seedFlashSaleSettings = (): FlashSaleSettingsRow[] => {
  const defaultEnd = new Date(Date.now() + 18 * 60 * 60 * 1000).toISOString()
  return [
    {
      id: 'default',
      is_active: true,
      title: 'Flash Sale Akun Sultan Spesial',
      end_time: defaultEnd,
      updated_at: new Date().toISOString(),
    },
  ]
}

const createMockSupabase = () => {
  const initialGames = seedGames()
  const tables: Record<string, Array<Record<string, any>>> = {
    games: initialGames,
    accounts: seedAccounts(initialGames),
    flash_sale_settings: seedFlashSaleSettings(),
    tutorials: [],
    socials: [],
  }

  const uploadedPreviews = new Map<string, string>()
  const authListeners = new Set<(event: string, session: any) => void>()

  const getRows = (table: string) => {
    if (!tables[table]) tables[table] = []
    return tables[table]
  }

  const attachGamesJoin = (row: Record<string, any>) => {
    const game = getRows('games').find(g => g.id === row.game_id)
    return {
      ...row,
      games: game
        ? { id: game.id, name: game.name, icon_url: game.icon_url }
        : null,
    }
  }

  const buildSelect = (table: string, columns = '*') => {
    const filters: Array<(row: Record<string, any>) => boolean> = []
    let orderCol: string | null = null
    let orderAsc = true
    const wantsGamesJoin = table === 'accounts' && /games\s*\(/.test(columns)

    const run = async () => {
      let result = getRows(table).filter(row => filters.every(fn => fn(row)))
      if (orderCol) {
        result = [...result].sort((a, b) => {
          const av = String(a[orderCol!] ?? '')
          const bv = String(b[orderCol!] ?? '')
          return orderAsc ? av.localeCompare(bv) : bv.localeCompare(av)
        })
      }
      if (wantsGamesJoin) {
        result = result.map(attachGamesJoin)
      }
      return { data: result, error: null }
    }

    const query: any = {
      eq(col: string, val: any) {
        filters.push(row => row[col] === val)
        return query
      },
      order(col: string, opts?: { ascending?: boolean }) {
        orderCol = col
        orderAsc = opts?.ascending !== false
        return query
      },
      async maybeSingle() {
        const res = await run()
        return { data: res.data[0] ?? null, error: null }
      },
      async single() {
        const res = await run()
        return { data: res.data[0] ?? null, error: null }
      },
      then(resolve: any, reject: any) {
        return run().then(resolve, reject)
      },
    }
    return query
  }

  return {
    from(table: string) {
      return {
        select(columns = '*') {
          return buildSelect(table, columns)
        },
        async insert(payload: Record<string, any>) {
          const rows = getRows(table)
          if (table === 'games') {
            const next: GameRow = {
              id: payload.id || `game-${Date.now()}`,
              name: String(payload.name || '').trim(),
              icon_url: String(payload.icon_url || ''),
              created_at: new Date().toISOString(),
            }
            rows.unshift(next)
            return { data: next, error: null }
          }

          if (table === 'flash_sale_settings') {
            const next: FlashSaleSettingsRow = {
              id: payload.id || 'default',
              is_active: Boolean(payload.is_active),
              title: String(payload.title || 'Flash Sale Spesial'),
              end_time: String(payload.end_time || new Date().toISOString()),
              updated_at: new Date().toISOString(),
            }
            rows.unshift(next)
            return { data: next, error: null }
          }

          if (table === 'tutorials' || table === 'socials') {
            const next = {
              id: payload.id || `${table}-${Date.now()}`,
              ...payload,
              created_at: new Date().toISOString(),
            }
            rows.unshift(next)
            return { data: next, error: null }
          }

          const next: AccountRow = {
            id: payload.id || `acc-${Date.now()}`,
            code: payload.code || '',
            title: payload.title || '',
            account_id: payload.account_id || '',
            game_id: String(payload.game_id || ''),
            cover_image: payload.cover_image || '',
            price: Number(payload.price || 0),
            is_promo: Boolean(payload.is_promo),
            promo_price: payload.promo_price ?? null,
            promo_label: payload.promo_label ?? null,
            is_flash_sale: Boolean(payload.is_flash_sale),
            flash_sale_price: payload.flash_sale_price ?? null,
            is_best: Boolean(payload.is_best),
            status: payload.status || 'available',
            sold_date: payload.sold_date ?? null,
            description: payload.description || '',
            created_at: new Date().toISOString(),
          }
          rows.unshift(next)
          return { data: attachGamesJoin(next), error: null }
        },
        async upsert(payload: Record<string, any>) {
          const rows = getRows(table)
          const id = payload.id || 'default'
          const existing = rows.find(r => r.id === id)
          if (existing) {
            Object.assign(existing, payload, { updated_at: new Date().toISOString() })
            return { data: existing, error: null }
          }
          const created = {
            ...payload,
            id,
            updated_at: new Date().toISOString(),
          }
          rows.push(created)
          return { data: created, error: null }
        },
        update(patch: Record<string, any>) {
          return {
            async eq(col: string, val: any) {
              getRows(table).forEach((row) => {
                if (row[col] === val) Object.assign(row, patch)
              })
              return { data: null, error: null }
            },
          }
        },
        delete() {
          return {
            async eq(col: string, val: any) {
              const rows = getRows(table)
              const idx = rows.findIndex(row => row[col] === val)
              if (idx !== -1) rows.splice(idx, 1)
              return { data: null, error: null }
            },
          }
        },
      }
    },
    storage: {
      from(bucket: string) {
        return {
          async upload(path: string, file?: File) {
            if (import.meta.client && file instanceof File) {
              uploadedPreviews.set(`${bucket}/${path}`, URL.createObjectURL(file))
            }
            return { data: { path }, error: null }
          },
          getPublicUrl(path: string) {
            const localPreview = uploadedPreviews.get(`${bucket}/${path}`)
            return {
              data: {
                publicUrl: localPreview || `/images/${bucket}/${path}`,
              },
            }
          },
        }
      },
    },
    auth: {
      async getUser() {
        return { data: { user: null }, error: null }
      },
      onAuthStateChange(cb: (event: string, session: any) => void) {
        authListeners.add(cb)
        return {
          data: {
            subscription: {
              unsubscribe: () => authListeners.delete(cb),
            },
          },
        }
      },
      async signInWithPassword() {
        return {
          data: { user: null, session: null },
          error: new Error('Supabase belum dikonfigurasi. Atur SUPABASE_URL dan SUPABASE_KEY pada environment.'),
        }
      },
      async signOut() {
        authListeners.forEach(cb => cb('SIGNED_OUT', null))
        return { error: null }
      },
    },
  }
}

export const useSupabase = () => {
  const config = useRuntimeConfig()
  if (!client) {
    const supabaseUrl = config.public.supabaseUrl as string | undefined
    const supabaseKey = config.public.supabaseKey as string | undefined

    if (supabaseUrl && supabaseKey) {
      client = createClient(supabaseUrl, supabaseKey)
    } else {
      if (!warnedMissingSupabase) {
        console.warn('[AI Studio] SUPABASE_URL/SUPABASE_KEY not set — using relational local sample data for games, accounts, and flash_sale_settings')
        warnedMissingSupabase = true
      }
      client = createMockSupabase()
    }
  }
  return client
}

export const useAuthUser = () => {
  const user = useState<any>('supabase-user', () => null)
  const supabase = useSupabase()

  if (import.meta.client && !user.value) {
    supabase.auth.getUser().then(({ data }: any) => {
      user.value = data?.user ?? null
    })
    supabase.auth.onAuthStateChange((_event: any, session: any) => {
      user.value = session?.user ?? null
    })
  }

  return user
}
