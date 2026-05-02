import { useCallback, useEffect, useState } from 'react';
import { Sidebar, type RecentSearchRow } from './components/Sidebar';
import { MobileHeader } from './components/MobileHeader';
import { SearchBar } from './components/SearchBar';
import { SummaryCard } from './components/SummaryCard';
import { RelatedKeywords } from './components/RelatedKeywords';
import { ArticleCard } from './components/ArticleCard';
import { Newspaper } from 'lucide-react';
import {
  buildSummaryFromNews,
  dedupeTimelineArticles,
  fetchNaverNews,
  guessRelatedKeywords,
  newsItemsToArticles,
} from '@/lib/naverNews';
import { persistSearchResult } from '@/lib/persistSearch';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabaseClient';
import { useAuth } from '@/auth/AuthContext';
import { AuthForm } from './components/AuthForm';

interface Article {
  title: string;
  url: string;
  publishDate: string;
  source: string;
}

function Dashboard() {
  const { user, signOut } = useAuth();
  const [searchResults, setSearchResults] = useState<{
    keyword: string;
    summary: string;
    relatedKeywords: string[];
    articles: Article[];
  } | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [recentSearches, setRecentSearches] = useState<RecentSearchRow[]>([]);
  const [statsRefreshKey, setStatsRefreshKey] = useState(0);

  const companyDomain = user?.email?.split('@')[1]?.toLowerCase() ?? null;

  const loadFavorites = useCallback(async () => {
    if (!user) return;
    const { data } = await getSupabase()
      .from('favorite_keywords')
      .select('keyword')
      .eq('user_id', user.id);
    if (data) setFavorites(new Set(data.map((r) => r.keyword)));
  }, [user]);

  const loadRecentSearches = useCallback(async () => {
    if (!user) return;
    const { data } = await getSupabase()
      .from('searches')
      .select('keyword, created_at')
      .order('created_at', { ascending: false })
      .limit(25);
    if (data) setRecentSearches(data as RecentSearchRow[]);
  }, [user]);

  useEffect(() => {
    void loadFavorites();
    void loadRecentSearches();
  }, [loadFavorites, loadRecentSearches]);

  const toggleFavorite = async (keyword: string) => {
    if (!user) return;
    const supabase = getSupabase();
    const next = new Set(favorites);
    if (next.has(keyword)) {
      next.delete(keyword);
      await supabase.from('favorite_keywords').delete().eq('user_id', user.id).eq('keyword', keyword);
    } else {
      next.add(keyword);
      await supabase.from('favorite_keywords').insert({ user_id: user.id, keyword });
    }
    setFavorites(next);
  };

  const handleSearch = async (keyword: string, startDate: string, endDate: string) => {
    setSearchError(null);
    setIsSearching(true);
    try {
      const data = await fetchNaverNews(keyword, {
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        display: 20,
      });
      const items = data.items ?? [];
      const articles = dedupeTimelineArticles(newsItemsToArticles(items), 2);
      const summary = buildSummaryFromNews(keyword, items);
      const relatedKeywords = guessRelatedKeywords(items);
      setSearchResults({
        keyword,
        summary,
        relatedKeywords,
        articles,
      });

      if (user) {
        await persistSearchResult(getSupabase(), user.id, {
          keyword,
          dateRangeStart: startDate || null,
          dateRangeEnd: endDate || null,
          summary,
          relatedKeywords,
          articles,
        });
        await loadRecentSearches();
        setStatsRefreshKey((k) => k + 1);
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : '검색 중 오류가 발생했습니다.';
      setSearchError(message);
      setSearchResults(null);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <Sidebar
        email={user?.email ?? null}
        companyDomain={companyDomain}
        onSignOut={() => void signOut()}
        recentSearches={recentSearches}
        statsRefreshKey={statsRefreshKey}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <MobileHeader
          email={user?.email ?? null}
          companyDomain={companyDomain}
          onSignOut={() => void signOut()}
        />

        <main className="flex-1 overflow-auto">
          <div className="container mx-auto px-4 py-8 max-w-7xl">
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-2">
                <Newspaper className="w-8 h-8 text-primary" />
                <h2 className="text-primary">뉴스 키워드 간편 검색</h2>
              </div>
              <p className="text-muted-foreground">
                키워드를 입력하고 검색 기간을 설정하여 관련 뉴스를 확인하세요 (네이버 뉴스 검색 API)
              </p>
            </div>

            <SearchBar onSearch={handleSearch} isSearching={isSearching} />

            {searchError && (
              <div
                className="mb-6 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                role="alert"
              >
                {searchError}
                <p className="mt-2 text-muted-foreground text-xs">
                  네이버 API: 프로젝트 루트의 .env.local에 NAVER_CLIENT_ID, NAVER_CLIENT_SECRET을 넣은 뒤 개발
                  서버를 다시 실행해 주세요.
                </p>
              </div>
            )}

            {searchResults && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2">
                    <SummaryCard summary={searchResults.summary} />
                  </div>
                  <div>
                    <RelatedKeywords
                      keywords={searchResults.relatedKeywords}
                      favoriteKeywords={favorites}
                      onToggleFavorite={(kw) => void toggleFavorite(kw)}
                    />
                  </div>
                </div>

                <div>
                  <h3 className="mb-4 text-primary">최신 이슈 타임라인</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                    {searchResults.articles.map((article, index) => (
                      <ArticleCard
                        key={`${article.url}-${index}`}
                        title={article.title}
                        url={article.url}
                        publishDate={article.publishDate}
                        source={article.source}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {!searchResults && !searchError && (
              <div className="text-center py-20">
                <Newspaper className="w-16 h-16 text-muted mx-auto mb-4" />
                <p className="text-muted-foreground">검색을 시작하려면 위의 검색창에 키워드를 입력하세요</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const { session, loading } = useAuth();

  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 text-center text-muted-foreground">
        <p>
          <code className="text-foreground">.env.local</code>에{' '}
          <code className="text-foreground">VITE_SUPABASE_URL</code>,{' '}
          <code className="text-foreground">VITE_SUPABASE_ANON_KEY</code>를 설정한 뒤 개발 서버를 다시 시작하세요.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">세션 확인 중…</div>
    );
  }

  if (!session) {
    return <AuthForm />;
  }

  return <Dashboard />;
}
