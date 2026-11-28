import assert from 'node:assert/strict';

const base = process.argv[2] || 'http://127.0.0.1:3001';
const expectedUnlocked = process.argv[3] === 'unlocked';
const get = (path) => fetch(new URL(path, base), { cache: 'no-store' });

const statusResponse = await get('/api/status');
assert.equal(statusResponse.status, 200);
assert.match(statusResponse.headers.get('cache-control') || '', /no-store/);
const status = await statusResponse.json();
assert.equal(status.unlocked, expectedUnlocked);

for (const path of ['/api/letter', '/api/letter?preview=true&unlocked=true&now=9999999999999']) {
  const response = await get(path);
  assert.equal(response.status, expectedUnlocked ? 200 : 403);
  assert.match(response.headers.get('cache-control') || '', /no-store/);
  const body = await response.json();
  if (expectedUnlocked) {
    assert.equal(body.recipient, 'Jenny');
    assert.ok(body.paragraphs.length > 0);
  } else {
    assert.deepEqual(Object.keys(body), ['error']);
  }
}

for (const path of ['/preview', '/api/preview/letter']) {
  assert.equal((await get(path)).status, 404, 'Development preview must not exist in production');
}

const publicHtml = await (await get('/')).text();
assert.ok(!publicHtml.includes('Hay personas que llegan a nuestra vida'));
assert.ok(!publicHtml.includes('Que nunca te falten sueños'));
console.log(`PASS: production ${expectedUnlocked ? 'unlocked' : 'locked'}, private letter delivery, no-store, URL bypass rejected, preview unavailable, no dedication in initial HTML.`);
