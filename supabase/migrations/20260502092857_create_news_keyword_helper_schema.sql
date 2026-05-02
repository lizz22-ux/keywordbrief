-- 뉴스기사 키워드 간편검색 도우미 ERD
-- Users → Searches → ArticleClusters → Articles (각 1:N)

CREATE TYPE user_role AS ENUM ('Admin', 'Member');

CREATE TABLE public.users (
  user_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  role user_role NOT NULL DEFAULT 'Member',
  email text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.searches (
  search_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users (user_id) ON DELETE CASCADE,
  keyword text NOT NULL,
  date_range_start date,
  date_range_end date,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_searches_user_id ON public.searches (user_id);
CREATE INDEX idx_searches_created_at ON public.searches (created_at DESC);

CREATE TABLE public.article_clusters (
  cluster_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  search_id uuid NOT NULL REFERENCES public.searches (search_id) ON DELETE CASCADE,
  title text NOT NULL,
  summary text NOT NULL,
  publish_date date,
  related_words text[] NOT NULL DEFAULT '{}',
  order_index smallint NOT NULL CHECK (order_index >= 1 AND order_index <= 5),
  UNIQUE (search_id, order_index)
);

CREATE INDEX idx_article_clusters_search_id ON public.article_clusters (search_id);

CREATE TABLE public.articles (
  article_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cluster_id uuid NOT NULL REFERENCES public.article_clusters (cluster_id) ON DELETE CASCADE,
  title text NOT NULL,
  url text NOT NULL,
  publish_date date,
  summary text,
  content text
);

CREATE INDEX idx_articles_cluster_id ON public.articles (cluster_id);

COMMENT ON TABLE public.users IS '관리자·일반 멤버 사용자';
COMMENT ON TABLE public.searches IS '키워드·기간 단위 검색 기록';
COMMENT ON TABLE public.article_clusters IS '검색당 최대 5개 주제 클러스터(시간순)';
COMMENT ON TABLE public.articles IS '클러스터 소속 뉴스 기사';
