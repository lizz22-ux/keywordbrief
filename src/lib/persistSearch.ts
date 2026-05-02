import type { SupabaseClient } from '@supabase/supabase-js'

export type PersistableArticle = {
  title: string
  url: string
  publishDate: string
  source: string
}

/** 검색 1회를 searches → article_clusters(1개) → articles 로 저장 (RLS: 본인만) */
export async function persistSearchResult(
  client: SupabaseClient,
  userId: string,
  params: {
    keyword: string
    dateRangeStart: string | null
    dateRangeEnd: string | null
    summary: string
    relatedKeywords: string[]
    articles: PersistableArticle[]
  },
): Promise<void> {
  const { data: searchRow, error: e1 } = await client
    .from('searches')
    .insert({
      user_id: userId,
      keyword: params.keyword,
      date_range_start: params.dateRangeStart || null,
      date_range_end: params.dateRangeEnd || null,
    })
    .select('search_id')
    .single()

  if (e1 || !searchRow) {
    console.warn('[persistSearch] searches', e1)
    return
  }

  const { data: clusterRow, error: e2 } = await client
    .from('article_clusters')
    .insert({
      search_id: searchRow.search_id,
      title: `${params.keyword} — 검색 타임라인`,
      summary: params.summary.slice(0, 8000),
      publish_date: new Date().toISOString().slice(0, 10),
      related_words: params.relatedKeywords.slice(0, 10),
      order_index: 1,
    })
    .select('cluster_id')
    .single()

  if (e2 || !clusterRow) {
    console.warn('[persistSearch] article_clusters', e2)
    return
  }

  const articleRows = params.articles.map((a) => ({
    cluster_id: clusterRow.cluster_id,
    title: a.title,
    url: a.url,
    publish_date: a.publishDate,
    summary: null as string | null,
    content: a.source ? `출처: ${a.source}` : null,
  }))

  const { error: e3 } = await client.from('articles').insert(articleRows)
  if (e3) console.warn('[persistSearch] articles', e3)
}
