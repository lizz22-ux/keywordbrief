import { useEffect, useState } from 'react'
import { BarChart3 } from 'lucide-react'
import { getSupabase } from '@/lib/supabaseClient'

export type CompanyTeamStatsProps = {
  refreshKey?: number
}

export function CompanyTeamStats({ refreshKey = 0 }: CompanyTeamStatsProps) {
  const [rows, setRows] = useState<{ keyword: string; search_count: number; last_searched_at: string | null }[]>(
    [],
  )
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setError(null)
      const { data, error: e } = await getSupabase()
        .from('company_keyword_stats')
        .select('keyword, search_count, last_searched_at')
        .order('search_count', { ascending: false })
        .limit(20)
      if (cancelled) return
      if (e) {
        setError(e.message)
        setRows([])
        return
      }
      setRows(data ?? [])
    })()
    return () => {
      cancelled = true
    }
  }, [refreshKey])

  return (
    <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <BarChart3 className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-medium text-primary">회사 인기 검색어</h3>
      </div>
      <p className="text-xs text-muted-foreground mb-2">같은 이메일 도메인 팀원 집계(RLS)</p>
      {error && <p className="text-xs text-destructive">{error}</p>}
      {!error && rows.length === 0 && (
        <p className="text-xs text-muted-foreground">아직 집계 데이터가 없습니다. 검색을 실행해 보세요.</p>
      )}
      <ul className="space-y-1.5 max-h-48 overflow-y-auto text-sm">
        {rows.map((r) => (
          <li key={r.keyword} className="flex justify-between gap-2 border-b border-border/50 pb-1 last:border-0">
            <span className="truncate">{r.keyword}</span>
            <span className="shrink-0 text-muted-foreground">{r.search_count}회</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
