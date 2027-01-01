import { createClient } from '@supabase/supabase-js'
import fallbackGames from '../../app/data/games.json'

interface SitemapEntry {
  loc: string
  lastmod: string
  changefreq: string
  priority: string
}

const escapeXml = (str: string) =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const siteUrl = String(
    config.public.siteUrl || process.env.SITE_URL || process.env.APP_URL || 'https://zenpoin.id'
  ).replace(/\/$/, '')

  const today = new Date().toISOString().split('T')[0]

  const staticEntries: SitemapEntry[] = [
    { loc: `${siteUrl}/`, lastmod: today, changefreq: 'daily', priority: '1.0' },
    { loc: `${siteUrl}/marketplace`, lastmod: today, changefreq: 'hourly', priority: '0.9' },
    { loc: `${siteUrl}/promo`, lastmod: today, changefreq: 'daily', priority: '0.85' },
    { loc: `${siteUrl}/flash-sale`, lastmod: today, changefreq: 'hourly', priority: '0.85' },
    { loc: `${siteUrl}/sold`, lastmod: today, changefreq: 'daily', priority: '0.7' },
    { loc: `${siteUrl}/amanin-akun`, lastmod: today, changefreq: 'weekly', priority: '0.75' },
    { loc: `${siteUrl}/sosmed`, lastmod: today, changefreq: 'weekly', priority: '0.65' },
  ]

  let gameRows: Array<{ id: string; created_at?: string | null }> = []

  const supabaseUrl = config.public.supabaseUrl as string | undefined
  const supabaseKey = config.public.supabaseKey as string | undefined

  if (supabaseUrl && supabaseKey) {
    try {
      const supabase = createClient(supabaseUrl, supabaseKey)
      const { data, error } = await supabase
        .from('games')
        .select('id, created_at')
        .order('created_at', { ascending: false })
      if (!error && Array.isArray(data) && data.length > 0) {
        gameRows = data
      }
    } catch {
      // Fallback to local seed list below
    }
  }

  if (gameRows.length === 0) {
    gameRows = (fallbackGames as Array<{ id: string; created_at?: string }>).map(g => ({
      id: g.id,
      created_at: g.created_at || today,
    }))
  }

  const gameEntries: SitemapEntry[] = gameRows
    .filter(g => g?.id)
    .map((g) => {
      const lastmodDate = g.created_at ? String(g.created_at).split('T')[0] : today
      return {
        loc: `${siteUrl}/marketplace?gameId=${encodeURIComponent(g.id)}`,
        lastmod: lastmodDate || today,
        changefreq: 'daily',
        priority: '0.8',
      }
    })

  const allEntries = [...staticEntries, ...gameEntries]

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    allEntries
      .map(
        entry =>
          `  <url>\n` +
          `    <loc>${escapeXml(entry.loc)}</loc>\n` +
          `    <lastmod>${escapeXml(entry.lastmod)}</lastmod>\n` +
          `    <changefreq>${escapeXml(entry.changefreq)}</changefreq>\n` +
          `    <priority>${escapeXml(entry.priority)}</priority>\n` +
          `  </url>`
      )
      .join('\n') +
    `\n</urlset>`

  setHeader(event, 'Content-Type', 'application/xml; charset=UTF-8')
  setHeader(event, 'Cache-Control', 'public, max-age=3600')
  return xml
})
