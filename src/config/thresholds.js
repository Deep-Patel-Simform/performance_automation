export const baselineThresholds = {
  http_req_duration: ['p(95)<500'], // 95% of requests must complete below 500ms
  http_req_failed: ['rate<0.01'],   // Error rate must be under 1%
};
export const loadThresholds = {
  http_req_duration: ['p(95)<800', 'p(99)<1500'], // 95% under 800ms, 99% under 1.5s
  http_req_failed: ['rate<0.02'],                  // Error rate below 2% under load
};

export const capacityThresholds = loadThresholds;
export const concurrencyThresholds = loadThresholds;
export const scalabilityThresholds = loadThresholds;
export const soakThresholds = loadThresholds;
export const volumeThresholds = loadThresholds;

export const exploratoryThresholds = {
  http_req_duration: ['p(95)<2000'],
  http_req_failed: ['rate<0.05'],
};