// Sheshnaag checks for the pages on gitss-md89.github.io (GitHub Pages cannot send headers, so each page carries its own policy).
// Run: node --test _tests/sheshnaag.test.mjs   (Jekyll does not publish folders that start with _)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const csp = html => (html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/) || [])[1] || '';

for(const page of ['index.html', 'bazar-hisab/index.html', 'vishwas-vinimay/index.html', 'mansooba/index.html', 'mansooba/chennai.html']){
  test(`${page}: has its own policy; no plugins, no base tricks, no outside frames`, () => {
    const p = csp(read(page));
    assert.ok(p, 'policy present');
    assert.match(p, /object-src 'none'|default-src 'none'/);
    assert.match(p, /base-uri 'none'/);
    assert.ok(/frame-src 'none'|default-src 'none'/.test(p));
  });
}

test('Vataavaran may talk only to its weather and PIN services', () => {
  const p = csp(read('index.html'));
  const connect = p.match(/connect-src ([^;]+)/)[1].trim().split(/\s+/).sort();
  assert.deepEqual(connect, ['https://air-quality-api.open-meteo.com', 'https://api.open-meteo.com', 'https://api.zippopotam.us', 'https://geocoding-api.open-meteo.com']);
  for(const host of ['api.open-meteo.com', 'geocoding-api.open-meteo.com', 'air-quality-api.open-meteo.com'])
    assert.ok(read('index.html').includes(host), host + ' is really used');
  assert.ok(read('weather/pins.js').includes('api.zippopotam.us'));
});

test('Bazar Hisab and Vishwas Vinimay fetch nothing from outside', () => {
  assert.match(csp(read('bazar-hisab/index.html')), /connect-src 'self'/);
  assert.match(csp(read('vishwas-vinimay/index.html')), /connect-src 'none'/);
});

test('Mansooba here only points to its home; no real trip is published', () => {
  for(const f of ['mansooba/index.html', 'mansooba/chennai.html', 'mansooba/README.md', 'mansooba/manifest.webmanifest', 'mansooba/sw.js']){
    const t = read(f);
    for(const w of ['Puri', 'Chennai', 'Chandbali', 'Chepauk', 'Marathon']) assert.ok(!t.includes(w), `${f} mentions ${w}`);
  }
  assert.match(read('mansooba/index.html'), /url=https:\/\/samanvaybhaarat\.co\/mansooba\//);
  assert.match(read('mansooba/sw.js'), /unregister\(\)/, 'the old offline copy is cleared from phones');
});
