import { getUpdatePetPayload } from '../../src/data/pet.data.js';
import { volumeThresholds } from '../../src/config/thresholds.js';
import { payloadSizeBytes } from '../../src/utils/custom-metrics.js';
import { generateHtmlReport } from '../../src/utils/helpers.js';
import { runPetUpdate } from '../../src/utils/pet-scenario.js';

const volumeItems = 100;

export const options = {
  vus: 3,
  duration: '30s',
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
  thresholds: volumeThresholds,
};

export default function () {
  const payload = JSON.parse(getUpdatePetPayload(10));
  for (let index = 0; index < volumeItems; index += 1) {
    payload.photoUrls.push(`https://example.com/pet-photo/${index}.png`);
    payload.tags.push({ id: index + 1, name: `volume_tag_${index}` });
  }

  const serializedPayload = JSON.stringify(payload);
  payloadSizeBytes.add(serializedPayload.length);
  runPetUpdate(serializedPayload);
}

export function handleSummary(data) {
  return generateHtmlReport(data, 'volume-report', options);
}