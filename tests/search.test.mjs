import test from 'node:test';
import assert from 'node:assert/strict';
import { buildNavigation } from '../src/lib/navigation-model.ts';
import { canonicalSearchResult } from '../src/lib/search.ts';
import { searchRoute, assertPageRoute } from '../src/lib/routes.ts';

test('search URLs respect the base and preserve query characters', () => {
  for (const base of ['/', '/terminal_blog/']) {
    const url = new URL(searchRoute('中文 & C++', base), 'https://example.test');
    assert.equal(url.pathname, base + 'search/');
    assert.equal(url.searchParams.get('q'), '中文 & C++');
  }
  assert.throws(() => assertPageRoute('search', 'note.md'), /reserved route/);
});

test('search results resolve through the shared published navigation model', () => {
  const root = buildNavigation([{ data: { slug: '中文', title: 'Canonical title' } }], [], '/blog/');
  const hit = { url: '/blog/posts/中文/', meta: { title: 'Index title' }, excerpt: 'Matching text' };
  assert.deepEqual(canonicalSearchResult(hit, root), { route: '/blog/posts/%E4%B8%AD%E6%96%87/', title: 'Canonical title', excerpt: 'Matching text' });
  for (const url of ['/posts/中文/', '/blog/', '/blog/posts/draft/']) assert.equal(canonicalSearchResult({ ...hit, url }, root), undefined);
});
