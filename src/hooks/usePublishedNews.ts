// Published news from the CMS (kept fresh by the fanpage auto-sync), newest first.
// Falls back to the static HOME_NEWS_DATA while loading or when the API is unreachable.
import { useEffect, useMemo, useState } from 'react';
import { HOME_NEWS_DATA, type NewsItem } from '../data/homeData';
import { api } from '../services/api';

export function parseNewsDate(dateStr: string): number {
  const [day, month, year] = (dateStr || '').split('/').map((p) => parseInt(p, 10));
  const time = new Date(year, month - 1, day).getTime();
  return isNaN(time) ? 0 : time;
}

export function usePublishedNews(override?: NewsItem[]): NewsItem[] {
  const [liveItems, setLiveItems] = useState<NewsItem[] | null>(null);

  useEffect(() => {
    if (override) return;
    let isMounted = true;
    api.cms.getNews({ status: 'published' })
      .then((res) => {
        if (isMounted && res.success && res.news?.length > 0) setLiveItems(res.news);
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, [override]);

  const items = override ?? liveItems ?? HOME_NEWS_DATA;
  return useMemo(
    () => [...items].sort((a, b) => parseNewsDate(b.publishedAt) - parseNewsDate(a.publishedAt)),
    [items]
  );
}
