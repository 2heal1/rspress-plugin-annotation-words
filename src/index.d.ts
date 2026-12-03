import type { RspressPlugin } from '@rspress/core';

export interface WordEntry {
  summary: string;
  aliases?: string[];
  matchAliases?: string[];
  details?: string;
  references?: { kind: 'doc' | 'resource'; title: string; url: string }[];
}

export interface AnnotationOptions {
  wordsMapPath: string;
  markdown?: {
    mode?: 'reference' | 'inline';
    formatAnnotation?: (context: { name: string; matchedText: string; entry: WordEntry; locale: string }) => string;
  };
}

export function pluginAnnotationWords(options: AnnotationOptions): RspressPlugin;
