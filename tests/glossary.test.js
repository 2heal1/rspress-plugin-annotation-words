import { expect, test } from '@rstest/core';
import { compileGlossary } from '../src/glossary.js';

test('matches the longest term and explicit aliases without treating display aliases or regex punctuation as patterns', () => {
  const match = compileGlossary({
    '模块': { summary: '短词' },
    '模块入口': { summary: '长词', aliases: ['远程'], matchAliases: ['entry.js'] },
  });
  const text = '加载模块入口或模块，远程办公。用entry.js，不匹配 reentry.js、entryXjs、entry.js2 或 ENTRY.JS。';
  expect(match(text).map(({ name, matchedText }) => [name, matchedText])).toEqual([
    ['模块入口', '模块入口'], ['模块', '模块'], ['模块入口', 'entry.js'],
  ]);
});

test('rejects an alias shared by two terms instead of selecting by dictionary order', () => {
  expect(() => compileGlossary({ one: { summary: 'First', matchAliases: ['two'] }, two: { summary: 'Second' } })).toThrow(/two/);
});
