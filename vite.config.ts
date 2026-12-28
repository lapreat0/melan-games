import { defineConfig } from 'vite';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
const sw = {
  name: 'sw', apply: 'build' as const,
  closeBundle() {
    const lista: Record<string, string> = {};
    const andar = (d: string) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) andar(p); else { const r = relative('dist', p).replace(/\\/g, '/'); if (r !== 'sw.js' && !r.startsWith('.')) lista[r] = createHash('sha1').update(readFileSync(p)).digest('hex').slice(0, 10); } } };
    andar('dist');
    writeFileSync('dist/sw.js', readFileSync('sw.modelo.js', 'utf8').replace('__ARQUIVOS__', JSON.stringify(lista)));
  },
};
export default defineConfig({ base: './', plugins: [sw], oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } } as any, build: { target: 'es2021', chunkSizeWarningLimit: 900 } });
