import { defineConfig } from '@rstest/core';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  resolve: { alias: { '@rspress/core/runtime$': fileURLToPath(new URL('./tests/fixtures/runtime.js', import.meta.url)) } },
});
