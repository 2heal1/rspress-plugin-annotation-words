import { defineConfig } from '@rspress/core';
import { pluginAnnotationWords } from '../src/index.js';

export default defineConfig({
  root: 'example/docs', lang: 'zh', title: '术语卡片示例', llms: true,
  plugins: [pluginAnnotationWords({ wordsMapPath: 'example/words-map.json', markdown: {
    mode: process.env.INLINE_TERMS ? 'inline' : 'reference',
    formatAnnotation: ({ entry }) => `（${entry.summary}）`,
  } })],
});
