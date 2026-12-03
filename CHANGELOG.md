# rspress-plugin-annotation-words

## 0.2.1

- Add 12px of space between the glossary card header and its body text in both light and dark themes.

## 0.2.0

- Use a shared glossary or configure `wordsMapPath` per locale. Pages without a configured glossary remain unannotated, and internal references follow the page language.
- Exclude pages or individual terms with `exclude`, or disable annotations for a page with `annotationWords: false` in frontmatter. The same rules apply to web cards and Markdown exports.
- **Default behavior change:** terms no longer annotate their own internal `doc` reference targets. Set `excludeReferencedDocs: false` to restore the previous behavior.
- Support Rspress 2.0.x as well as 2.1.x, with Node.js `^20.19.0 || >=22.12.0`.
