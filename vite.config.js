import { quintalCache } from './games/quintal/cache-build.js';
import { defineConfig } from 'vite';
import { resolve } from 'path';

// Relative base — funciona tanto em root quanto em subpath (GitHub Pages project site)
export default defineConfig({
  base: './',
  plugins: [quintalCache()],
  build: {
    rollupOptions: {
      input: {
        home:          resolve(__dirname, 'index.html'),
        maisum:        resolve(__dirname, 'games/maisum/index.html'),
        primeiraletra: resolve(__dirname, 'games/primeiraletra/index.html'),
        contaearrasta: resolve(__dirname, 'games/contaearrasta/index.html'),
        diretor: resolve(__dirname, 'games/quintal/diretor.html'),
        historia: resolve(__dirname, 'games/quintal/historia.html'),
        quintal:       resolve(__dirname, 'games/quintal/index.html'),
        cachorro:      resolve(__dirname, 'games/cachorro/index.html'),
        foguete:       resolve(__dirname, 'games/foguete/index.html'),
        casa:          resolve(__dirname, 'games/casa/index.html'),
        monstro:       resolve(__dirname, 'games/monstro/index.html'),
        flash:         resolve(__dirname, 'games/flash/index.html'),
      },
    },
  },
});
