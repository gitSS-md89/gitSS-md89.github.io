// Tests for the weather page's place lookup (weather/pins.js). Run: node --test weather/
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const P = require('./pins.js');

const DISTRICTS = [['Bhadrak', 'Odisha'], ['Bengaluru Urban', 'Karnataka']];
const TEXT = '560103|Bellandur|1|12.936|77.706\n756100|Bhadrak|0|21.05|86.50\n756133|Chandbali Bazar|0|20.786|86.751\n';
const table = () => P.createTable(DISTRICTS, TEXT);
const zipBody = { 'post code': '756133', places: [{ 'place name': 'Chandbali Bazar', latitude: '20.7833', longitude: '86.7667', state: 'Orisa' }] };

test('knows an Indian PIN: six digits, never starting with 0', () => {
  assert.equal(P.isIndianPin('756133'), true);
  assert.equal(P.isIndianPin(' 756 133 '), true);
  assert.equal(P.isIndianPin('056133'), false);
  assert.equal(P.isIndianPin('75613'), false);
  assert.equal(P.isIndianPin('Puri'), false);
});

test('table: finds a PIN, a name, and nothing for an unknown PIN', () => {
  const t = table();
  assert.equal(t.lookup('756133').name, 'Chandbali Bazar');
  assert.equal(t.lookup('756133').detail, 'Bhadrak, Odisha, India · PIN 756133');
  assert.equal(t.lookup('999999'), null);
  assert.deepEqual(t.byName('chand').map(p => p.inputLabel), ['756133']);
  assert.deepEqual(t.byName('ch'), []);
});

test('a PIN Zippopotam knows: its position, with district and state from the India Post table', async () => {
  const places = await P.searchPin('756133', { fetchJson: async () => ({ status: 200, body: zipBody }), loadTable: async () => table() });
  assert.equal(places.length, 1);
  assert.equal(places[0].detail, 'Bhadrak, Odisha, India · PIN 756133');
  assert.equal(places[0].latitude, 20.7833);
});

test('a PIN Zippopotam does not know (404, or 200 with no places) comes from the table', async () => {
  for (const answer of [{ status: 404, body: {} }, { status: 200, body: {} }]) {
    const places = await P.searchPin('560103', { fetchJson: async () => answer, loadTable: async () => table() });
    assert.equal(places[0].name, 'Bellandur');
    assert.equal(places[0].latitude, 12.936);
  }
});

test('when Zippopotam cannot be reached, the table still answers', async () => {
  const places = await P.searchPin('756133', { fetchJson: async () => { throw new TypeError('Failed to fetch'); }, loadTable: async () => table() });
  assert.equal(places[0].name, 'Chandbali Bazar');
});

test('an old state name from Zippopotam is shown by its current name', async () => {
  const places = await P.searchPin('751999', {
    fetchJson: async () => ({ status: 200, body: { places: [{ 'place name': 'X', latitude: '20.3', longitude: '85.8', state: 'Orisa' }] } }),
    loadTable: async () => table(),
  });
  assert.equal(places[0].detail, 'Odisha, India · PIN 751999');
});

test('a PIN nobody knows gives an empty list, and a broken table gives what Zippopotam had', async () => {
  assert.deepEqual(await P.searchPin('999999', { fetchJson: async () => ({ status: 404, body: {} }), loadTable: async () => table() }), []);
  const places = await P.searchPin('756133', { fetchJson: async () => ({ status: 200, body: zipBody }), loadTable: async () => { throw new Error('no data'); } });
  assert.equal(places[0].detail, 'Odisha, India · PIN 756133');
});

test('names: the world search first, then villages from the table when it found few', async () => {
  const world = [{ name: 'Chandbali', detail: 'Odisha, India', latitude: 20.77, longitude: 86.74 }];
  const out = await P.withLocalNames('Chandbali', world, async () => table());
  assert.deepEqual(out.map(p => p.name), ['Chandbali', 'Chandbali Bazar']);
  const many = [1, 2, 3].map(i => ({ name: 'P' + i, latitude: i, longitude: i }));
  assert.equal((await P.withLocalNames('Chandbali', many, async () => table())).length, 3);
});

test('the real India Post data file loads and covers the whole country', () => {
  const fs = require('node:fs');
  const vm = require('node:vm');
  const ctx = { self: {} };
  vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname, 'pin-data.js'), 'utf8'), ctx);
  const data = ctx.self.VATAAVARAN_PIN_DATA;
  const t = P.createTable(data.d, data.t);
  assert.equal(t.lookup('756133').detail, 'Bhadrak, Odisha, India · PIN 756133');
  assert.equal(t.lookup('560103').name, 'Bellandur');
  assert.equal(t.lookup('110001').name, 'New Delhi');
  assert.equal(t.lookup('744101').name, 'Port Blair');
  const maan = t.lookup('411057'); // in Pune; the source directory had it in Punjab
  assert.ok(Math.abs(maan.latitude - 18.55) < 0.2, String(maan.latitude));
  assert.ok(data.t.split('\n').filter(Boolean).length > 19000);
});
