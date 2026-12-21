// BK-IC Digital Hub — Facebook Fanpage → Homepage News auto-sync
// Polls the public Page Plugin of the official fanpage (no access token needed), classifies each
// new post into a news category and stores it in store.news so the homepage picks it up.
// The plugin only exposes the ~5 latest posts, which is plenty for a periodic poll.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { DatabaseSchema } from '../db.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FANPAGE_URL = 'https://www.facebook.com/dut.bkic';
const PLUGIN_URL =
  'https://www.facebook.com/plugins/page.php?tabs=timeline&width=500&height=3000&href=' +
  encodeURIComponent(FANPAGE_URL);
const USER_AGENT =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

// Stored under data/ (the persistent Docker volume) so images survive redeploys
export const NEWS_IMAGE_DIR = path.resolve(__dirname, '../../data/news-images');
export const NEWS_IMAGE_ROUTE = '/news-images';
const FALLBACK_IMAGE = '/images/bkic/bkic_logo.jpg';
const MAX_SEEN_IDS = 300;

export interface FacebookPost {
  message?: string | null;
  createdTime: number; // unix seconds
  photoURL?: string | null;
  albumPhotoURLs?: string[] | null;
  attachedStory?: { actorName?: string; photoURL?: string | null; message?: string | null } | null;
}

export type NewsCategory =
  | 'Sự kiện' | 'Thông báo' | 'Thành tựu' | 'Workshop' | 'Hợp tác' | 'Cuộc thi' | 'Tin tức CLB' | 'Hoạt động CLB';

// Ordered: the first rule that matches wins. The title is checked before the body,
// so "Chúc mừng ... đạt giải cuộc thi X" is an achievement, not a competition.
const CATEGORY_RULES: Array<{ category: NewsCategory; keywords: string[] }> = [
  { category: 'Thành tựu', keywords: ['chúc mừng', 'đạt giải', 'giành giải', 'giải nhất', 'giải nhì', 'giải ba', 'học bổng', 'vinh danh', 'dấu ấn', 'thành tích', 'quán quân'] },
  { category: 'Workshop', keywords: ['workshop', 'training', 'tập huấn', 'đào tạo'] },
  { category: 'Cuộc thi', keywords: ['cuộc thi', 'hackathon', 'phát động', 'vòng chung kết', 'vòng sơ loại', 'mở đơn'] },
  { category: 'Sự kiện', keywords: ['hội thảo', 'tọa đàm', 'toạ đàm', 'talkshow', 'talk show', 'seminar', 'festival', 'sự kiện', 'ngày hội'] },
  { category: 'Hợp tác', keywords: ['hợp tác', 'ký kết', 'mou', 'đối tác', 'tài trợ'] },
  { category: 'Hoạt động CLB', keywords: ['tuyển thành viên', 'first meeting', 'sinh hoạt', 'recap', 'teambuilding', 'team building', 'gen '] },
  { category: 'Thông báo', keywords: ['thông báo', 'mở cổng', 'hạn nộp', 'hạn chót', 'đăng ký', 'lịch '] }
];

function matchCategory(text: string): NewsCategory | null {
  const haystack = text.normalize('NFC').toLowerCase();
  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some((k) => haystack.includes(k))) return rule.category;
  }
  return null;
}

export function classifyPost(title: string, body: string): NewsCategory {
  return matchCategory(title) || matchCategory(body) || 'Tin tức CLB';
}

function stripDecorations(line: string): string {
  return line
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{1F3FB}-\u{1F3FF}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.–-]+$/, '') + '…';
}

/** Splits a raw post into a headline and a plain-text summary. */
export function extractTitleAndSummary(message: string): { title: string; summary: string } {
  const lines = message
    .normalize('NFC')
    .split('\n')
    .map(stripDecorations)
    .filter(Boolean);

  const body: string[] = [];
  let title = '';
  for (const line of lines) {
    // Everything from the contact footer / separator onwards is boilerplate
    if (/^[-_=]{5,}$/.test(line) || /^thông tin liên hệ/i.test(line)) break;
    if (/^(#\S+\s*)+$/.test(line)) continue; // hashtag-only line
    if (!title) {
      if (/^\[[^\]]*\]$/.test(line)) continue; // series tag such as "[MỖI NGÀY MỘT TIN TỐT ...]"
      title = line.replace(/^\[[^\]]*\]\s*/, '');
      continue;
    }
    body.push(line);
  }

  const summary = body.join(' ').replace(/\s*#\S+/g, '').trim();
  return {
    title: truncate(title || 'Bài đăng mới từ Fanpage BK-IC', 180),
    summary: truncate(summary || title, 600)
  };
}

function formatDateVN(unixSec: number): string {
  // DD/MM/YYYY in Vietnam time, regardless of the server's timezone
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric'
  }).format(new Date(unixSec * 1000));
}

export function buildNewsItem(post: FacebookPost, image: string) {
  const message = post.message || post.attachedStory?.message || '';
  const { title, summary } = extractTitleAndSummary(message);
  const sharedFrom = post.attachedStory?.actorName;
  const minutes = Math.max(1, Math.round(message.split(/\s+/).length / 200));
  return {
    id: `news-fb-${post.createdTime}`,
    title,
    description: summary,
    category: classifyPost(title, summary),
    publishedAt: formatDateVN(post.createdTime),
    image,
    detailUrl: FANPAGE_URL,
    source: 'Facebook Fanpage BK-IC',
    sourceUrl: FANPAGE_URL,
    readTime: `${minutes} phút đọc`,
    status: 'published',
    priority: 'normal',
    verificationNotes: sharedFrom
      ? `Tự động đồng bộ từ Fanpage (bài chia sẻ lại từ ${sharedFrom}).`
      : 'Tự động đồng bộ từ Fanpage.',
    autoSynced: true,
    createdAt: new Date().toISOString()
  };
}

/** Extracts the timelinePosts JSON array embedded in the Page Plugin HTML. */
export function parsePluginHtml(html: string): FacebookPost[] {
  const marker = '"timelinePosts":';
  const start = html.indexOf(marker);
  if (start === -1) throw new Error('Không tìm thấy timelinePosts trong phản hồi của Facebook');
  let i = start + marker.length;
  if (html[i] !== '[') throw new Error('Định dạng timelinePosts không hợp lệ');
  // Walk to the matching closing bracket, honouring JSON strings
  let depth = 0;
  let inString = false;
  for (let j = i; j < html.length; j++) {
    const ch = html[j];
    if (inString) {
      if (ch === '\\') j++;
      else if (ch === '"') inString = false;
    } else if (ch === '"') inString = true;
    else if (ch === '[' || ch === '{') depth++;
    else if (ch === ']' || ch === '}') {
      depth--;
      if (depth === 0) {
        const posts = JSON.parse(html.slice(i, j + 1));
        return posts.filter((p: any) => p && typeof p.createdTime === 'number');
      }
    }
  }
  throw new Error('timelinePosts bị cắt cụt');
}

async function fetchFanpagePosts(): Promise<FacebookPost[]> {
  const res = await fetch(PLUGIN_URL, {
    headers: { 'User-Agent': USER_AGENT, 'Accept-Language': 'vi,en;q=0.8' },
    signal: AbortSignal.timeout(30000)
  });
  if (!res.ok) throw new Error(`Facebook trả về HTTP ${res.status}`);
  return parsePluginHtml(await res.text());
}

async function downloadImage(url: string, createdTime: number): Promise<string | null> {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(30000) });
    const type = res.headers.get('content-type') || '';
    if (!res.ok || !type.startsWith('image/')) return null;
    const ext = type.includes('png') ? 'png' : type.includes('webp') ? 'webp' : 'jpg';
    const fileName = `fb-${createdTime}.${ext}`;
    fs.mkdirSync(NEWS_IMAGE_DIR, { recursive: true });
    fs.writeFileSync(path.join(NEWS_IMAGE_DIR, fileName), Buffer.from(await res.arrayBuffer()));
    return `${NEWS_IMAGE_ROUTE}/${fileName}`;
  } catch {
    return null;
  }
}

function isMissingLocalImage(image: unknown): boolean {
  if (typeof image !== 'string' || !image.startsWith(`${NEWS_IMAGE_ROUTE}/`)) return false;
  return !fs.existsSync(path.join(NEWS_IMAGE_DIR, path.basename(image)));
}

/**
 * Imports fanpage posts that have not been seen before. Mutates `store`; the caller saves.
 * Seen post ids are remembered so a post an admin deleted is not imported again.
 */
export async function syncFacebookNews(
  store: DatabaseSchema,
  fetchPosts: () => Promise<FacebookPost[]> = fetchFanpagePosts,
  fetchImage: (url: string, createdTime: number) => Promise<string | null> = downloadImage
): Promise<{ added: number; changed: boolean }> {
  const state = (store.facebookSyncState = store.facebookSyncState || { seenPostIds: [] });
  state.lastRunAt = new Date().toISOString();

  let posts: FacebookPost[];
  try {
    posts = await fetchPosts();
    state.lastError = null;
  } catch (err: any) {
    state.lastError = err?.message || String(err);
    throw err;
  }

  store.news = store.news || [];
  const seen = new Set<number>(state.seenPostIds);
  let added = 0;
  let changed = false;

  // Oldest first so the newest post ends up at the top of store.news
  for (const post of [...posts].sort((a, b) => a.createdTime - b.createdTime)) {
    const id = `news-fb-${post.createdTime}`;
    const photo = post.photoURL || post.attachedStory?.photoURL || post.albumPhotoURLs?.[0];

    // Hosts with an ephemeral disk (e.g. Render free) lose downloaded images on every restart:
    // fetch them again while the post is still in the feed.
    const existing = store.news.find((n: any) => n.id === id);
    if (existing && photo && isMissingLocalImage(existing.image)) {
      const restored = await fetchImage(photo, post.createdTime);
      if (restored && restored !== existing.image) {
        existing.image = restored;
        changed = true;
      }
    }

    if (seen.has(post.createdTime)) continue;
    if (!store.news.some((n: any) => n.id === id)) {
      if (!(post.message || post.attachedStory?.message || '').trim()) continue; // photo-only post: nothing to show
      const image = (photo && (await fetchImage(photo, post.createdTime))) || FALLBACK_IMAGE;
      store.news.unshift(buildNewsItem(post, image));
      added++;
    }
    seen.add(post.createdTime);
  }

  state.seenPostIds = [...seen].sort((a, b) => b - a).slice(0, MAX_SEEN_IDS);
  return { added, changed: changed || added > 0 };
}
