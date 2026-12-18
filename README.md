# Akira's Blog

基于 Astro + TypeScript 的静态个人博客。Markdown / Obsidian 是内容来源，界面采用终端与文件系统风格。

项目约束见 [AGENTS.md](AGENTS.md)，界面取舍见 [DESIGN.md](DESIGN.md)，发布步骤见 [docs/publishing.md](docs/publishing.md)。

首次克隆后运行 `git config --local core.hooksPath .githooks` 启用提交检查。

## 开发与验证

使用 Node.js 22.12.0 或更高的偶数版本和 pnpm 10.34.5：

```sh
pnpm install --frozen-lockfile
pnpm dev
```

开发地址通常为 `http://localhost:4321`。

| 命令 | 用途 |
| --- | --- |
| `pnpm dev` | 启动时同步已配置的 Obsidian 笔记库，开发期间监听笔记和附件变化 |
| `pnpm check` | Astro / TypeScript 类型检查 |
| `pnpm test` | 内容、路由、主题及搜索测试 |
| `pnpm test:content-build` | 用临时内容验证构建错误与草稿过滤；请勿同时运行其他构建或开发服务器 |
| `pnpm build` | 构建纯静态页面到 `dist/` |
| `pnpm verify:build` | 检查构建产物中的导航、字体、资源和时间显示 |
| `pnpm preview` | 本地预览生产构建 |
| `pnpm sync` | 从本地配置的只读 Obsidian 笔记库导入 `status: archived` 非草稿笔记 |
| `pnpm publish:check` | 严格同步、类型检查、测试、构建及产物检查；不提交或推送 |
| `pnpm test:publishing` | 使用隔离副本验证完整发布和根／子路径搜索 |
| `pnpm verify:search` | 验证实际构建的 Pagefind JS/WASM 搜索 |

`scripts/deployment.mjs` 在 GitHub Actions 中根据 `GITHUB_REPOSITORY` 自动配置
GitHub Pages 的 `site` 和项目子路径 `base`；本地开发默认使用 `/`。也可以用
`SITE_URL` 和 `BASE_PATH` 显式覆盖。验证项目子路径：

```sh
pnpm build --base /terminal_blog/ --outDir .astro/base-verification
node scripts/verify-build.mjs .astro/base-verification /terminal_blog/
```

推送到 `main` 后，`.github/workflows/deploy.yml` 会运行类型检查、单元测试、
静态构建和产物校验，成功后通过 GitHub Pages 发布；也可以从 Actions 页面手动触发。

## 内容与路由

```text
src/content/posts/*.md      文章（由本地内容与 Obsidian 同步内容组成）
src/content/pages/*.md      独立页面（当前为 about.md）
src/content.config.ts       Astro 内容集合
src/lib/content-loader.ts   保留原始 YAML 时间写法的 glob 适配器
src/lib/content-model.ts    元数据、日期、slug 校验与发布过滤
src/lib/routes.ts           唯一的 URL 生成入口
src/lib/navigation.ts       从 Astro 集合读取已发布内容，构建共享导航树
src/lib/navigation-model.ts 无 Astro 依赖的共享导航树构建函数
```

继续使用已有 Obsidian frontmatter：

```yaml
---
title: 一篇笔记
status: archived
tags: []
type: learning
categories: 编程
aliases: []
created: 2026-09-16 20:30:00
---
```

- `title` 必填；日期优先取 `created`，缺少时读取 `date`。`date: 2026-2` 显示为“2026年2月”，保留月份精度。标签、分类和别名支持留空、单字符串或字符串列表。
- 支持可选的 `updated`、`description`、`slug`、`draft`。`draft: true` 不生成页面，也不出现在索引和侧栏。
- 不带时区的时间按 **Asia/Shanghai（UTC+8）** 解释；带时区的 ISO 时间保留实际时刻。带引号和不带引号的写法一致，显示统一为北京时间。
- 默认 slug 来自 Markdown 文件名，与标题无关；可用 `slug` 显式覆盖。路径段允许中英文、数字、连字符、下划线；空格在派生时转为连字符。
- 同名文件产生相同 slug 时构建失败，并列出来源。非法日期、必填字段缺失、保留页面路径冲突也会阻止构建。
- 文章路由为 `posts/<slug>/`，独立页面为 `<slug>/`；UI 通过公共 helper 获得包含部署 base 的 URL。

`pnpm sync` 默认导入 `status: archived` 的非草稿笔记，支持 wikilink、附件复制、冲突检查和撤销发布清理。请按 [本地发布说明](docs/publishing.md) 配置被 Git 忽略的 `obsidian.local.json` 或 `OBSIDIAN_VAULT`。生成的 Markdown、清单和附件应一起提交；源笔记始终只读。

## 布局与主题

桌面使用文件树侧栏和阅读区，窄屏通过「文件」打开导航。搜索入口位于页面右上角。

主题选择支持浅色、深色、跟随系统，通过同步 head 脚本在首次绘制前恢复 `localStorage` 偏好。系统主题变化由 CSS `color-scheme` / `light-dark()` 响应。代码高亮也提供两种配色。

存储受限时仍可在当前页面切换。禁用 JavaScript 时保留系统主题、仪表盘和原生导航。

首页展示 ASCII Logo、最多五篇最近文章及发布日期，并提供归档入口。

## 字体

- 正文：**霞鹜文楷 1.522**。
- Markdown 代码与等宽 UI：**0xProto Nerd Font Mono**，使用常规、粗体、斜体三个字体文件。
- 所有原始字体、许可证、WOFF2 和生成的 CSS 都在 `assets/`。
- 霞鹜文楷按 Unicode 范围拆分，浏览器按需请求；生产构建不需要下载字体、Python 或字体 CDN。
- 0xProto 的 `LICENSE` 就是 OFL 许可证；附带图标的来源和许可也保留。关于页提供说明链接。

来源、校验值和重新生成方法见 [assets/README.md](assets/README.md)。

## 验证

自动测试覆盖导航、主题、Obsidian 发布和搜索路由。隔离发布验证还检查实际 Pagefind JS/WASM 的中英文查询、根／子路径链接、附件和草稿过滤。搜索索引由构建生成，请用 `pnpm build` + `pnpm preview` 预览。
