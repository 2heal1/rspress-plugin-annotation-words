import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative } from 'node:path';
import { expect, test } from '@rstest/core';
import { JSDOM } from 'jsdom';
import { lint } from 'markdownlint/sync';

const requireFromRoot = createRequire(join(process.cwd(), 'package.json'));
const rspress = join(dirname(requireFromRoot.resolve('@rspress/core/package.json')), 'bin/rspress.js');

function buildExample(mode) {
  const output = mkdtempSync(join(process.cwd(), '.example-test-'));
  try {
    execFileSync(process.execPath, [rspress, 'build', '-c', 'example/rspress.config.mjs', '--base', '/docs/'], {
      env: { ...process.env, EXAMPLE_OUT_DIR: output, INLINE_TERMS: mode === 'inline' ? '1' : '' },
    });
    const read = filename => readFileSync(join(output, filename), 'utf8');
    const md = read('index.md');
    const pages = { 'index.md': md, 'config.md': read('config.md'), 'links.md': read('links.md') };
    const diagnostics = lint({ strings: pages, config: {
      default: false, MD018: true, MD023: true, MD039: true, MD042: true, MD051: true, MD052: true,
    } });
    for (const filename of Object.keys(pages)) expect(diagnostics[filename], filename).toEqual([]);
    let rendered;
    if (mode === 'reference') {
      const input = join(output, 'reader-input');
      mkdirSync(input);
      writeFileSync(join(input, 'index.md'), md);
      execFileSync(process.execPath, [rspress, 'build', relative(process.cwd(), input), '-c', 'tests/fixtures/reader.config.mjs'], {
        env: { ...process.env, EXAMPLE_OUT_DIR: join(output, 'reader') },
      });
      rendered = read('reader/index.html');
    }
    return { html: read('index.html'), md, unmatched: pages['config.md'], rendered, links: pages['links.md'], linksHtml: read('links.html') };
  } finally {
    rmSync(output, { recursive: true, force: true });
  }
}

test('reference build: real HTML triggers and an ordered, deduplicated Markdown glossary', () => {
  const { md, html, unmatched, rendered, links, linksHtml } = buildExample('reference');
  expect(html.match(/<button\b[^>]*>远程入口<\/button>/g)).toHaveLength(2);
  expect(html).toMatch(/<button\b[^>]*>Remote Entry<\/button>/);
  expect(md).not.toMatch(/<a\b/i);
  const { document } = new JSDOM(rendered).window;
  const references = [...document.querySelectorAll('p a[href^="#"]')];
  expect(references.map(ref => ref.textContent)).toEqual(['宿主', '远程入口', 'Remote Entry', '宿主', '远程入口']);
  for (const ref of references) {
    const id = decodeURIComponent(ref.hash.slice(1));
    const targets = [...document.querySelectorAll('[id]')].filter(target => target.id === id);
    expect(targets).toHaveLength(1);
    expect(targets[0].tagName).toBe('H3');
    expect(targets[0].nextElementSibling.textContent).toBe(ref.textContent === '宿主' ? '发起模块加载的应用。' : '远程模块对外暴露的入口文件。');
  }
  expect(md.match(/^### .+$/gm)).toEqual(['### glossary-宿主', '### glossary-远程入口-2']);
  expect(links).not.toMatch(/glossary-|本页术语/);
  expect(links).toContain('[远程入口](#配置)');
  expect(links).toContain('[**Remote Entry**][配置文档]');
  expect(links).toContain('[配置文档]: https://example.com/config');
  const authored = new JSDOM(linksHtml).window.document;
  expect(authored.querySelector('.aw-term')).toBeNull();
  expect([...authored.querySelectorAll('p a')].some(ref => ref.textContent === '远程入口' && decodeURIComponent(ref.hash) === '#配置')).toBe(true);
  expect(authored.querySelector('a[href="https://example.com/config"]')?.textContent).toContain('Remote Entry');
  expect(md).toContain('`远程入口`、[远程入口](/docs/config.md) 或远程办公');
  expect(md).toContain('[入口配置](/docs/config.md)');
  expect(md).toContain('[Module Federation](https://module-federation.io/)');
  expect(unmatched).not.toContain('本页术语');
}, 60_000);

test('inline build: annotates the alias in place using the example formatter and retains rich details once', () => {
  const { md, links } = buildExample('inline');
  expect(links).not.toMatch(/本页术语|远程模块对外暴露/);
  expect(md).toContain('Remote Entry（远程入口：远程模块对外暴露的入口文件。）');
  expect(md).not.toContain('[Remote Entry](#');
  expect(md.match(/`remoteEntry\.js`/g)).toHaveLength(1);
  expect(md).toContain('[入口配置](/docs/config.md)');
}, 60_000);
