import { getUpdatePetPayload } from '../../src/data/pet.data.js';
import { scalabilityThresholds } from '../../src/config/thresholds.js';
import { generateHtmlReport } from '../../src/utils/helpers.js';
import { runPetUpdate } from '../../src/utils/pet-scenario.js';

export const options = {
  stages: [
    { duration: '10s', target: 1 },
    { duration: '15s', target: 1 },
    { duration: '10s', target: 3 },
    { duration: '15s', target: 3 },
    { duration: '10s', target: 5 },
    { duration: '15s', target: 5 },
    { duration: '10s', target: 8 },
    { duration: '15s', target: 8 },
    { duration: '10s', target: 0 },
  ],
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
  thresholds: scalabilityThresholds,
};

export default function () {
  runPetUpdate(getUpdatePetPayload(10));
}

export function handleSummary(data) {
  return generateHtmlReport(data, 'scalability-report', options);
}