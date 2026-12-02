import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { expect, test } from '@rstest/core';

const requireFromRoot = createRequire(join(process.cwd(), 'package.json'));
const rspress = join(dirname(requireFromRoot.resolve('@rspress/core/package.json')), 'bin/rspress.js');

function buildExample(mode) {
  const output = mkdtempSync(join(process.cwd(), '.example-test-'));
  try {
    execFileSync(process.execPath, [rspress, 'build', '-c', 'example/rspress.config.mjs', '--base', '/docs/'], {
      env: { ...process.env, EXAMPLE_OUT_DIR: output, INLINE_TERMS: mode === 'inline' ? '1' : '' },
    });
    const read = filename => readFileSync(join(output, filename), 'utf8');
    return { html: read('index.html'), md: read('index.md'), unmatched: read('config.md') };
  } finally {
    rmSync(output, { recursive: true, force: true });
  }
}

test('reference build: real HTML triggers and an ordered, deduplicated Markdown glossary', () => {
  const { md, html, unmatched } = buildExample('reference');
  expect(html.match(/<button\b[^>]*>远程入口<\/button>/g)).toHaveLength(2);
  expect(html).toMatch(/<button\b[^>]*>Remote Entry<\/button>/);
  expect(md).toContain('[远程入口](#术语远程入口-1)');
  expect(md).toContain('[Remote Entry](#术语远程入口-1)');
  expect(md.match(/^### .+$/gm)).toEqual(['### 术语：宿主', '### 术语：远程入口']);
  expect(md).toContain('`远程入口`、[远程入口](/docs/config.md) 或远程办公');
  expect(md).toContain('[入口配置](/docs/config.md)');
  expect(md).toContain('[Module Federation](https://module-federation.io/)');
  expect(unmatched).not.toContain('本页术语');
}, 60_000);

test('inline build: annotates the alias in place using the example formatter and retains rich details once', () => {
  const { md } = buildExample('inline');
  expect(md).toContain('Remote Entry（远程入口：远程模块对外暴露的入口文件。）');
  expect(md).not.toContain('[Remote Entry](#');
  expect(md.match(/`remoteEntry\.js`/g)).toHaveLength(1);
  expect(md).toContain('[入口配置](/docs/config.md)');
}, 60_000);
