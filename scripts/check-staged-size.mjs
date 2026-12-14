import { execFileSync } from 'node:child_process';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
const paths = git('diff', '--cached', '--name-only', '-z', '--diff-filter=ACMRT').split('\0');
const generated = /^(?:pnpm-lock\.yaml$|assets\/webfonts\/|public\/published-assets\/|src\/content\/posts\/obsidian\/|dist\/|\.astro\/)/;
for (const path of paths) {
  if (!path || generated.test(path) || /\.(?:ttf|otf|woff2?|png|jpe?g|gif|webp|avif|pdf)$/i.test(path)) continue;
  const bytes = Number(git('cat-file', '-s', ':' + path));
  if (bytes > 20000) {
    console.error(path + ' 为 ' + bytes + ' 字节，超过 20,000 字节。请按功能拆分后再提交。');
    process.exitCode = 1;
  }
}
