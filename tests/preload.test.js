import test from 'node:test';
import assert from 'node:assert';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const files = folder => readdirSync(new URL(folder, root), { recursive: true })
  .filter(name => name.endsWith('.js')).map(name => `${folder}/${name}`);

test('index.html preloads every file the app imports', () => {
  const listed = [...readFileSync(new URL('index.html', root), 'utf8').matchAll(/rel="modulepreload" href="([^"]+)"/g)]
    .map(match => match[1]).sort();
  const wanted = [...files('src'), 'vendor/preact.js', 'vendor/supabase.js']
    .filter(name => name !== 'src/boot.js' && name !== 'src/app.js').sort();
  assert.deepStrictEqual(listed, wanted);
});
