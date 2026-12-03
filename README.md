# rspress-plugin-annotation-words

English · [简体中文](README.zh-CN.md)

Define a term once in a JSON glossary. Readers can hover, focus, or tap the term to see its definition without leaving the page. Agents fetching the page as Markdown get the same definition without executing JavaScript. Authors write ordinary Markdown; the plugin never edits their source files.

[Try the English demo](https://2heal1.github.io/rspress-plugin-annotation-words/en/) · [Read the exported Markdown](https://2heal1.github.io/rspress-plugin-annotation-words/en/index.md) · [Compare the source](example/en/docs/index.md)

Hover over **Remote Entry** in the demo to see its definition, aliases, and related links:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="example/glossary-card-en-dark.png">
  <img src="example/glossary-card-en.png" alt="The Remote Entry glossary card on the module loading page">
</picture>

Excerpt from the same page's Markdown export:

```markdown
The [host](#glossary-host) loads the [Remote Entry](#glossary-remote-entry) before it requests an exposed module.

## Glossary

### glossary-remote-entry

The entry file that exposes a remote module to its host.
```

## Set up Rspress 2

Use Rspress 2 (targets: `2.0.14`, `2.0.23`, and `2.1.x`). These releases require Node.js 20.19+ on the 20.x line, or 22.12+. The plugin works with React/React DOM 19, including 19.1; choose a matching pair supported by your Rspress release. Register the plugin in `rspress.config.ts`:

```ts
import { defineConfig } from '@rspress/core';
import { pluginAnnotationWords } from 'rspress-plugin-annotation-words';

export default defineConfig({
  lang: 'en',
  llms: true,
  plugins: [pluginAnnotationWords({ wordsMapPath: './words-map.json' })],
});
```

`wordsMapPath` is absolute or relative to the working directory. It is a build input, not a public asset. Restart the dev server or rebuild after editing it.

For a multilingual site, use a map keyed by the exact Rspress locale instead of a shared dictionary:

```ts
pluginAnnotationWords({
  wordsMapPath: { en: './words-map.en.json', zh: './words-map.zh.json' },
  exclude: ['/glossary', /^\/api(?:\/|$)/],
  excludeReferencedDocs: true,
});
```

An unlisted locale (for example `pt-BR`) gets no annotations; a single string still shares one dictionary across all locales. On a non-default language page, `/guide/setup` points to that language's guide. An explicit locale prefix, query, or fragment is preserved. Write internal paths without the deployment base.

`exclude` skips entire pages; `exclude` on an entry skips only that term and its matching aliases. String rules match the whole path, with `*` matching zero or more characters (including `/`). Rules see paths without a locale prefix, `.html`, or trailing slash. Global rules also accept regular expressions. By default, an entry skips its own internal `doc` targets, but not `resource` targets; set `excludeReferencedDocs: false` to disable this. Set `annotationWords: false` in a page's YAML frontmatter to skip the entire page. All exclusions apply to both cards and Markdown, including the glossary appendix.

```json
{
  "Remote Entry": {
    "summary": "The entry file that exposes a remote module to its host.",
    "aliases": ["Remote entry point"],
    "matchAliases": ["Remote entry point"],
    "details": "A common filename is `remoteEntry.js`.",
    "exclude": ["/guide/remote-entry*"],
    "references": [
      { "kind": "doc", "title": "Entry configuration", "url": "/config" },
      { "kind": "resource", "title": "Module Federation", "url": "https://module-federation.io/" }
    ]
  }
}
```

Only `summary` is required. `aliases` are display labels; only `matchAliases` opt additional phrases into matching. Matching is case-sensitive, prefers the longest match, and does not match English terms inside longer words. The plugin annotates prose, including lists, quotes and tables, but skips headings, links, code and custom JSX components.

`details` accepts Markdown and starts collapsed. `references` groups documents and external resources into separate rows. Use site-root paths without the deployment base for internal links and full HTTP(S) URLs for external links. Empty sections are omitted. Press `Esc` to dismiss a card.

## Style the cards

Load your CSS with Rspress's `globalStyles`, for example `globalStyles: path.resolve('docs/overrides.css')`, with `path` imported from `node:path`. Cards render in a portal outside the article: set variables on `:root`, `.dark`, or `.aw-card`, not just the article container.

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

With no overrides, the original card appearance is preserved. You can also target `.aw-term` (the trigger) and `.aw-card .aw-summary` (the definition). Styling does not change the Markdown export.

## Export page Markdown

The default `reference` mode links each match to a plain Markdown heading, such as `### glossary-remote-entry`. The appendix lists each matched term once, in first-appearance order. If an author already uses that heading, the plugin adds the same numeric suffix to the link and the generated heading. Existing inline and reference-style links retain their targets. Internal references point to `.md` when the target has a Markdown export; external URLs stay unchanged.

For retrieval systems that read isolated chunks, use `inline` mode to append a definition at each match and keep the full details at the end:

```ts
pluginAnnotationWords({
  wordsMapPath: './words-map.json',
  markdown: {
    mode: 'inline',
    formatAnnotation: ({ name, matchedText, entry }) =>
      ` (${matchedText === name ? '' : `${name}: `}${entry.summary})`,
  },
});
```

The optional formatter receives `name`, `matchedText`, `entry`, and `locale`. Return only the inline Markdown to append, or an empty string to omit it. Without a formatter, the plugin adds a parenthetical summary. Both modes operate on generated page Markdown only: unmatched pages, static `.md` files, `llms.txt`, and `llms-full.txt` stay unchanged. With SSG-MD disabled, only the web cards are active.

## Run the example locally

```sh
pnpm install
EXAMPLE_LANG=en pnpm example:dev
EXAMPLE_LANG=en pnpm build
EXAMPLE_LANG=en pnpm example:preview
EXAMPLE_LANG=en INLINE_TERMS=1 pnpm build
pnpm test
```

Open `/docs/` for the page or `/docs/index.md` for the exported file. Omit `EXAMPLE_LANG=en` for the Chinese example.

## Update the live examples (maintainers)

GitHub Pages serves the `gh-pages` branch. Run the following from the repository root to publish both languages without committing build output to the source branch:

```sh
out=$(mktemp -d)
site=$(mktemp -d)
EXAMPLE_OUT_DIR="$out" sh scripts/build-pages.sh
git clone --single-branch --branch gh-pages "$(git remote get-url origin)" "$site"
rsync -a --delete --exclude='.git' "$out/" "$site/"
git -C "$site" add -A
git -C "$site" commit -m 'Update glossary demos'
git -C "$site" push origin gh-pages
```
