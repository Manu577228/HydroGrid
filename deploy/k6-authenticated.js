import http from 'k6/http';
import { check, sleep, fail } from 'k6';
import { randomBytes } from 'k6/crypto';

const base = __ENV.HYDROGRID_BASE_URL || 'http://127.0.0.1:8080';
if (!/^http:\/\/(127\.0\.0\.1|localhost)(:[0-9]{1,5})?$/.test(base)) {
  throw new Error('Only an isolated loopback HTTP target is allowed');
}
const peak = Number(__ENV.HYDROGRID_VUS || '50');
if (![25, 50, 100].includes(peak)) throw new Error('Choose 25, 50 or 100 VUs');

export const options = {
  stages: [
    { duration: '20s', target: Math.min(10, peak) },
    { duration: '30s', target: Math.min(10, peak) },
    { duration: '30s', target: peak },
    { duration: '60s', target: peak },
    { duration: '20s', target: 0 },
  ],
  thresholds: {
    'http_req_failed{phase:workload}': ['rate<0.01'],
    checks: ['rate>0.99'],
    'http_req_duration{phase:workload}': ['p(95)<1000'],
    'http_req_duration{endpoint:dashboard}': ['p(95)<1000'],
  },
  maxRedirects: 0,
  summaryTrendStats: ['avg', 'med', 'p(95)', 'p(99)', 'max'],
};

function hex(bytes) {
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

export function setup() {
  const bytes = new Uint8Array(randomBytes(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const h = hex(bytes);
  const session = [h.slice(0,8), h.slice(8,12), h.slice(12,16), h.slice(16,20), h.slice(20)].join('-');
  const login = http.post(base + '/api/auth/demo', JSON.stringify({ role: 'COORDINATOR' }), {
    headers: {
      'Content-Type': 'application/json',
      'X-Demo-Session': session,
      'X-Demo-Owner': hex(new Uint8Array(randomBytes(32))),
    },
    tags: { phase: 'setup', name: 'demo-login' },
    timeout: '10s',
  });
  if (login.status !== 200) fail('Synthetic workspace login failed: HTTP ' + login.status);
  const token = login.json('token');
  if (typeof token !== 'string' || !token) fail('Missing synthetic workspace token');
  return { token };
}

const endpoints = [
  ['dashboard', '/api/dashboard?hours=6'],
  ['incidents', '/api/incidents'],
  ['units', '/api/units'],
  ['shelters', '/api/shelters'],
];

export default function (data) {
  for (const [name, path] of endpoints) {
    const response = http.get(base + path, {
      headers: { Authorization: 'Bearer ' + data.token },
      tags: { phase: 'workload', endpoint: name, name },
      timeout: '5s',
    });
    let valid = false;
    if (response.status === 200) {
      try {
        const body = response.json();
        valid = name === 'dashboard' ? !!body && !!body.summary && Array.isArray(body.units) : Array.isArray(body);
      } catch (_) { valid = false; }
    }
    check(response, { [name + ' HTTP 200']: r => r.status === 200, [name + ' expected JSON shape']: () => valid });
  }
  sleep(1);
}
