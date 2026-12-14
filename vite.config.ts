import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  css: {
    transformer: 'lightningcss',
    lightningcss: {
      drafts: {
        customMedia: true,
      },
    },
  },
  build: {
    cssMinify: 'lightningcss',
    target: 'es2022',
    minify: 'esbuild',
    modulePreload: {
      polyfill: false,
    },
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('src/apps/war-rooms')) return 'war-rooms';
          if (id.includes('src/apps/trace-explorer')) return 'trace-explorer';
          if (id.includes('src/apps/hub')) return 'hub';
          if (id.includes('src/engine')) return 'iso-engine';
        },
      },
    },
  },
});
