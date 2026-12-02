import { getUpdatePetPayload } from '../../src/data/pet.data.js';
import { soakThresholds } from '../../src/config/thresholds.js';
import { generateHtmlReport } from '../../src/utils/helpers.js';
import { runPetUpdate } from '../../src/utils/pet-scenario.js';

export const options = {
  vus: 3,
  duration: '5m',
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
  thresholds: soakThresholds,
};

export default function () {
  runPetUpdate(getUpdatePetPayload(10));
}

export function handleSummary(data) {
  return generateHtmlReport(data, 'soak-report', options);
}