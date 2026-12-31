// Counts how often the scene prompt on the website was copied. It keeps one number and no data about people.
//   GET  /scene-prompt   { "count": 12 }
//   POST /scene-prompt   adds one, at most once a day for each address
// DATA: the folder that keeps the number. Addresses stay in memory, scrambled, until the day ends.
import { createHmac, randomBytes } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join } from 'node:path';

const folder = process.env.DATA ?? process.env.RAILWAY_VOLUME_MOUNT_PATH ?? './data', file = join(folder, 'scene-prompt.json');
const allowed = (process.env.ORIGINS ?? 'https://lisagh.github.io').split(',');
mkdirSync(folder, { recursive: true });
let count = 0;
// A missing file is a new counter. A broken one must stop the start, or it would be written over with a zero.
try { count = JSON.parse(readFileSync(file, 'utf8')).count; } catch (error) { if (error.code !== 'ENOENT') throw error; }
if (!Number.isSafeInteger(count)) throw new Error(`${file} has no number`);
let day = '', salt, seen = new Set();

const first = (request) => {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) { day = today; salt = randomBytes(32); seen = new Set(); }
  const address = request.headers['x-real-ip'] ?? request.socket.remoteAddress ?? '';
  const key = createHmac('sha256', salt).update(String(address)).digest('base64');
  if (seen.has(key) || seen.size >= 50_000) return false;
  seen.add(key);
  return true;
};

createServer((request, response) => {
  const origin = request.headers.origin, known = allowed.includes(origin);
  const answer = (status, body) => {
    response.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store', vary: 'Origin', ...(known && { 'access-control-allow-origin': origin }) });
    response.end(JSON.stringify(body));
  };
  request.resume();
  if (request.url !== '/scene-prompt') return answer(404, { error: 'Not found' });
  if (request.method === 'GET') return answer(200, { count });
  if (request.method !== 'POST') return answer(405, { error: 'Use GET or POST' });
  if (!known) return answer(403, { error: 'Only from the website' });
  if (first(request)) {
    try { writeFileSync(`${file}.new`, JSON.stringify({ count: count + 1 })); renameSync(`${file}.new`, file); count += 1; } catch (error) { console.error(error); return answer(500, { error: 'Not saved' }); }
  }
  answer(200, { count });
}).listen(process.env.PORT ?? 8787, () => console.log('Counting from', count));
