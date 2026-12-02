import { getUpdatePetPayload } from '../../src/data/pet.data.js';
import { exploratoryThresholds } from '../../src/config/thresholds.js';
import { generateHtmlReport } from '../../src/utils/helpers.js';
import { runPetUpdate } from '../../src/utils/pet-scenario.js';

export const options = {
  stages: [
    { duration: '10s', target: 1 },
    { duration: '1s', target: 10 },
    { duration: '20s', target: 10 },
    { duration: '1s', target: 1 },
    { duration: '10s', target: 1 },
  ],
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
  thresholds: exploratoryThresholds,
};

export default function () {
  runPetUpdate(getUpdatePetPayload(10));
}

export function handleSummary(data) {
  return generateHtmlReport(data, 'spike-report');
}