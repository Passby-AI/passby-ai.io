import { withBase } from '../src/lib/routes.ts';

/** Resolve adapter URLs at build time, so synced Markdown is deployment-independent. */
export default function publishedUrls({ base = '/' } = {}) {
  function rewrite(node) {
    if (['link', 'image', 'definition'].includes(node.type) && node.url.startsWith('blog:/')) {
      node.url = withBase(node.url.slice(6), base);
    }
    node.children?.forEach(rewrite);
  }
  return rewrite;
}
