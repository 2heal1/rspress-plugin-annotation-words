const escapePattern = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wordChar = /[\p{Script=Latin}\p{N}_]/u;

export function compileGlossary(dictionary) {
  const terms = new Map();
  for (const [name, entry] of Object.entries(dictionary)) {
    if (!name.trim() || typeof entry?.summary !== 'string' || !entry.summary.trim()) {
      throw new Error(`Missing glossary name or summary: ${name}`);
    }
    for (const field of ['aliases', 'matchAliases', 'exclude']) {
      if (entry[field] !== undefined && (!Array.isArray(entry[field]) || !entry[field].every(value => typeof value === 'string' && value.trim()))) {
        throw new Error(`Invalid ${field} for ${name}`);
      }
    }
    for (const ref of entry.references ?? []) {
      if (!['doc', 'resource'].includes(ref.kind) || !ref.title || !/^(?:https?:\/\/|\/(?!\/))/i.test(ref.url)) {
        throw new Error(`Invalid reference for ${name}: expected doc/resource with a site path or HTTP(S) URL`);
      }
    }
    for (const term of [name, ...(entry.matchAliases ?? [])]) {
      if (terms.has(term) && terms.get(term) !== name) throw new Error(`Ambiguous glossary term: ${term}`);
      terms.set(term, name);
    }
  }
  const keys = [...terms.keys()].sort((left, right) => right.length - left.length);
  const pattern = new RegExp(keys.map(key => `${wordChar.test(key[0]) ? '(?<![\\p{Script=Latin}\\p{N}_])' : ''}${escapePattern(key)}${wordChar.test(key.at(-1)) ? '(?![\\p{Script=Latin}\\p{N}_])' : ''}`).join('|'), 'gu');
  return text => {
    if (!keys.length) return [];
    return Array.from(text.matchAll(pattern), match => ({ index: match.index, matchedText: match[0], name: terms.get(match[0]) }));
  };
}

const containers = new Set(['root', 'blockquote', 'list', 'listItem', 'paragraph', 'strong', 'emphasis', 'delete', 'table', 'tableRow', 'tableCell']);
export const textNode = value => ({ type: 'text', value });

export function annotate(tree, match, render) {
  function walk(parent) {
    if (!containers.has(parent.type)) return;
    parent.children = parent.children.flatMap(node => {
      if (node.type !== 'text') {
        walk(node);
        return [node];
      }
      const parts = [];
      let offset = 0;
      for (const found of match(node.value)) {
        if (found.index > offset) parts.push(textNode(node.value.slice(offset, found.index)));
        parts.push(...render(found));
        offset = found.index + found.matchedText.length;
      }
      if (!offset) return [node];
      if (offset < node.value.length) parts.push(textNode(node.value.slice(offset)));
      return parts;
    });
  }
  walk(tree);
}
