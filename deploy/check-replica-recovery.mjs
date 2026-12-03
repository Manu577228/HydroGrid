// Node 22+; disposable local Compose project only. Never target production.
import assert from 'node:assert/strict';
import { randomUUID, randomBytes } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const project = 'hydrogrid-recovery';
assert.equal(process.env.HYDROGRID_RECOVERY_CONFIRM, 'disposable-local');
const ports = [18080, 18082];
const bases = ports.map(p => 'http://127.0.0.1:' + p);
const env = { ...process.env, HYDROGRID_PORT: String(ports[0]),
  HYDROGRID_REPLICA_PORT: String(ports[1]), HYDROGRID_JWT_SECRET: randomBytes(48).toString('hex'),
  HYDROGRID_DB_PASSWORD: randomBytes(24).toString('hex'),
  HYDROGRID_IUDX_CLIENT_ID: '', HYDROGRID_IUDX_CLIENT_SECRET: '',
  HYDROGRID_OPERATOR_ACCOUNTS: '', HYDROGRID_FIELD_ACCESS_CODE: '' };
const compose = (...args) => execFileSync('docker', ['compose', '-p', project, '-f', 'compose.yaml',
  '-f', 'compose.scaling.yaml', ...args], { env, stdio: 'inherit', timeout: 600000 });
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function request(base, path, token, body, extra = {}) {
  const response = await fetch(base + path, { method: body ? 'POST' : 'GET',
    headers: { ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {}), ...extra },
    body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(10000), redirect: 'error' });
  assert.equal(response.status, 200, path + ' returned ' + response.status);
  return response.json();
}
async function healthy(base) {
  for (let i = 0; i < 60; i++) {
    try { await request(base, '/api/health'); return; } catch { await delay(1000); }
  }
  throw Error('Replica not healthy: ' + base);
}
async function workspace() {
  const session = randomUUID();
  const { token } = await request(bases[0], '/api/auth/demo', null, { role: 'COORDINATOR' },
    { 'X-Demo-Session': session, 'X-Demo-Owner': randomBytes(32).toString('hex') });
  return { session, token };
}
function report() {
  return { clientId: randomUUID(), summary: 'Synthetic recovery exercise', hazard: 'FLOOD',
    people: 3, medical: false, vulnerable: false, depthCm: 65, immediateDanger: false,
    lat: 12.9778, lng: 77.6122 };
}
const sockets = [];
async function subscribe(base, workspace) {
  const socket = new WebSocket(base.replace('http:', 'ws:') + '/ws', 'v12.stomp');
  sockets.push(socket);
  const frames = [];
  socket.addEventListener('message', e => frames.push(...String(e.data).split('\0').map(f => f.trim()).filter(Boolean)));
  await until(() => socket.readyState === WebSocket.OPEN, 'WebSocket connect');
  socket.send('CONNECT\naccept-version:1.2\nAuthorization:Bearer ' + workspace.token + '\n\n\0');
  await until(() => frames.some(f => f.startsWith('CONNECTED')), 'STOMP connected');
  socket.send('SUBSCRIBE\nid:1\ndestination:/topic/updates/' + workspace.session + '\n\n\0');
  return { socket, frames };
}
async function until(predicate, label) {
  for (let i = 0; i < 150; i++) { if (predicate()) return; await delay(100); }
  throw Error('Timeout: ' + label);
}
function event(inbox, id) {
  return inbox.frames.some(f => f.startsWith('MESSAGE') && f.includes('SOS_REPORTED') && f.includes(id));
}
function receipts(id) {
  return execFileSync('docker', ['compose', '-p', project, '-f', 'compose.yaml', '-f', 'compose.scaling.yaml',
    'exec', '-T', 'db', 'psql', '-U', 'hydrogrid', '-d', 'hydrogrid', '-Atc',
    "SELECT r.instance_id FROM realtime_delivery_receipts r JOIN realtime_outbox e ON e.id=r.event_id WHERE e.entity_id='" + id + "' AND e.event_type='SOS_REPORTED' ORDER BY r.instance_id"],
    { env, encoding: 'utf8', timeout: 10000 }).trim().split('\n').filter(Boolean);
}
const existing = execFileSync('docker', ['ps', '-aq', '--filter', 'label=com.docker.compose.project=' + project], { encoding: 'utf8' }).trim();
assert.equal(existing, '', 'Refusing to modify an existing recovery project');
const volume = execFileSync('docker', ['volume', 'ls', '-q', '--filter', 'label=com.docker.compose.project=' + project], { encoding: 'utf8' }).trim();
assert.equal(volume, '', 'Refusing to modify an existing recovery volume');
try {
  compose('up', '-d', '--build', '--wait');
  await Promise.all(bases.map(healthy));
  const w = await workspace(), other = await workspace();
  const a = await subscribe(bases[0], w), b = await subscribe(bases[1], w), foreign = await subscribe(bases[1], other);
  // Wait for subscription registration before the first committed report.
  await delay(1200);
  const first = await request(bases[0], '/api/incidents', w.token, report());
  await until(() => event(a, first.id) && event(b, first.id), 'both replicas deliver first event');
  await until(() => receipts(first.id).join(',') === 'app-a,app-b', 'both receipts');
  assert(!event(foreign, first.id), 'foreign workspace received event');
  console.log('PASS cross-instance committed delivery and scoped subscriptions');
  compose('kill', '-s', 'SIGKILL', 'replica');
  const second = await request(bases[0], '/api/incidents', w.token, report());
  await until(() => event(a, second.id), 'surviving replica delivery');
  await until(() => receipts(second.id).join(',') === 'app-a', 'only surviving receipt');
  compose('up', '-d', 'replica');
  await healthy(bases[1]);
  const recovered = await subscribe(bases[1], w);
  // Reconnect correctness is REST reconciliation, even if a broker handoff
  // happens in the short interval before the client subscribes.
  const list = await request(bases[1], '/api/incidents', w.token);
  assert(list.some(i => i.id === second.id), 'committed state missing after restart');
  await until(() => receipts(second.id).join(',') === 'app-a,app-b', 'restarted relay receipt');
  const third = await request(bases[1], '/api/incidents', w.token, report());
  await until(() => event(a, third.id) && event(recovered, third.id), 'post-restart delivery on both nodes');
  console.log('PASS SIGKILL recovery, durable relay receipt, REST reconciliation and resumed live delivery');
} finally {
  for (const socket of sockets) { try { socket.close(); } catch {} }
  compose('down', '-v');
}
