import { readFileSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { annotate, compileGlossary } from './glossary.js';
import { exportPage } from './export.js';
import { cleanRoute, createPagePolicy } from './page-policy.js';

const termComponent = fileURLToPath(new URL('./GlossaryTerm.js', import.meta.url));

function loadDictionary(path) {
  const dictionary = JSON.parse(readFileSync(resolve(path), 'utf8'));
  return { dictionary, match: compileGlossary(dictionary) };
}

export function pluginAnnotationWords({ wordsMapPath, exclude = [], excludeReferencedDocs = true, markdown = {} }) {
  const shared = typeof wordsMapPath === 'string' ? loadDictionary(wordsMapPath) : undefined;
  const dictionaries = new Map(shared ? [] : Object.entries(wordsMapPath).map(([locale, path]) => [locale, loadDictionary(path)]));
  const routes = new Map();
  const files = new Map();
  let root, locales, selectPage;
  let base = '/';
  let language = 'en';
  return {
    name: 'rspress-plugin-annotation-words',
    config(config) {
      base = config.base || '/';
      language = config.lang || 'en';
      root = resolve(config.root || '.');
      locales = new Set([language, ...dictionaries.keys(), ...(config.locales ?? []).map(item => item.lang)]);
      selectPage = createPagePolicy({ shared, dictionaries, locales, language, exclude, excludeReferencedDocs });
      return config;
    },
    routeGenerated(pages) {
      routes.clear();
      files.clear();
      for (const page of pages) {
        const filename = `${page.routePath}${page.routePath.endsWith('/') ? 'index' : ''}.md`.replace(/^\/+/, '');
        const route = { filename, routePath: page.routePath, locale: page.lang || language };
        locales.add(route.locale);
        routes.set(page.routePath, route);
        if (page.absolutePath) files.set(resolve(page.absolutePath), route);
      }
    },
    extendPageData({ routePath, frontmatter }) {
      const page = routes.get(routePath);
      if (page) page.disabled = frontmatter?.annotationWords === false;
    },
    markdown: {
      globalComponents: [termComponent],
      remarkPlugins: [() => (tree, file) => {
        const path = resolve(file.path);
        const segments = relative(root, path).split(sep);
        const locale = locales.has(segments[0]) ? segments[0] : language;
        if (segments[0] === language) segments.shift();
        const page = files.get(path) ?? { locale, routePath: `/${segments.join('/')}`.replace(/\.mdx?$/, '') };
        const glossary = selectPage(page);
        if (!glossary) return;
        annotate(tree, glossary.match, ({ name, matchedText }) => [{
          type: 'mdxJsxTextElement', name: 'GlossaryTerm', children: [],
          attributes: Object.entries({ name, label: matchedText, record: JSON.stringify(glossary.dictionary[name]) })
            .map(([name, value]) => ({ type: 'mdxJsxAttribute', name, value })),
        }]);
      }],
    },
    builderConfig: { plugins: [{
      name: 'annotation-words-export',
      setup(api) {
        api.processAssets({ stage: 'report', environments: ['node_md'] }, ({ assets, compilation, compiler }) => {
          function resolveUrl(url) {
            if (!url.startsWith('/')) return url;
            const [path, suffix = ''] = url.split(/(?=[?#])(.+)/, 2);
            const key = cleanRoute(path);
            const target = routes.get(path) ?? routes.get(key) ?? routes.get(`${key}/`);
            const output = target && assets[target.filename] ? target.filename : path.slice(1);
            return `${base.replace(/\/$/, '')}/${output}${suffix}`;
          }
          for (const page of routes.values()) {
            const { filename, locale } = page;
            if (!assets[filename]) continue;
            const glossary = selectPage(page);
            if (!glossary) continue;
            const source = assets[filename].source().toString();
            const output = exportPage(source, { ...glossary, options: markdown, locale, resolveUrl });
            if (output !== source) compilation.updateAsset(filename, new compiler.webpack.sources.RawSource(output));
          }
        });
      },
    }] },
  };
}
