import { Trend } from 'k6/metrics';

export const payloadSizeBytes = new Trend('payload_size_bytes', false);