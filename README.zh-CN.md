# rspress-plugin-annotation-words

[English](README.md) · 简体中文

用一份 JSON 词库增强普通 `.md`：网页读者悬停、聚焦或轻点术语即可原地查看卡片；Agent 访问 Rspress 生成的页面 `.md` 时读到对应的结构化释义。不修改源文件，不需要在 Markdown 里写标记。

[在线体验](https://2heal1.github.io/rspress-plugin-annotation-words/) · [查看同一页完整的 Markdown 产物](https://2heal1.github.io/rspress-plugin-annotation-words/index.md) · [对照作者的源文件](example/docs/index.md)

打开示例，悬停「远程入口」或用 Tab 聚焦它。网页展示卡片；同页 `.md` 中的 `Remote Entry` 和「远程入口」则链接到同一条定义。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="example/glossary-card-en-dark.png">
  <img src="example/glossary-card-en.png" alt="英文示例：悬停 Remote Entry 时展示别名、说明、文档和外部资源">
</picture>

生成的 Markdown 节选（原文已占用两个同名前缀标题，所以词条使用 `-2`）：

```markdown
[宿主](#glossary-宿主)先加载[远程入口](#glossary-远程入口-2)，再请求模块。

## 本页术语

### glossary-远程入口-2

远程模块对外暴露的入口文件。
```

## 接入 Rspress 2

面向 Rspress 2（目标版本：`2.0.14`、`2.0.23`、`2.1.x`）。这些版本要求 Node.js 20.x 至少为 20.19，或使用 22.12+。插件兼容 React / React DOM 19（含 19.1）；两者应使用同一版本，并满足站点所用 Rspress 的要求。安装后，在 `rspress.config.ts` 注册：

```ts
import { defineConfig } from '@rspress/core';
import { pluginAnnotationWords } from 'rspress-plugin-annotation-words';

export default defineConfig({
  lang: 'zh',
  llms: true,
  plugins: [pluginAnnotationWords({ wordsMapPath: './words-map.json' })],
});
```

`wordsMapPath` 相对于启动命令的工作目录，也可以是绝对路径。它是**构建输入**，不需要放进 `public`。修改词库后重新启动开发服务或重新构建。

多语言站点可以按 Rspress 的完整语言标识配置词典：

```ts
pluginAnnotationWords({
  wordsMapPath: { en: './words-map.en.json', zh: './words-map.zh.json' },
  exclude: ['/glossary', /^\/api(?:\/|$)/],
  excludeReferencedDocs: true,
});
```

未配置的语言（如 `pt-BR`）不做标注，不回退；传单个字符串则所有语言共用一份词典。非默认语言页面中的 `/guide/setup` 自动指向当前语言的指南。已有语言前缀、查询串和锚点会保留。站内路径不含部署 `base`。

全局 `exclude` 跳过整页；词条的 `exclude` 只跳过该词及其匹配别名。字符串按完整路径匹配，`*` 匹配零个或多个字符（可跨目录）。匹配前去掉语言前缀、`.html` 和尾部 `/`；全局规则还可使用正则表达式。默认在词条自身站内 `doc` 引用的目标页跳过该词，`resource` 不触发自排除；可用 `excludeReferencedDocs: false` 关闭。在页面 YAML frontmatter 中设置 `annotationWords: false` 可跳过整页。以上规则同时适用于网页卡片、Markdown 正文和术语附录。

```json
{
  "远程入口": {
    "summary": "远程模块对外暴露的入口文件",
    "aliases": ["Remote Entry", "远程"],
    "matchAliases": ["Remote Entry"],
    "details": "常见文件名是 `remoteEntry.js`。",
    "exclude": ["/guide/remote-entry*"],
    "references": [
      { "kind": "doc", "title": "入口配置", "url": "/guide/config" },
      { "kind": "resource", "title": "Module Federation", "url": "https://module-federation.io/" }
    ]
  }
}
```

只有 `summary` 必填。`aliases` 只展示，不触发匹配；`matchAliases` 才会触发上述词条，因此“远程办公”不会被标为“远程入口”。按大小写精确匹配，重叠时取长词，英文词不嵌入其他英文单词。匹配段落、列表、引用、表格等正文文本，不处理标题、链接、代码和自定义 JSX 组件。

在网页里，术语保留在原句中。卡片先展示词名、别名与摘要；`details` 支持 Markdown，默认折叠；`references` 按 `doc` / `resource` 分为可点击的资源行。无内容的部分不占位，`Esc` 关闭卡片。站内资源用不含部署 `base` 的站点绝对路径，外链用完整 HTTP(S) URL。

## 自定义卡片样式

通过 Rspress 的 `globalStyles` 加载自己的 CSS，例如 `globalStyles: path.resolve('docs/overrides.css')`（`path` 来自 `node:path`）。卡片通过 Portal 挂在正文外，变量请定义在 `:root`、`.dark` 或 `.aw-card` 上，不要只定义在文章容器里：

```css
:root {
  --aw-card-width: 360px;
  --aw-card-radius: 10px;
  --aw-card-header: linear-gradient(120deg, #eaf5ff, #fff);
}
.dark {
  --aw-card-bg: #202431;
  --aw-card-text: #f5f5f5;
  --aw-card-border: #485066;
  --aw-card-header: none;
}
```

不配置时保留默认卡片外观。也可针对 `.aw-term`（正文触发词）或 `.aw-card .aw-summary`（卡片摘要）写 CSS；这些样式不会改变 Markdown 导出。

## 页面 Markdown 导出

默认 `reference` 模式下，正文中的 `[宿主](#glossary-宿主)` 对应文末的 `### glossary-宿主`，不插入 HTML。如果名称与已有标题冲突，链接和标题一起加上相同的数字后缀。支持标题锚点的 Markdown 阅读器可以直接跳转。文末按本页首次出现顺序收录词条，每个词条只列一次，包含摘要、别名、详情及资源。站内引用如有对应页面产物则指向 `.md`，外链保持不变。

作者已有的行内链接和引用式链接优先：链接文字不再触发卡片或插入术语引用。同一词出现在链接外时仍然匹配。如果 `glossary-远程入口` 和 `glossary-远程入口-1` 已被本页标题占用，新词条使用 `glossary-远程入口-2`，不更改原有标题和链接。

对于分段检索，可在词后插入摘要，同时保留文末详情：

```ts
pluginAnnotationWords({
  wordsMapPath: './words-map.json',
  markdown: {
    mode: 'inline',
    formatAnnotation: ({ matchedText, name, entry, locale }) =>
      locale.startsWith('zh')
        ? `（${matchedText === name ? '' : `${name}：`}${entry.summary}）`
        : ` (${entry.summary})`,
  },
});
```

`formatAnnotation` 仅用于 `inline`；每次命中时返回**追加**的行内 Markdown，不必拼回原词。省略回调时默认添加括注，返回空字符串则不加括注。两种模式都只处理实际生成的页面 Markdown 资产；`llms.txt`、`llms-full.txt` 和静态目录里的原始 `.md` 不参与改写。没有命中的页面保持原样。关闭 SSG-MD 时仅网页卡片生效。

## 本地示例

```sh
pnpm install
pnpm example:dev  # 打开终端输出的地址，悬停“远程入口”或用 Tab 聚焦
pnpm build
pnpm example:preview  # 访问 /docs/ 查看网页，/docs/index.md 查看同页 Markdown
INLINE_TERMS=1 pnpm build
pnpm test        # Rstest：匹配规则、卡片交互、最终 .md 的 markdownlint 检查和实际标题落点
```

`example/` 中包含只有摘要的短词条、带文档和外链的丰富词条，以及与原文章节冲突的锚点示例。

## 更新线上示例（维护者）

GitHub Pages 的发布源是独立的 `gh-pages` 分支。更新示例时，在项目根目录运行以下命令，把当前源码的构建结果同步到该分支；不需要提交 `doc_build/` 到源码分支。

```sh
out=$(mktemp -d)
site=$(mktemp -d)
EXAMPLE_OUT_DIR="$out" sh scripts/build-pages.sh
git clone --single-branch --branch gh-pages "$(git remote get-url origin)" "$site"
rsync -a --delete --exclude='.git' "$out/" "$site/"
git -C "$site" add -A
git -C "$site" commit -m 'Update glossary demo'
git -C "$site" push origin gh-pages
```
