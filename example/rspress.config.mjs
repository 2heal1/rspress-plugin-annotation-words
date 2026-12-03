import { defineConfig } from '@rspress/core';
import { pluginAnnotationWords } from 'rspress-plugin-annotation-words';

const english = process.env.EXAMPLE_LANG === 'en';
export default defineConfig({
  root: english ? 'example/en/docs' : 'example/docs', base: '/docs/', lang: english ? 'en' : 'zh',
  title: english ? 'Glossary Cards' : '术语卡片示例', llms: true,
  outDir: process.env.EXAMPLE_OUT_DIR,
  plugins: [pluginAnnotationWords({ wordsMapPath: { en: 'example/en/words-map.json', zh: 'example/words-map.json' }, markdown: {
    mode: process.env.INLINE_TERMS ? 'inline' : 'reference',
    formatAnnotation: english ? undefined : ({ name, matchedText, entry }) => `（${matchedText === name ? '' : `${name}：`}${entry.summary}）`,
  } })],
});
