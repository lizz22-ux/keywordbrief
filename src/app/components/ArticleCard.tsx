import { ExternalLink, Calendar } from 'lucide-react';

interface ArticleCardProps {
  title: string;
  url: string;
  publishDate: string;
  source: string;
}

export function ArticleCard({ title, url, publishDate, source }: ArticleCardProps) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="block bg-card rounded-lg border border-border p-5 shadow-sm hover:shadow-md transition-shadow group"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <h4 className="flex-1 line-clamp-2 group-hover:text-primary transition-colors">
          {title}
        </h4>
        <ExternalLink className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1" />
      </div>

      <div className="flex items-center gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <Calendar className="w-4 h-4" />
          <span>{publishDate}</span>
        </div>
        <span className="text-primary">{source}</span>
      </div>
    </a>
  );
}
