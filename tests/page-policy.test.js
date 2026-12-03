import { expect, test } from '@rstest/core';
import { compileGlossary } from '../src/glossary.js';
import { createPagePolicy } from '../src/page-policy.js';
import { pluginAnnotationWords } from '../src/index.js';

const dictionary = {
  'Service App': { summary: 'Specialized app', matchAliases: ['SA'], exclude: ['/guide/service-app*'] },
  App: { summary: 'Application' },
  Manifest: { summary: 'Metadata', references: [
    { kind: 'doc', title: 'Guide', url: '/guide/manifest.html?part=1#intro' },
    { kind: 'resource', title: 'Example', url: '/pt-BR/example' },
  ] },
};

function select(options = {}) {
  return createPagePolicy({ shared: { dictionary, match: compileGlossary(dictionary) }, language: 'en',
    locales: new Set(['en', 'pt-BR']), exclude: ['/glossary'], excludeReferencedDocs: true, ...options });
}

test('entry patterns exclude aliases without masking a shorter eligible term', () => {
  const policy = select();
  for (const path of ['/guide/service-app', '/pt-BR/guide/service-app.html', '/pt-BR/guide/service-app/advanced/']) {
    const page = policy({ locale: 'pt-BR', routePath: path });
    expect(page.match('Service App / SA / Manifest').map(found => found.name)).toEqual(['App', 'Manifest']);
  }
  expect(policy({ locale: 'pt-BR', routePath: '/pt-BR/glossary.html' })).toBeUndefined();
  expect(policy({ locale: 'pt-BR', routePath: '/pt-BR/glossary-other' })).toBeDefined();
});

test('self-exclusion follows localized doc targets only and can be disabled', () => {
  const page = { locale: 'pt-BR', routePath: '/pt-BR/guide/manifest/' };
  expect(select()(page).match('Manifest')).toEqual([]);
  const active = select({ excludeReferencedDocs: false })(page);
  expect(active.match('Manifest')).toHaveLength(1);
  expect(active.dictionary.Manifest.references.map(ref => ref.url)).toEqual(['/pt-BR/guide/manifest.html?part=1#intro', '/pt-BR/example']);
  expect(select()({ ...page, routePath: '/pt-BR/example' }).match('Manifest')).toHaveLength(1);
});

test('remark can identify the file locale before route generation', () => {
  const plugin = pluginAnnotationWords({ wordsMapPath: { en: 'example/en/words-map.json', 'pt-BR': 'example/words-map.json' } });
  plugin.config({ root: 'docs', lang: 'en', locales: [{ lang: 'es' }, { lang: 'pt-BR' }] });
  for (const [path, name] of [['docs/intro.md', 'Remote Entry'], ['docs/pt-BR/intro.mdx', '远程入口'], ['docs/es/intro.md', undefined]]) {
    const tree = { type: 'root', children: [{ type: 'paragraph', children: [{ type: 'text', value: 'Remote Entry' }] }] };
    plugin.markdown.remarkPlugins[0]()(tree, { path });
    expect(tree.children[0].children[0].attributes?.find(attr => attr.name === 'name')?.value).toBe(name);
  }
});
