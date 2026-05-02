import { Building2, History, LogOut, Search, Settings, User } from 'lucide-react';
import { CompanyTeamStats } from './CompanyTeamStats';

export type RecentSearchRow = { keyword: string; created_at: string };

type SidebarProps = {
  email: string | null;
  companyDomain: string | null;
  onSignOut: () => void;
  recentSearches: RecentSearchRow[];
  statsRefreshKey: number;
};

export function Sidebar({ email, companyDomain, onSignOut, recentSearches, statsRefreshKey }: SidebarProps) {
  return (
    <aside className="hidden lg:flex flex-col w-72 bg-sidebar border-r border-sidebar-border h-screen sticky top-0 overflow-hidden">
      <div className="p-6 border-b border-sidebar-border shrink-0">
        <h1 className="text-primary">뉴스 키워드 검색</h1>
        {companyDomain && (
          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
            <Building2 className="w-3 h-3" />
            @{companyDomain}
          </p>
        )}
      </div>

      <nav className="flex-1 p-4 overflow-y-auto min-h-0 space-y-4">
        <ul className="space-y-2">
          <li>
            <button
              type="button"
              className="w-full flex items-center gap-3 px-4 py-3 rounded-md bg-primary text-primary-foreground"
            >
              <Search className="w-5 h-5" />
              <span>검색</span>
            </button>
          </li>
          <li>
            <div className="w-full flex items-center gap-3 px-4 py-2 rounded-md text-muted-foreground text-sm">
              <History className="w-5 h-5" />
              <span>검색 기록</span>
            </div>
            <ul className="mt-1 ml-2 max-h-36 overflow-y-auto text-xs border-l border-border pl-2 space-y-1">
              {recentSearches.length === 0 && (
                <li className="text-muted-foreground py-1">기록이 없습니다</li>
              )}
              {recentSearches.map((r, i) => (
                <li key={`${r.created_at}-${i}`} className="truncate text-foreground" title={r.keyword}>
                  {r.keyword}
                </li>
              ))}
            </ul>
          </li>
          <li>
            <button
              type="button"
              className="w-full flex items-center gap-3 px-4 py-3 rounded-md hover:bg-sidebar-accent transition-colors"
            >
              <Settings className="w-5 h-5" />
              <span>설정</span>
            </button>
          </li>
        </ul>

        <CompanyTeamStats refreshKey={statsRefreshKey} />
      </nav>

      <div className="p-4 border-t border-sidebar-border shrink-0 space-y-2">
        <div className="flex items-center gap-3 px-2 py-1 text-xs text-muted-foreground truncate" title={email ?? ''}>
          <User className="w-4 h-4 shrink-0" />
          <span className="truncate">{email ?? '사용자'}</span>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-md hover:bg-sidebar-accent transition-colors text-sm"
        >
          <LogOut className="w-5 h-5" />
          <span>로그아웃</span>
        </button>
      </div>
    </aside>
  );
}
