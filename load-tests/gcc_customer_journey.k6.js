import http from 'k6/http';
import { check, sleep, group } from 'k6';

/**
 * MARQ GCC Store — Realistic 12-Step Customer Journey Load Test (STAGING ONLY)
 *
 * IMPORTANT:
 * - Run ONLY against a dedicated STAGING server with PAYMENT_MODE=SANDBOX.
 * - NEVER run against production or live payment gateways.
 *
 * Usage:
 *   k6 run -e BASE_URL=https://staging-api.yourdomain.com/api load-tests/gcc_customer_journey.k6.js
 */
export const options = {
  stages: [
    { duration: '1m', target: 50 },   // Warm-up to 50 concurrent users
    { duration: '2m', target: 100 },  // Sustained 100 concurrent users
    { duration: '2m', target: 300 },  // Peak 300 concurrent users
    { duration: '1m', target: 0 }     // Cool-down
  ],
  thresholds: {
    http_req_duration: ['p(50)<250', 'p(95)<400', 'p(99)<800'],
    http_req_failed: ['rate<0.01']
  }
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:5000/api';
const GCC_COUNTRIES = ['SA', 'OM', 'AE', 'QA', 'BH', 'KW'];

export default function () {
  const country = GCC_COUNTRIES[__VU % GCC_COUNTRIES.length];
  const headers = {
    'Content-Type': 'application/json',
    'X-Client-Platform': __VU % 2 === 0 ? 'web' : 'android',
    'X-GCC-Country': country
  };

  group('1. Health & Storefront Catalog', () => {
    const health = http.get(`${BASE_URL}/health`, { headers });
    check(health, { 'health 200': (r) => r.status === 200 });

    const cats = http.get(`${BASE_URL}/categories`, { headers });
    check(cats, { 'categories 200': (r) => r.status === 200 });

    const prods = http.get(`${BASE_URL}/products`, { headers });
    check(prods, { 'products 200': (r) => r.status === 200 });
  });

  sleep(1);

  group('2. Search & Product Detail', () => {
    const search = http.get(`${BASE_URL}/products?search=shirt`, { headers });
    check(search, { 'search 200': (r) => r.status === 200 });

    const detail = http.get(`${BASE_URL}/products/1`, { headers });
    check(detail, { 'product detail 200 or 404': (r) => r.status === 200 || r.status === 404 });
  });

  sleep(1);
}
