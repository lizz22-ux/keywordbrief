import { Star, Tag } from 'lucide-react';

interface RelatedKeywordsProps {
  keywords: string[];
  favoriteKeywords?: Set<string>;
  onToggleFavorite?: (keyword: string) => void;
}

export function RelatedKeywords({ keywords, favoriteKeywords, onToggleFavorite }: RelatedKeywordsProps) {
  return (
    <div className="bg-card rounded-lg border border-border p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <Tag className="w-5 h-5 text-primary" />
        <h3 className="text-primary">연관 키워드</h3>
      </div>
      <div className="flex flex-wrap gap-2">
        {keywords.map((keyword, index) => {
          const fav = favoriteKeywords?.has(keyword) ?? false;
          return (
            <span
              key={index}
              className="inline-flex items-center gap-1 px-3 py-2 bg-primary/10 text-primary rounded-md border border-primary/20"
            >
              {keyword}
              {onToggleFavorite && (
                <button
                  type="button"
                  aria-label={fav ? '즐겨찾기 해제' : '즐겨찾기 추가'}
                  className="p-0.5 rounded hover:bg-primary/20"
                  onClick={() => onToggleFavorite(keyword)}
                >
                  <Star className={`w-4 h-4 ${fav ? 'fill-amber-400 text-amber-500' : 'text-muted-foreground'}`} />
                </button>
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
}
