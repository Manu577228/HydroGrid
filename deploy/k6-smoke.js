import http from 'k6/http';
import { check, sleep } from 'k6';

const base = __ENV.HYDROGRID_BASE_URL || 'http://127.0.0.1:8080';
if (!/^http:\/\/(127\.0\.0\.1|localhost)(:[0-9]{1,5})?$/.test(base)) {
  throw new Error('Only an isolated loopback HTTP target is allowed');
}
export const options = {
  stages: [
    { duration: '15s', target: 10 },
    { duration: '30s', target: 10 },
    { duration: '15s', target: 25 },
    { duration: '30s', target: 25 },
    { duration: '15s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
    http_req_duration: ['p(95)<1000'],
  },
  maxRedirects: 0,
  summaryTrendStats: ['avg', 'med', 'p(95)', 'p(99)', 'max'],
};

export default function () {
  const responses = http.batch([
    ['GET', base + '/api/health', null, { tags: { name: 'health' }, timeout: '5s' }],
    ['GET', base + '/api/graph', null, { tags: { name: 'graph' }, timeout: '5s' }],
  ]);
  for (let i = 0; i < responses.length; i++) {
    const r = responses[i];
    check(r, {
      'HTTP 200': (v) => v.status === 200,
      'JSON response': (v) => String(v.headers['Content-Type'] || '').includes('application/json'),
    });
  }
  sleep(1);
}
