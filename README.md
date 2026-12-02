# Performance automation

Run a scenario with k6 (for example):

```powershell
k6 run tests\baseline\baseline.test.js
k6 run tests\load\load.test.js
k6 run tests\breakpoint\breakpoint.test.js
k6 run tests\capacity\capacity.test.js
k6 run tests\concurrency\concurrency.test.js
k6 run tests\scalability\scalability.test.js
k6 run tests\soak\soak.test.js
k6 run tests\spike\spike.test.js
k6 run tests\stress\stress.test.js
k6 run tests\volume\volume.test.js
```

Set `BASE_URL` to an environment you are authorized to load-test before running
these scenarios; the default endpoint is a public demo API. The stress,
breakpoint, spike, and soak profiles generate sustained or concentrated load,
so tune their VU counts and duration to suit your test environment.
The stress profile ramps to 200 VUs over 10 minutes, holds until minute 40,
then ramps down over 5 minutes. Run it only against a suitably provisioned,
authorized test environment.

Each run writes an HTML dashboard and raw k6 summary JSON to `reports\`. The
dashboard uses Chart.js for response and iteration percentiles, request-phase
timings, request/check/threshold outcomes, throughput, data transfer, VU range,
configured VU schedule, and custom trend metrics. Chart.js is loaded from a CDN,
so the HTML needs an internet connection to draw charts. The JSON summary and
metrics tables remain available offline. These are aggregate end-of-run
metrics, not time-series graphs; collect server CPU and memory separately from
the system under test.