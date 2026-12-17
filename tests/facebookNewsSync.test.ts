// Test Suite for the Facebook fanpage → homepage news auto-sync
import assert from 'assert';
import {
  classifyPost,
  extractTitleAndSummary,
  parsePluginHtml,
  syncFacebookNews,
  type FacebookPost
} from '../server/services/facebookNewsSync';

async function run() {
  // 1. Classification
  assert.strictEqual(classifyPost('CHÚC MỪNG THÀNH VIÊN BK-IC ĐẠT GIẢI BA CUỘC THI SÁNG TẠO TRẺ', ''), 'Thành tựu');
  assert.strictEqual(classifyPost('WORKSHOP: ĐỔI MỚI SÁNG TẠO VỚI TRIZ', 'Đăng ký trước 22/12'), 'Workshop');
  assert.strictEqual(classifyPost('HỘI THẢO “XÂY DỰNG CƠ SỞ DỮ LIỆU”', ''), 'Sự kiện');
  assert.strictEqual(classifyPost('Phát động cuộc thi Ý tưởng sáng tạo', ''), 'Cuộc thi');
  assert.strictEqual(classifyPost('CHÍNH THỨC MỞ CỔNG NỘP HỒ SƠ “SINH VIÊN 5 TỐT”', ''), 'Thông báo');
  assert.strictEqual(classifyPost('Xin chào các bạn', 'Một ngày đẹp trời'), 'Tin tức CLB');
  console.log('[PASS] Scenario 1: Posts are classified by title first, then body');

  // 2. Title / summary extraction
  const { title, summary } = extractTitleAndSummary(
    '[MỖI NGÀY MỘT TIN TỐT]\n🏆 CHÚC MỪNG BẠN A 🏆\n\n🎉 Nội dung chính của bài.\n#BKIC #DUT\n-----------------\n📌Thông tin liên hệ:\n✉️: bkic.dut@gmail.com'
  );
  assert.strictEqual(title, 'CHÚC MỪNG BẠN A');
  assert.strictEqual(summary, 'Nội dung chính của bài.');
  assert.strictEqual(extractTitleAndSummary('[HTTT] HỘI THẢO DỮ LIỆU\nChi tiết').title, 'HỘI THẢO DỮ LIỆU');
  console.log('[PASS] Scenario 2: Series tags, emoji, hashtags and the contact footer are stripped');

  // 3. Plugin HTML parsing
  const html = `x"timelinePosts":[{"message":"a ] \\" b","createdTime":100,"photoURL":null},{"message":"c","createdTime":200}],"other":[1]`;
  const parsed = parsePluginHtml(html);
  assert.deepStrictEqual(parsed.map((p) => p.createdTime), [100, 200]);
  assert.throws(() => parsePluginHtml('<html>login</html>'));
  console.log('[PASS] Scenario 3: timelinePosts is extracted from the plugin HTML');

  // 4. Sync: imports new posts once, newest first, and never re-imports deleted ones
  const posts: FacebookPost[] = [
    { message: 'WORKSHOP: TRIZ\nNội dung', createdTime: 1797428816, attachedStory: { actorName: 'Viện KHCN', photoURL: 'http://x/a.jpg' } },
    { message: 'Chúc mừng bạn B đạt giải Nhất\nChi tiết', createdTime: 1796033454, photoURL: 'http://x/b.jpg' },
    { message: '', createdTime: 1795000000 }
  ];
  const store: any = { news: [{ id: 'news-01', title: 'cũ' }] };
  const fetchPosts = async () => posts;
  const fetchImage = async (_url: string, t: number) => `/news-images/fb-${t}.jpg`;

  const first = await syncFacebookNews(store, fetchPosts, fetchImage);
  assert.strictEqual(first.added, 2, 'Text-less post is skipped');
  assert.deepStrictEqual(store.news.map((n: any) => n.id), ['news-fb-1797428816', 'news-fb-1796033454', 'news-01']);
  assert.strictEqual(store.news[0].category, 'Workshop');
  assert.strictEqual(store.news[0].publishedAt, '16/12/2026');
  assert.strictEqual(store.news[0].status, 'published');
  assert.strictEqual(store.news[0].image, '/news-images/fb-1797428816.jpg');
  assert.ok(store.news[0].verificationNotes.includes('Viện KHCN'));
  assert.strictEqual(store.news[1].category, 'Thành tựu');

  const second = await syncFacebookNews(store, fetchPosts, fetchImage);
  assert.strictEqual(second.added, 0, 'Second run imports nothing');

  store.news = store.news.filter((n: any) => n.id !== 'news-fb-1796033454'); // admin deletes one
  const third = await syncFacebookNews(store, fetchPosts, fetchImage);
  assert.strictEqual(third.added, 0, 'Deleted post must not come back');
  console.log('[PASS] Scenario 4: Sync is idempotent and respects admin deletions');

  // 5. Fetch failure is recorded and leaves news untouched
  const before = store.news.length;
  await assert.rejects(syncFacebookNews(store, async () => { throw new Error('HTTP 400'); }, fetchImage));
  assert.strictEqual(store.news.length, before);
  assert.strictEqual(store.facebookSyncState.lastError, 'HTTP 400');
  console.log('[PASS] Scenario 5: A failed fetch is recorded without touching existing news');

  console.log('\nALL FACEBOOK NEWS SYNC TESTS PASSED!');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
