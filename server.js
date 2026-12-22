// Pack & Try — capsule-wardrobe try-on for travellers (HackTheFashion Global'26).
// Track: Try-On Commerce. A traveller picks a trip, builds a capsule wardrobe, and tries
// garments on her own photo via the Clothsy AI try-on API.
// Server keeps the Clothsy key server-side (never in the browser). No key => honest DEMO
// MODE: the flow runs end-to-end against labelled sample images, clearly marked as a demo.
// API docs: https://clothsyai.fabricvton.com/docs/api/  (base https://api.clothsyai.fabricvton.com/api/v1)
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8788;
const KEY = process.env.CLOTHSY_API_KEY || '';
const BASE = 'https://api.clothsyai.fabricvton.com/api/v1';

// Capsule wardrobes per trip (garment images are public sample URLs; replace with shop URLs).
const CAPSULES = {
  nordic: {
    trip: 'Nordic 17-Day — winter', garments: [
      { id: 'parka', title: 'Arctic parka, insulated', url: 'https://images.unsplash.com/photo-1547949003-9792a18a2601?w=800' },
      { id: 'knit', title: 'Chunky knit sweater', url: 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=800' },
      { id: 'thermals', title: 'Thermal base layer set', url: 'https://images.unsplash.com/photo-1519235106638-6e11a5b6a7e8?w=800' },
    ],
  },
  maldives: {
    trip: 'Maldives — beach', garments: [
      { id: 'dress', title: 'Linen resort dress', url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800' },
      { id: 'shirt', title: 'Breezy resort shirt', url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800' },
      { id: 'swim', title: 'Swim cover-up', url: 'https://images.unsplash.com/photo-1571902943202-507ec2618e38?w=800' },
    ],
  },
};

async function clothsy(pathname, method, body) {
  const res = await fetch(BASE + pathname, {
    method, headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Clothsy ${res.status}: ${data.error || JSON.stringify(data).slice(0, 200)}`);
  return data;
}

// Live try-on: person {url} + garment {url, title} -> poll until success/failed (max ~90s).
async function liveTryon(personUrl, garment) {
  const t = await clothsy('/tryons', 'POST', {
    person: { url: personUrl }, garment: { url: garment.url, title: garment.title }, consent: true,
  });
  const deadline = Date.now() + 90000;
  while (Date.now() < deadline) {
    await new Promise(r => setTimeout(r, 3000));
    const cur = await clothsy(`/tryons/${t.id}`, 'GET');
    if (cur.status === 'success') return { mode: 'live', tryonId: t.id, resultUrl: cur.resultUrl, creditsUsed: 1 };
    if (cur.status === 'failed') throw new Error('Clothsy try-on failed (credit refunded automatically): ' + JSON.stringify(cur).slice(0, 200));
  }
  throw new Error('Clothsy try-on timed out after 90s');
}

const PUBLIC = path.join(__dirname, 'public');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const send = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
  if (req.method === 'GET' && url.pathname === '/api/capsules') return send(200, { mode: KEY ? 'live' : 'demo', capsules: CAPSULES });
  if (req.method === 'POST' && url.pathname === '/api/tryon') {
    let body = '';
    req.on('data', c => (body += c));
    req.on('end', async () => {
      try {
        const { trip, garmentId, personUrl, consent } = JSON.parse(body || '{}');
        if (consent !== true) throw new Error('consent is required: only try on your own photo, as an adult');
        const capsule = CAPSULES[trip];
        const garment = capsule?.garments.find(g => g.id === garmentId);
        if (!garment) throw new Error('unknown trip/garment — pick from /api/capsules');
        if (!personUrl || !/^https:\/\//.test(personUrl)) throw new Error('personUrl must be a public https URL');
        if (!KEY) {
          // DEMO MODE — no fake result: returns the garment photo labelled as a demo.
          return send(200, { mode: 'demo', demo: true, resultUrl: garment.url, note: 'DEMO MODE: no Clothsy key set. This is the garment photo, NOT a try-on result. Set CLOTHSY_API_KEY for a live try-on (1 credit each).' });
        }
        return send(200, await liveTryon(personUrl, garment));
      } catch (e) { return send(400, { error: e.message }); }
    });
    return;
  }
  const file = path.join(PUBLIC, url.pathname === '/' ? 'index.html' : url.pathname);
  if (!file.startsWith(PUBLIC) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

if (require.main === module) server.listen(PORT, () => console.log(`pack-and-try on http://localhost:${PORT} (mode: ${KEY ? 'live' : 'demo'})`));
module.exports = { server, CAPSULES };
