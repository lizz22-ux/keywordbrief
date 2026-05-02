export interface NaverNewsItem {
  title: string
  originallink: string
  link: string
  description: string
  pubDate: string
}

export interface NaverNewsResponse {
  lastBuildDate?: string
  total?: number
  start?: number
  display?: number
  items?: NaverNewsItem[]
  errorMessage?: string
  errorCode?: string
}

function stripHtml(html: string): string {
  const div = document.createElement('div')
  div.innerHTML = html
  return (div.textContent || div.innerText || '').trim()
}

function formatPubDate(pubDate: string): string {
  const d = new Date(pubDate)
  if (Number.isNaN(d.getTime())) return pubDate.slice(0, 10)
  return d.toISOString().slice(0, 10)
}

function inDateRange(isoDate: string, start?: string, end?: string): boolean {
  if (!start && !end) return true
  const t = new Date(isoDate).getTime()
  if (start) {
    const s = new Date(start + 'T00:00:00').getTime()
    if (t < s) return false
  }
  if (end) {
    const e = new Date(end + 'T23:59:59.999').getTime()
    if (t > e) return false
  }
  return true
}

const API_BASE = '/api/naver/v1/search/news.json'

export async function fetchNaverNews(
  query: string,
  options: { startDate?: string; endDate?: string; display?: number } = {},
): Promise<NaverNewsResponse> {
  const display = Math.min(Math.max(options.display ?? 20, 1), 100)
  const params = new URLSearchParams({
    query: query.trim(),
    display: String(display),
    sort: 'date',
  })
  const res = await fetch(`${API_BASE}?${params.toString()}`)
  let data: NaverNewsResponse = {}
  try {
    data = (await res.json()) as NaverNewsResponse
  } catch {
    throw new Error(`응답 파싱 실패 (HTTP ${res.status})`)
  }

  if (!res.ok) {
    const msg =
      data.errorMessage ||
      (typeof data === 'object' && 'message' in data
        ? String((data as { message?: string }).message)
        : '') ||
      `HTTP ${res.status}`
    throw new Error(msg)
  }

  if (data.errorCode && data.errorMessage) {
    throw new Error(data.errorMessage)
  }

  const items = data.items || []
  const start = options.startDate
  const end = options.endDate
  const filtered = items.filter((it) =>
    inDateRange(formatPubDate(it.pubDate), start, end),
  )

  return {
    ...data,
    items: filtered.length ? filtered : items,
    total: filtered.length ? filtered.length : data.total,
  }
}

export function newsItemsToArticles(items: NaverNewsItem[]) {
  return items.map((it) => ({
    title: stripHtml(it.title),
    url: it.originallink || it.link,
    publishDate: formatPubDate(it.pubDate),
    source: (() => {
      try {
        return new URL(it.originallink || it.link).hostname.replace(/^www\./, '')
      } catch {
        return '뉴스'
      }
    })(),
  }))
}

/** 헤드라인을 공백 기준 어절로 나눔 (앞뒤 구두점만 가볍게 제거) */
function headlineEojeols(title: string): string[] {
  return title
    .trim()
    .split(/\s+/)
    .map((w) =>
      w.replace(
        /^[,.\-·:;!?'"'"[\](){}「」『』…]+|[,.\-·:;!?'"'"[\](){}「」『』…]+$/g,
        '',
      ),
    )
    .filter((w) => w.length > 0)
}

/** 두 제목에서 공통으로 나오는 서로 다른 어절 개수 */
function sharedDistinctEojeolCount(a: string[], b: string[]): number {
  const sa = new Set(a)
  const sb = new Set(b)
  let n = 0
  for (const x of sa) {
    if (sb.has(x)) n++
  }
  return n
}

/**
 * 서로 다른 어절이 minShared개 이상 겹치는 기사끼리 한 묶음으로 보고,
 * 묶음당 원래 순서상 가장 앞선 기사 하나만 남기고 나머지는 타임라인에서 제외.
 * (A↔B, B↔C처럼 간접으로 이어진 경우도 같은 묶음)
 */
export function dedupeTimelineArticles<T extends { title: string }>(
  articles: T[],
  minShared = 2,
): T[] {
  const n = articles.length
  if (n <= 1) return articles

  const eojeols = articles.map((a) => headlineEojeols(a.title))
  const parent = Array.from({ length: n }, (_, i) => i)

  const find = (i: number): number => {
    if (parent[i] === i) return i
    parent[i] = find(parent[i])
    return parent[i]
  }

  const union = (a: number, b: number) => {
    const ra = find(a)
    const rb = find(b)
    if (ra === rb) return
    const root = Math.min(ra, rb)
    const child = Math.max(ra, rb)
    parent[child] = root
  }

  for (let i = 0; i < n; i++) {
    if (eojeols[i].length === 0) continue
    for (let j = i + 1; j < n; j++) {
      if (eojeols[j].length === 0) continue
      if (sharedDistinctEojeolCount(eojeols[i], eojeols[j]) >= minShared) {
        union(i, j)
      }
    }
  }

  return articles.filter((_, i) => find(i) === i)
}

export function buildSummaryFromNews(keyword: string, items: NaverNewsItem[]): string {
  if (!items.length) {
    return `"${keyword}"에 대한 검색 결과가 없습니다. 키워드나 기간을 바꿔 보세요.`
  }
  const firstDesc = stripHtml(items[0].description || '')
  const preview = firstDesc.length > 200 ? `${firstDesc.slice(0, 200)}…` : firstDesc
  return `"${keyword}" 관련 뉴스 ${items.length}건을 불러왔습니다.\n\n대표 기사 요약: ${preview || '(요약 없음)'}`
}

export function guessRelatedKeywords(items: NaverNewsItem[], max = 5): string[] {
  const text = items.map((i) => stripHtml(i.title)).join(' ')
  const words = text
    .split(/[\s,.·'"“”‘’[\]()]+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2 && w.length <= 20)
  const freq = new Map<string, number>()
  for (const w of words) {
    freq.set(w, (freq.get(w) || 0) + 1)
  }
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([w]) => w)
}
