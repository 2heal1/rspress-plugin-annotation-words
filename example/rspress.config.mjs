import { defineConfig } from '@rspress/core';
import { pluginAnnotationWords } from 'rspress-plugin-annotation-words';

export default defineConfig({
  root: 'example/docs', base: '/docs/', lang: 'zh', title: '术语卡片示例', llms: true,
  outDir: process.env.EXAMPLE_OUT_DIR,
  plugins: [pluginAnnotationWords({ wordsMapPath: 'example/words-map.json', markdown: {
    mode: process.env.INLINE_TERMS ? 'inline' : 'reference',
    formatAnnotation: ({ name, matchedText, entry }) => `（${matchedText === name ? '' : `${name}：`}${entry.summary}）`,
  } })],
});
