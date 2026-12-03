import { expect, test } from '@rstest/core';
import { exportPage } from '../src/export.js';
import { compileGlossary } from '../src/glossary.js';

const dictionary = { Entry: { summary: '入口文件', matchAliases: ['Remote'] } };
function inline(locale, formatAnnotation) {
  return exportPage('Remote / Entry / [Remote](https://example.com)', {
    dictionary, match: compileGlossary(dictionary), options: { mode: 'inline', formatAnnotation }, locale,
    resolveUrl: url => url,
  });
}

test.each([['zh-CN', '（入口文件）'], ['en', ' (入口文件)']])('default inline suffix follows %s and skips linked terms', (locale, suffix) => {
  const md = inline(locale);
  expect(md).toContain(`Remote${suffix} / Entry${suffix} / [Remote](https://example.com)`);
  expect(md.match(/^### glossary-entry$/gm)).toHaveLength(1);
});

test('a formatter can add inline Markdown to an alias and omit the suffix for the canonical term', () => {
  const md = inline('en', ({ name, matchedText, locale }) => matchedText === name ? '' : ` (**${name}**, ${locale})`);
  expect(md).toMatch(/Remote \(\*\*Entry\*\*, en\) \/ Entry \/ \[Remote\]/);
});
