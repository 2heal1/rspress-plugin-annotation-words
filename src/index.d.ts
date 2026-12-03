import type { RspressPlugin } from '@rspress/core';

export interface WordEntry {
  summary: string;
  aliases?: string[];
  matchAliases?: string[];
  details?: string;
  /** Skip this entry on matching locale-neutral routes; * matches any suffix or segment. */
  exclude?: string[];
  references?: { kind: 'doc' | 'resource'; title: string; url: string }[];
}

export interface AnnotationOptions {
  /** One shared dictionary, or one path per locale (unlisted locales are skipped). */
  wordsMapPath: string | Record<string, string>;
  /** Skip all annotations on matching normalized routes, in HTML and Markdown. */
  exclude?: (string | RegExp)[];
  /** Skip each entry on its own internal doc reference targets. Default: true. */
  excludeReferencedDocs?: boolean;
  markdown?: {
    mode?: 'reference' | 'inline';
    formatAnnotation?: (context: { name: string; matchedText: string; entry: WordEntry; locale: string }) => string;
  };
}

export function pluginAnnotationWords(options: AnnotationOptions): RspressPlugin;
