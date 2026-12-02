import GithubSlugger from 'github-slugger';
import { toString } from 'mdast-util-to-string';
import remarkFrontmatter from 'remark-frontmatter';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkStringify from 'remark-stringify';
import { unified } from 'unified';
import { annotate, textNode } from './glossary.js';

const markdown = unified().use(remarkParse).use(remarkGfm).use(remarkFrontmatter).use(remarkStringify, { bullet: '-' });
const heading = (depth, value) => ({ type: 'heading', depth, children: [textNode(value)] });
const paragraph = value => ({ type: 'paragraph', children: [textNode(value)] });
const link = (value, url) => ({ type: 'link', url, children: [textNode(value)] });

export function exportPage(source, { dictionary, match, options, locale, resolveUrl }) {
  const tree = markdown.parse(source);
  const slugger = new GithubSlugger();
  function reserve(node) {
    if (node.type === 'heading') slugger.slug(toString(node));
    if (node.type === 'html') {
      for (const attr of node.value.matchAll(/\s(?:id|name)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
        slugger.slug(attr[1] ?? attr[2] ?? attr[3]);
      }
    }
    node.children?.forEach(reserve);
  }
  reserve(tree);
  const zh = locale.startsWith('zh');
  const section = zh ? '本页术语' : 'Glossary';
  slugger.slug(section);
  const appendix = new Map();
  annotate(tree, match, ({ name, matchedText }) => {
    const entry = dictionary[name];
    if (!appendix.has(name)) {
      const title = `${zh ? '术语：' : 'Term: '}${name}`;
      const nodes = [heading(3, title), paragraph(entry.summary)];
      if (entry.aliases?.length) nodes.push(paragraph(`${zh ? '别名：' : 'Aliases: '}${entry.aliases.join(zh ? '、' : ', ')}`));
      if (entry.details) nodes.push(...markdown.parse(entry.details).children);
      for (const [kind, label] of [['doc', zh ? '相关文档' : 'Documentation'], ['resource', zh ? '外部资源' : 'Resources']]) {
        const refs = entry.references?.filter(ref => ref.kind === kind);
        if (!refs?.length) continue;
        nodes.push({ type: 'paragraph', children: [{ type: 'strong', children: [textNode(label)] }] }, {
          type: 'list', ordered: false, children: refs.map(ref => ({ type: 'listItem', children: [{ type: 'paragraph', children: [link(ref.title, resolveUrl(ref.url))] }] })),
        });
      }
      nodes.forEach(reserve);
      const anchor = slugger.slug(`glossary-${name}`);
      if (options.mode !== 'inline') nodes.unshift({ type: 'html', value: `<a id="${anchor}"></a>` });
      appendix.set(name, { anchor, nodes });
    }
    if (options.mode !== 'inline') return [link(matchedText, `#${appendix.get(name).anchor}`)];
    const suffix = options.formatAnnotation ? options.formatAnnotation({ name, matchedText, entry, locale }) : zh ? `（${entry.summary}）` : ` (${entry.summary})`;
    if (!suffix) return [textNode(matchedText)];
    const fragment = markdown.parse(`x${suffix}`).children;
    if (fragment.length !== 1 || fragment[0].type !== 'paragraph') throw new Error('formatAnnotation must return inline Markdown');
    fragment[0].children[0].value = matchedText + fragment[0].children[0].value.slice(1);
    return fragment[0].children;
  });
  if (!appendix.size) return source;
  tree.children.push(heading(2, section), ...Array.from(appendix.values()).flatMap(({ nodes }) => nodes));
  return markdown.stringify(tree);
}
