import { createClient } from '@supabase/supabase-js'
import accountsData from '~/data/accounts.json'
import gamesData from '~/data/games.json'

export interface GameRow {
  id: string
  name: string
  genre: string
  icon_url: string
  created_at: string
}

export interface AccountRow {
  id: string
  code: string
  title: string
  account_id: string
  game: string
  cover_image: string
  price: number
  is_promo: boolean
  promo_price: number | null
  promo_label: string | null
  is_best: boolean
  status: string
  sold_date: string | null
  description: string
  created_at: string
}

let client: ReturnType<typeof createClient> | any | null = null
let warnedMissingSupabase = false

const seedGames = (): GameRow[] =>
  (gamesData as Array<Record<string, any>>).map(item => ({
    id: item.id,
    name: item.name,
    genre: item.genre,
    icon_url: item.icon_url,
    created_at: item.created_at || new Date().toISOString(),
  }))

const seedAccounts = (): AccountRow[] =>
  (accountsData as Array<Record<string, any>>).map((item, idx) => ({
    id: item.id,
    code: item.id,
    title: item.title,
    account_id: item.accountId,
    game: item.game,
    cover_image: item.coverImage,
    price: item.price,
    is_promo: Boolean(item.isPromo),
    promo_price: item.promoPrice ?? null,
    promo_label: item.promoLabel || null,
    is_best: Boolean(item.isBestAccount),
    status: item.status || 'available',
    sold_date: item.soldDate || null,
    description: item.description || '',
    created_at: new Date(Date.now() - idx * 60000).toISOString(),
  }))

const createMockSupabase = () => {
  const tables: Record<string, Array<Record<string, any>>> = {
    games: seedGames(),
    accounts: seedAccounts(),
  }

  const uploadedPreviews = new Map<string, string>()
  const authListeners = new Set<(event: string, session: any) => void>()

  const getRows = (table: string) => {
    if (!tables[table]) tables[table] = []
    return tables[table]
  }

  const buildSelect = (table: string) => {
    const filters: Array<(row: Record<string, any>) => boolean> = []
    let orderCol: string | null = null
    let orderAsc = true

    const run = async () => {
      let result = getRows(table).filter(row => filters.every(fn => fn(row)))
      if (orderCol) {
        result = [...result].sort((a, b) => {
          const av = String(a[orderCol!] ?? '')
          const bv = String(b[orderCol!] ?? '')
          return orderAsc ? av.localeCompare(bv) : bv.localeCompare(av)
        })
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
      then(resolve: any, reject: any) {
        return run().then(resolve, reject)
      },
    }
    return query
  }

  return {
    from(table: string) {
      return {
        select() {
          return buildSelect(table)
        },
        async insert(payload: Record<string, any>) {
          const rows = getRows(table)
          if (table === 'games') {
            const next: GameRow = {
              id: payload.id || `game-${Date.now()}`,
              name: String(payload.name || '').trim(),
              genre: String(payload.genre || 'Lainnya').trim(),
              icon_url: String(payload.icon_url || ''),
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
            game: payload.game || '',
            cover_image: payload.cover_image || '',
            price: Number(payload.price || 0),
            is_promo: Boolean(payload.is_promo),
            promo_price: payload.promo_price ?? null,
            promo_label: payload.promo_label ?? null,
            is_best: Boolean(payload.is_best),
            status: payload.status || 'available',
            sold_date: payload.sold_date ?? null,
            description: payload.description || '',
            created_at: new Date().toISOString(),
          }
          rows.unshift(next)
          return { data: next, error: null }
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
          error: new Error('Supabase belum dikonfigurasi. Atur SUPABASE_URL dan SUPABASE_SECRET_KEY pada environment.'),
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
        console.warn('[AI Studio] SUPABASE_URL/SUPABASE_SECRET_KEY not set — using local sample data for games and accounts')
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
