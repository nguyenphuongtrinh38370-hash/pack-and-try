// Tests (demo mode, no key, no network to Clothsy): endpoints + validation rules.
const assert = require('assert');
const { server } = require('./server');
const port = 8792;
const base = `http://localhost:${port}`;
const post = (p, b) => fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(r => r.json());
server.listen(port, async () => {
  try {
    const caps = await fetch(base + '/api/capsules').then(r => r.json());
    assert.strictEqual(caps.mode, 'demo');
    assert.strictEqual(caps.capsules.nordic.garments.length, 3);
    assert.strictEqual(caps.capsules.maldives.garments.length, 3);
    const noConsent = await post('/api/tryon', { trip: 'nordic', garmentId: 'parka', personUrl: 'https://example.com/me.jpg', consent: false });
    assert.ok(/consent/.test(noConsent.error), 'consent required');
    const badUrl = await post('/api/tryon', { trip: 'nordic', garmentId: 'parka', personUrl: 'http://x/y.jpg', consent: true });
    assert.ok(/https/.test(badUrl.error), 'https URL required');
    const badGarment = await post('/api/tryon', { trip: 'nordic', garmentId: 'nope', personUrl: 'https://example.com/me.jpg', consent: true });
    assert.ok(/unknown trip\/garment/.test(badGarment.error), 'unknown garment rejected');
    const demo = await post('/api/tryon', { trip: 'nordic', garmentId: 'parka', personUrl: 'https://example.com/me.jpg', consent: true });
    assert.strictEqual(demo.mode, 'demo');
    assert.strictEqual(demo.demo, true);
    assert.ok(/NOT a try-on result/.test(demo.note), 'demo result honestly labelled');
    console.log('ALL TESTS PASSED (7 assertions)');
  } catch (e) { console.error('TEST FAILED:', e.message); process.exitCode = 1; }
  finally { server.close(); }
});
