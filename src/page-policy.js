import { compileGlossary } from './glossary.js';

export const cleanRoute = path => path.split(/[?#]/, 1)[0].replace(/\/+$/, '').replace(/\.html$/, '').replace(/\/index$/, '') || '/';

export function createPagePolicy({ dictionaries, shared, language, locales, exclude, excludeReferencedDocs }) {
  const firstSegment = path => path.split(/[/?#]/)[1];
  const neutralRoute = path => {
    const route = cleanRoute(path);
    return locales.has(firstSegment(route)) ? route.slice(firstSegment(route).length + 1) || '/' : route;
  };
  function compileRule(rule) {
    if (rule instanceof RegExp) return new RegExp(rule.source, rule.flags.replace(/[gy]/g, ''));
    const pattern = neutralRoute(rule).split('*').map(part => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*');
    return new RegExp(`^${pattern}$`);
  }
  const pageRules = exclude.map(compileRule);
  const byLocale = new Map();
  function forLocale(locale, source) {
    const localize = url => url.startsWith('/') && locale !== language && !locales.has(firstSegment(url)) ? `/${locale}${url}` : url;
    const rules = new Map();
    const dictionary = Object.fromEntries(Object.entries(source.dictionary).map(([name, entry]) => {
      const references = entry.references?.map(ref => ({ ...ref, url: localize(ref.url) }));
      const patterns = (entry.exclude ?? []).map(compileRule);
      const targets = excludeReferencedDocs ? references?.filter(ref => ref.kind === 'doc' && ref.url.startsWith('/')).map(ref => cleanRoute(ref.url)) : [];
      if (patterns.length || targets?.length) rules.set(name, { patterns, targets });
      return [name, references ? { ...entry, references } : entry];
    }));
    return { dictionary, rules, match: source.match };
  }
  return ({ locale, routePath, disabled }) => {
    const source = shared ?? dictionaries.get(locale);
    if (disabled || !source) return;
    const route = neutralRoute(routePath);
    if (pageRules.some(rule => rule.test(route))) return;
    if (!byLocale.has(locale)) byLocale.set(locale, forLocale(locale, source));
    const { dictionary, rules, match } = byLocale.get(locale);
    const excluded = new Set();
    for (const [name, { patterns, targets }] of rules) {
      if (patterns.some(rule => rule.test(route)) || targets?.includes(cleanRoute(routePath))) excluded.add(name);
    }
    return { dictionary, match: excluded.size ? compileGlossary(Object.fromEntries(Object.entries(dictionary).filter(([name]) => !excluded.has(name)))) : match };
  };
}
