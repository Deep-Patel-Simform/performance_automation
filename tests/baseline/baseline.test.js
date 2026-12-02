import { sleep } from 'k6';
import { updatePet } from '../../src/api/pet.api.js';
import { getUpdatePetPayload } from '../../src/data/pet.data.js';
import { baselineThresholds } from '../../src/config/thresholds.js';
import { generateHtmlReport } from '../../src/utils/helpers.js';

export const options = {
  vus: 2,
  duration: '15s',
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
  thresholds: baselineThresholds,
};

export default function () {
  const payload = getUpdatePetPayload(10);
  updatePet(payload);
  sleep(1);
}

export function handleSummary(data) {
  return generateHtmlReport(data, 'baseline-report', options);
}