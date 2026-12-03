import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { annotate, compileGlossary } from './glossary.js';
import { exportPage } from './export.js';

const termComponent = fileURLToPath(new URL('./GlossaryTerm.js', import.meta.url));

export function pluginAnnotationWords({ wordsMapPath, markdown = {} }) {
  const dictionary = JSON.parse(readFileSync(resolve(wordsMapPath), 'utf8'));
  const match = compileGlossary(dictionary);
  const routes = new Map();
  let base = '/';
  let language = 'en';
  return {
    name: 'rspress-plugin-annotation-words',
    config(config) {
      base = config.base || '/';
      language = config.lang || 'en';
      return config;
    },
    routeGenerated(pages) {
      routes.clear();
      for (const page of pages) {
        const filename = `${page.routePath}${page.routePath.endsWith('/') ? 'index' : ''}.md`.replace(/^\/+/, '');
        routes.set(page.routePath, { filename, locale: page.lang || language });
      }
    },
    markdown: {
      globalComponents: [termComponent],
      remarkPlugins: [() => tree => annotate(tree, match, ({ name, matchedText }) => [{
        type: 'mdxJsxTextElement', name: 'GlossaryTerm', children: [],
        attributes: Object.entries({ name, label: matchedText, record: JSON.stringify(dictionary[name]) })
          .map(([name, value]) => ({ type: 'mdxJsxAttribute', name, value })),
      }])],
    },
    builderConfig: { plugins: [{
      name: 'annotation-words-export',
      setup(api) {
        api.processAssets({ stage: 'report', environments: ['node_md'] }, ({ assets, compilation, compiler }) => {
          function resolveUrl(url) {
            if (!url.startsWith('/')) return url;
            const [path, suffix = ''] = url.split(/(?=[?#])(.+)/, 2);
            const key = path.replace(/\.html$/, '');
            const target = routes.get(key) ?? routes.get(`${key}/`);
            const output = target && assets[target.filename] ? target.filename : path.slice(1);
            return `${base.replace(/\/$/, '')}/${output}${suffix}`;
          }
          for (const { filename, locale } of routes.values()) {
            if (!assets[filename]) continue;
            const source = assets[filename].source().toString();
            const output = exportPage(source, { dictionary, match, options: markdown, locale, resolveUrl });
            if (output !== source) compilation.updateAsset(filename, new compiler.webpack.sources.RawSource(output));
          }
        });
      },
    }] },
  };
}
