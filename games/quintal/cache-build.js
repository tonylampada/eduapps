import { falas } from './falas.js';
import { lines as film } from './voo.js';
import { lines, voiceFile } from './story.js';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const page = 'games/quintal/index.html';
const clips = 'corre pula late pega senta deita danca de-novo para noite dia musica'.split(' ');

export function quintalCache() {
  return {
    name: 'quintal-cache',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      // Follow only the game's static imports. Optional speech models stay on demand.
      const files = new Set([page]);
      function visit(name) {
        if (files.has(name)) return;
        files.add(name);
        const chunk = bundle[name];
        if (chunk?.type !== 'chunk') return;
        chunk.imports.forEach(visit);
        chunk.viteMetadata.importedAssets.forEach(visit);
        chunk.viteMetadata.importedCss.forEach(visit);
      }
      const html = bundle[page].source;
      // The first release serves index.html cache-first. A fresh entry URL
      // lets returning visitors open the adventure on the first tap.
      for (const name of ['aventura', 'aventuras']) {
        const adventure = 'games/quintal/' + name + '.html';
        this.emitFile({ type: 'asset', fileName: adventure, source: html });
        files.add(adventure);
      }
      const home = bundle['index.html'];
      home.source = home.source.replace('href="./games/quintal/"', 'href="./games/quintal/aventuras.html"');
      for (const [, name] of html.matchAll(/(?:src|href)="\.\.\/\.\.\/(assets\/[^"]+)"/g)) visit(name);

      const worker = readFileSync(resolve('games/quintal/cache-worker.js'), 'utf8');
      const hash = createHash('sha256').update(worker).update(html);
      for (const [name, folder, script] of [
        ['historia', 'piloto', film],
        ['diretor', 'caixa', falas],
      ]) {
        const storyPage = 'games/quintal/' + name + '.html';
        const storyHtml = bundle[storyPage].source;
        files.add(storyPage);
        hash.update(storyHtml);
        for (const [, name] of storyHtml.matchAll(/(?:src|href)="\.\.\/\.\.\/(assets\/[^"]+)"/g)) visit(name);
        for (const key of Object.keys(script)) {
          const path = 'voice/quintal/' + folder + '/' + key + '.mp3';
          files.add(path);
          hash.update(readFileSync(resolve('public', path)));
        }
      }
      for (const clip of new Set([...clips, ...Object.keys(lines)])) {
        const path = `voice/quintal/${voiceFile(clip)}`;
        files.add(path);
        hash.update(readFileSync(resolve('public', path)));
      }
      const urls = [...files].sort().map((name) => '../../' + name);
      const version = hash.update(JSON.stringify(urls)).digest('hex').slice(0, 16);
      this.emitFile({
        type: 'asset',
        fileName: 'games/quintal/sw.js',
        source: `const version = "${version}", paths = ${JSON.stringify(urls)};\n${worker}`,
      });
    },
  };
}
