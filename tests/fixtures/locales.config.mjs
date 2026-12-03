import { pluginAnnotationWords } from 'rspress-plugin-annotation-words';

export default {
  title: 'Multilingual glossary', lang: 'en', base: '/site/', llms: process.env.WEB_ONLY !== '1',
  locales: ['en', 'zh', 'es'].map(lang => ({ lang, label: lang })),
  outDir: process.env.EXAMPLE_OUT_DIR,
  plugins: [pluginAnnotationWords({
    wordsMapPath: { en: 'example/en/words-map.json', zh: 'example/words-map.json' },
    exclude: [/^\/api(?:\/|$)/g],
  })],
};
