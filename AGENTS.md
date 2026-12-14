# Akira's Blog

本项目是 Astro + TypeScript 静态博客，用 pnpm 管理依赖，部署在 GitHub Pages。
优先保证阅读体验、键盘导航、静态渲染和发布结果可复现。

## 工作方式

- 先看现有实现和工作区改动。写新函数、新规则前先搜索已有实现。
- 大改前说明涉及模块、数据流、路由或状态影响和验证方法。
- 小范围修改，保留用户已有改动。确需偏离架构时解释原因。
- 提交钩子报文件过大时，按报错拆分职责后重新暂存和提交。
- 安装、命令和本地预览见 [README.md](README.md)。
- 发布流程、故障和撤回处理见 [docs/publishing.md](docs/publishing.md)。
- 界面取舍见 [DESIGN.md](DESIGN.md)，字体来源和许可见 [assets/README.md](assets/README.md)。

## 内容与同步

- Obsidian 是写作源，笔记库只读。适配现有 frontmatter，不要求作者改写原文。
- 默认只同步 status 为 archived 的非草稿。标签 archived 不能代替状态。
- 发布筛选集中在适配层，页面只读取已发布内容，不重复判断发布条件。
- 本地配置、密钥和未发布笔记不入库。不要把绝对本地路径打进页面。
- 同步前先用 pnpm sync --dry-run 核对范围。测试用临时库，不操作真实笔记。
- 同步生成的 Markdown、附件和清单一起提交。保护手写文件和用户修改过的副本。
- 保留 wikilink、标题锚点、嵌入文件及路径编码处理。禁止静默丢弃未知语法。
- 链接、附件无法解析时给出来源明确的诊断。不能吞掉严格发布错误。
- 通过 Astro Content Collections 校验内容。非法日期、重复 slug 和路由冲突应明确失败。
- slug 优先用显式字段，否则从文件名派生。修改标题不改变规范 URL。
- 保留月份、日期和时间精度，不补造日或时刻。无时区的时间按北京时间解释。

## 导航与阅读

- 文件树和搜索共用 src/lib/navigation-model.ts。搜索结果映射回已发布的规范路由。
- src/lib/routes.ts 负责站内 URL。首页、侧栏、文章链接使用相同的路由函数。
- 首页保留静态 ASCII 标志、最近五篇文章、发布日期和归档入口。
- 保持编辑器风格，不恢复模拟终端、命令快捷键或无法使用的占位目录。
- 使用原生链接、按钮和语义化控件，保持焦点可见，抽屉关闭后恢复焦点。
- 窄屏保留文件导航、搜索和主题选择。长代码在块内滚动，不撑宽整页。
- 使用主题变量，支持浅色、深色和跟随系统。存储不可用时仍能切换。
- 尊重减少动态效果偏好。无 JavaScript 时保留基本阅读和链接。
- Markdown 使用 Astro 渲染，Shiki 提供双主题高亮，语言标注读取 data-language。
- 只为必要交互发送脚本。全文搜索使用构建生成的 Pagefind 索引。

## 构建与部署

- 仅生成静态文件，不引入运行时服务器、数据库或全局客户端框架。
- scripts/deployment.mjs 统一推导 site 和 base。兼容用户站、项目站与自定义域名。
- 链接、附件、字体和搜索索引必须兼容子路径，避免硬编码根路径。
- 更新依赖时同步提交 pnpm-lock.yaml。CI 使用冻结锁文件安装。
- main 推送触发 .github/workflows/deploy.yml，构建失败不得部署。
- 不提交 dist、依赖目录、临时输出或构建缓存。

## 按影响验证

- 基线运行 pnpm check、pnpm test、pnpm build、pnpm verify:build。
- 发布适配或路径变更运行 pnpm test:publishing，检查根路径和子路径。
- 搜索验证使用生产构建和 pnpm verify:search，开发服务器没有完整索引。
- 页面变更运行 pnpm test:responsive，检查手机抽屉、键盘焦点和桌面主题。
- 内容校验变更运行 pnpm test:content-build，避免与其他构建并行。
- 推送后核对 Actions 和实际站点，检查文章直达、刷新、字体、搜索和移动端。
- 未完成的人工验收要注明，尤其是屏幕阅读器和真实触屏设备。
