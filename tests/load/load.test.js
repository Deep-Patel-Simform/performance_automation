import { sleep } from 'k6';
import { updatePet } from '../../src/api/pet.api.js';
import { getUpdatePetPayload } from '../../src/data/pet.data.js';
import { loadThresholds } from '../../src/config/thresholds.js';
import { generateHtmlReport } from '../../src/utils/helpers.js';

export const options = {
  stages: [
    { duration: '15s', target: 5 },  // Ramp-up: 0 to 5 VUs over 15s
    { duration: '30s', target: 5 },  // Steady load: hold 5 VUs for 30s
    { duration: '15s', target: 0 },  // Ramp-down: 5 to 0 VUs over 15s
  ],
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
  thresholds: loadThresholds,
};

export default function () {
  const payload = getUpdatePetPayload(10);
  updatePet(payload);
  sleep(1); // Simulate realistic user think time between requests
}

export function handleSummary(data) {
  return generateHtmlReport(data, 'load-report', options);
}