import http from 'k6/http';
import { check } from 'k6';
import { ENV } from '../config/environments.js';

export function updatePet(payload) {
  const url = `${ENV.baseUrl}/pet`;
  const params = {
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    tags: { name: 'UpdatePet' },
  };

  const res = http.put(url, payload, params);

  check(res, {
    [`status is ${res.status}`]: (r) => r.status === 200,
    'has valid pet id': (r) => r.json('id') !== undefined,
  });

  return res;
}