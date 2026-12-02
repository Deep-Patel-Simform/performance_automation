import { getUpdatePetPayload } from '../../src/data/pet.data.js';
import { concurrencyThresholds } from '../../src/config/thresholds.js';
import { generateHtmlReport } from '../../src/utils/helpers.js';
import { runPetUpdate } from '../../src/utils/pet-scenario.js';

export const options = {
  vus: 10,
  duration: '30s',
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
  thresholds: concurrencyThresholds,
};

export default function () {
  runPetUpdate(getUpdatePetPayload(10));
}

export function handleSummary(data) {
  return generateHtmlReport(data, 'concurrency-report', options);
}