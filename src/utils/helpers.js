import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';

const trendMetrics = [
  'http_req_duration',
  'iteration_duration',
  'http_req_blocked',
  'http_req_connecting',
  'http_req_tls_handshaking',
  'http_req_sending',
  'http_req_waiting',
  'http_req_receiving',
];

const trendStats = ['avg', 'min', 'med', 'p(90)', 'p(95)', 'p(99)', 'max'];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getMetric(data, name) {
  return data.metrics && data.metrics[name];
}

function getValue(data, metricName, valueName) {
  const metric = getMetric(data, metricName);
  return metric && metric.values ? metric.values[valueName] : undefined;
}

function getChecks(group) {
  if (!group) return [];
  const nestedChecks = (group.groups || []).reduce((allChecks, child) => {
    return allChecks.concat(getChecks(child));
  }, []);
  return (group.checks || []).concat(nestedChecks);
}

function formatNumber(value, digits = 2) {
  return typeof value === 'number' && isFinite(value) ? value.toFixed(digits) : '-';
}

function formatBytes(value) {
  if (typeof value !== 'number' || !isFinite(value)) return '-';
  return `${(value / 1024 / 1024).toFixed(2)} MB`;
}

function durationInSeconds(duration) {
  if (typeof duration !== 'string') return undefined;
  const match = duration.match(/^(\d+(?:\.\d+)?)(ms|s|m|h)$/);
  if (!match) return undefined;
  const unitSeconds = { ms: 0.001, s: 1, m: 60, h: 3600 };
  return Number(match[1]) * unitSeconds[match[2]];
}

function formatDuration(seconds) {
  if (seconds > 0 && seconds % 3600 === 0) return `${seconds / 3600} h`;
  if (seconds > 0 && seconds % 60 === 0) return `${seconds / 60} min`;
  return `${seconds} s`;
}

function getWorkloadSchedule(profile) {
  if (profile && Array.isArray(profile.stages) && profile.stages.length) {
    let elapsed = 0;
    let target = 0;
    const labels = ['0 s'];
    const values = [0];
    for (const stage of profile.stages) {
      const duration = durationInSeconds(stage.duration);
      if (duration === undefined || typeof stage.target !== 'number') return undefined;
      elapsed += duration;
      target = stage.target;
      labels.push(formatDuration(elapsed));
      values.push(target);
    }
    return { labels, values };
  }

  if (profile && typeof profile.vus === 'number' && profile.duration) {
    const duration = durationInSeconds(profile.duration);
    if (duration === undefined) return undefined;
    return { labels: ['0 s', formatDuration(duration)], values: [profile.vus, profile.vus] };
  }
  return undefined;
}

function getDashboardCharts(data, profile) {
  const charts = [];
  const addChart = (id, title, type, labels, values, unit, datasetLabel) => {
    if (values.some((value) => typeof value === 'number' && isFinite(value))) {
      charts.push({ id, title, type, labels, values, unit, datasetLabel });
    }
  };
  const schedule = getWorkloadSchedule(profile);
  if (schedule) {
    charts.push({
      id: 'configured-vu-schedule',
      title: 'Configured VU schedule',
      type: 'line',
      labels: schedule.labels,
      values: schedule.values,
      unit: 'VUs',
      xAxisTitle: 'Elapsed time',
      datasetLabel: 'Planned virtual users',
    });
  }
  const duration = getMetric(data, 'http_req_duration');
  if (duration && duration.values) {
    const stats = ['avg', 'min', 'med', 'p(90)', 'p(95)', 'p(99)', 'max'];
    addChart('response-time-percentiles', 'HTTP response time percentiles', 'bar',
      ['Average', 'Minimum', 'Median', 'P90', 'P95', 'P99', 'Maximum'],
      stats.map((stat) => duration.values[stat]), 'ms', 'Response time');
  }

  const phases = ['blocked', 'connecting', 'tls_handshaking', 'sending', 'waiting', 'receiving'];
  addChart('request-phase-breakdown', 'Average HTTP request phases', 'bar',
    phases.map((phase) => phase.replace(/_/g, ' ')),
    phases.map((phase) => getValue(data, `http_req_${phase}`, 'avg')), 'ms', 'Average duration');

  const iterations = getMetric(data, 'iteration_duration');
  if (iterations && iterations.values) {
    const stats = ['avg', 'med', 'p(90)', 'p(95)', 'p(99)', 'max'];
    addChart('iteration-duration', 'Iteration duration percentiles', 'bar',
      ['Average', 'Median', 'P90', 'P95', 'P99', 'Maximum'],
      stats.map((stat) => iterations.values[stat]), 'ms', 'Iteration duration');
  }

  addChart('throughput', 'Throughput', 'bar',
    ['Requests / second', 'Iterations / second'],
    [getValue(data, 'http_reqs', 'rate'), getValue(data, 'iterations', 'rate')],
    'per second', 'Rate');

  const requestCount = getValue(data, 'http_reqs', 'count');
  const failureRate = getValue(data, 'http_req_failed', 'rate');
  if (typeof requestCount === 'number' && typeof failureRate === 'number') {
    const failedRequests = Math.round(requestCount * failureRate);
    addChart('request-outcomes', 'Request outcomes', 'doughnut', ['Successful', 'Failed'],
      [Math.max(requestCount - failedRequests, 0), failedRequests], 'requests', 'Requests');
  }

  const statusChecks = getChecks(data.root_group).filter((check) => {
    return typeof check.name === 'string' && check.name.indexOf('status is ') === 0;
  });
  if (statusChecks.length) {
    addChart('http-status-codes', 'HTTP response status distribution', 'bar',
      statusChecks.map((check) => {
        const status = check.name.slice('status is '.length);
        return status === '0' ? 'No response (0)' : `HTTP ${status}`;
      }),
      statusChecks.map((check) => check.passes + check.fails),
      'responses', 'Response count');
  }

  const checks = getMetric(data, 'checks');
  if (checks && checks.values) {
    addChart('check-outcomes', 'Check outcomes', 'doughnut', ['Passed', 'Failed'],
      [checks.values.passes, checks.values.fails], 'checks', 'Checks');
  }

  const thresholdResults = Object.keys(data.metrics || {}).reduce((counts, metricName) => {
    const thresholds = getMetric(data, metricName).thresholds || {};
    Object.keys(thresholds).forEach((expression) => {
      if (thresholds[expression].ok) counts.passed += 1;
      else counts.failed += 1;
    });
    return counts;
  }, { passed: 0, failed: 0 });
  if (thresholdResults.passed + thresholdResults.failed > 0) {
    addChart('threshold-outcomes', 'Threshold outcomes', 'doughnut', ['Passed', 'Failed'],
      [thresholdResults.passed, thresholdResults.failed], 'thresholds', 'Thresholds');
  }

  const receivedBytes = getValue(data, 'data_received', 'count');
  const sentBytes = getValue(data, 'data_sent', 'count');
  addChart('data-volume', 'Data transferred', 'bar', ['Received', 'Sent'],
    [receivedBytes, sentBytes].map((value) => typeof value === 'number' ? value / 1024 / 1024 : value),
    'MB', 'Total data');
  const receivedRate = getValue(data, 'data_received', 'rate');
  const sentRate = getValue(data, 'data_sent', 'rate');
  addChart('data-throughput', 'Data transfer rate', 'bar', ['Received', 'Sent'],
    [receivedRate, sentRate].map((value) => typeof value === 'number' ? value / 1024 : value),
    'KB/s', 'Transfer rate');

  const vus = getMetric(data, 'vus');
  const vusMax = getMetric(data, 'vus_max');
  if ((vus && vus.values) || (vusMax && vusMax.values)) {
    const values = vus && vus.values ? vus.values : vusMax.values;
    addChart('virtual-users', 'Virtual user range', 'bar', ['Minimum', 'Peak'],
      [values.min, values.max], 'VUs', 'Virtual users');
  }

  const standardTrends = trendMetrics.concat(['iteration_duration']);
  const customTrends = Object.keys(data.metrics || {}).filter((name) => {
    return data.metrics[name].type === 'trend' && !standardTrends.some((standardName) => {
      return name === standardName || name.indexOf(`${standardName}{`) === 0;
    });
  });
  if (customTrends.length) {
    addChart('custom-trends', 'Custom trend metrics (average)', 'bar', customTrends,
      customTrends.map((name) => getValue(data, name, 'avg')), 'metric units', 'Average');
  }

  return charts;
}

function renderDashboard(charts) {
  if (!charts.length) return '';
  return `
    <section class="panel">
      <h2>Performance dashboard</h2>
      <p class="description">VU schedule shows the configured workload; other charts use aggregate run metrics.</p>
      <div class="dashboard-grid">
        ${charts.map((chart) => `
          <article class="chart-card">
            <h3>${escapeHtml(chart.title)}</h3>
            <div class="canvas-wrap"><canvas id="${escapeHtml(chart.id)}" aria-label="${escapeHtml(chart.title)}"></canvas></div>
          </article>`).join('')}
      </div>
    </section>`;
}

function renderTrendTable(data) {
  const names = Object.keys(data.metrics || {}).filter((name) => getMetric(data, name).type === 'trend');
  const headers = trendStats.map((stat) => `<th>${escapeHtml(stat)}</th>`).join('');
  const rows = names.map((name) => {
    const metric = getMetric(data, name);
    const values = metric.values || {};
    const unit = metric.contains === 'time' ? 'ms' : 'value';
    return `<tr><th scope="row">${escapeHtml(name)}</th><td>${unit}</td>${trendStats.map((stat) => `<td>${formatNumber(values[stat])}</td>`).join('')}</tr>`;
  }).join('');

  if (!rows) return '';
  return `
    <section class="panel">
      <h2>Trend metrics</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Metric</th><th>Unit</th>${headers}</tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>`;
}

function renderTrafficTable(data) {
  const names = Object.keys(data.metrics || {}).filter((name) => {
    const type = getMetric(data, name).type;
    return type === 'counter' || type === 'gauge';
  });
  const rows = names.map((name) => {
    const metric = getMetric(data, name);
    const values = metric.values || {};
    let total = '-';
    let rate = '-';
    let min = '-';
    let max = '-';
    if (metric.type === 'counter') {
      total = name === 'data_received' || name === 'data_sent' ? formatBytes(values.count) : formatNumber(values.count, 0);
      rate = name === 'data_received' || name === 'data_sent'
        ? `${formatNumber((values.rate || 0) / 1024)} KB/s`
        : `${formatNumber(values.rate)}/s`;
    } else {
      total = formatNumber(values.value, 0);
      min = formatNumber(values.min, 0);
      max = formatNumber(values.max, 0);
    }
    return `<tr><th scope="row">${escapeHtml(name)}</th><td>${escapeHtml(metric.type)}</td><td>${total}</td><td>${rate}</td><td>${min}</td><td>${max}</td></tr>`;
  }).join('');

  if (!rows) return '';
  return `
    <section class="panel">
      <h2>Traffic and load</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Metric</th><th>Type</th><th>Total / current</th><th>Rate</th><th>Min</th><th>Max</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>`;
}

function renderQualityTable(data) {
  const names = Object.keys(data.metrics || {}).filter((name) => getMetric(data, name).type === 'rate');
  const rows = names.map((name) => {
    const values = getMetric(data, name).values || {};
    const rate = typeof values.rate === 'number' ? `${formatNumber(values.rate * 100)}%` : '-';
    const failedRequests = Math.round((values.rate || 0) * (getValue(data, 'http_reqs', 'count') || 0));
    const passed = name === 'http_req_failed'
      ? formatNumber(Math.max((getValue(data, 'http_reqs', 'count') || 0) - failedRequests, 0), 0)
      : formatNumber(values.passes, 0);
    const failed = name === 'http_req_failed' ? formatNumber(failedRequests, 0) : formatNumber(values.fails, 0);
    return `<tr><th scope="row">${escapeHtml(name)}</th><td>${rate}</td><td>${passed}</td><td>${failed}</td></tr>`;
  }).join('');

  if (!rows) return '';
  return `
    <section class="panel">
      <h2>Reliability and checks</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Metric</th><th>Rate</th><th>Pass samples</th><th>Fail samples</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>`;
}

function renderStatusTable(data) {
  const rows = getChecks(data.root_group)
    .filter((check) => typeof check.name === 'string' && check.name.indexOf('status is ') === 0)
    .map((check) => {
      const status = check.name.slice('status is '.length);
      return `<tr><th scope="row">${escapeHtml(status === '0' ? 'No response (0)' : `HTTP ${status}`)}</th><td>${formatNumber(check.passes + check.fails, 0)}</td><td>${formatNumber(check.passes, 0)}</td><td>${formatNumber(check.fails, 0)}</td></tr>`;
    }).join('');

  if (!rows) return '';
  return `
    <section class="panel">
      <h2>HTTP response status codes</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Status</th><th>Responses</th><th>200 checks passed</th><th>200 checks failed</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>`;
}

function renderThresholds(data) {
  const rows = Object.keys(data.metrics || {}).reduce((allRows, metricName) => {
    const thresholds = getMetric(data, metricName).thresholds || {};
    Object.keys(thresholds).forEach((expression) => {
      const passed = thresholds[expression].ok;
      allRows.push(`<tr><th scope="row">${escapeHtml(metricName)}</th><td>${escapeHtml(expression)}</td><td class="${passed ? 'passed' : 'failed'}">${passed ? 'PASS' : 'FAIL'}</td></tr>`);
    });
    return allRows;
  }, []).join('');

  return `
    <section class="panel">
      <h2>Threshold results</h2>
      ${rows
        ? `<div class="table-wrap"><table><thead><tr><th>Metric</th><th>Threshold</th><th>Result</th></tr></thead><tbody>${rows}</tbody></table></div>`
        : '<p class="description">No thresholds were configured for this run.</p>'}
    </section>`;
}

function renderReport(data, reportName, profile) {
  const requests = getValue(data, 'http_reqs', 'count');
  const requestRate = getValue(data, 'http_reqs', 'rate');
  const failedRate = getValue(data, 'http_req_failed', 'rate');
  const checkRate = getValue(data, 'checks', 'rate');
  const p95 = getValue(data, 'http_req_duration', 'p(95)');
  const maxVus = getValue(data, 'vus', 'max') !== undefined
    ? getValue(data, 'vus', 'max')
    : getValue(data, 'vus_max', 'max');
  const duration = data.state && data.state.testRunDurationMs;
  const charts = getDashboardCharts(data, profile);
  const chartDataJson = JSON.stringify(charts)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(reportName)} performance report</title>
  <style>
    :root { color-scheme: light; font-family: Segoe UI, Arial, sans-serif; color: #172033; background: #f1f5f9; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 28px; }
    main { max-width: 1200px; margin: auto; }
    header { padding: 24px; color: white; background: linear-gradient(120deg, #1d4ed8, #6d28d9); border-radius: 14px; }
    h1 { margin: 0 0 8px; font-size: 28px; text-transform: capitalize; }
    header p { margin: 0; color: #dbeafe; }
    h2 { margin: 0 0 14px; font-size: 19px; }
    .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; margin: 16px 0; }
    .kpi, .panel { background: white; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 2px 8px #0f172a0a; }
    .kpi { padding: 16px; }
    .kpi-label { color: #64748b; font-size: 13px; }
    .kpi-value { margin-top: 7px; font-size: 23px; font-weight: 700; }
    .panel { padding: 20px; margin: 14px 0; }
    .description { color: #64748b; margin: -5px 0 16px; font-size: 13px; }
    .dashboard-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 14px; }
    .chart-card { min-width: 0; padding: 16px; border: 1px solid #e2e8f0; border-radius: 10px; }
    .chart-card h3 { margin: 0 0 12px; font-size: 15px; }
    .canvas-wrap { position: relative; height: 260px; }
    .chart-fallback { color: #64748b; padding: 20px 0; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { padding: 10px 9px; border-bottom: 1px solid #e2e8f0; text-align: right; white-space: nowrap; }
    th:first-child, td:first-child { text-align: left; }
    thead { background: #f8fafc; color: #475569; }
    tbody th { font: 12px Consolas, monospace; color: #334155; }
    .passed { color: #15803d; font-weight: 700; }
    .failed { color: #b91c1c; font-weight: 700; }
    footer { padding: 12px; color: #64748b; text-align: center; font-size: 12px; }
    @media (max-width: 620px) { body { padding: 12px; } .dashboard-grid { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <main>
    <header>
      <h1>${escapeHtml(reportName.replace(/-/g, ' '))} performance report</h1>
      <p>Generated ${escapeHtml(new Date().toISOString())}${typeof duration === 'number' ? ` | Run duration: ${formatNumber(duration / 1000)} s` : ''}</p>
    </header>
    <section class="kpis" aria-label="Performance summary">
      <div class="kpi"><div class="kpi-label">Total requests</div><div class="kpi-value">${formatNumber(requests, 0)}</div></div>
      <div class="kpi"><div class="kpi-label">Throughput</div><div class="kpi-value">${formatNumber(requestRate)}/s</div></div>
      <div class="kpi"><div class="kpi-label">Average response time</div><div class="kpi-value">${formatNumber(getValue(data, 'http_req_duration', 'avg'))} ms</div></div>
      <div class="kpi"><div class="kpi-label">P95 response time</div><div class="kpi-value">${formatNumber(p95)} ms</div></div>
      <div class="kpi"><div class="kpi-label">Request failure rate</div><div class="kpi-value">${typeof failedRate === 'number' ? `${formatNumber(failedRate * 100)}%` : '-'}</div></div>
      <div class="kpi"><div class="kpi-label">Check pass rate</div><div class="kpi-value">${typeof checkRate === 'number' ? `${formatNumber(checkRate * 100)}%` : '-'}</div></div>
      <div class="kpi"><div class="kpi-label">Peak virtual users</div><div class="kpi-value">${formatNumber(maxVus, 0)}</div></div>
    </section>
    ${renderDashboard(charts)}
    ${renderTrendTable(data)}
    ${renderTrafficTable(data)}
    ${renderQualityTable(data)}
    ${renderStatusTable(data)}
    ${renderThresholds(data)}
    <footer>Generated from the k6 end-of-test summary. The VU profile is configured workload; performance charts show aggregate run statistics.</footer>
  </main>
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js"></script>
  <script id="chart-data" type="application/json">${chartDataJson}</script>
  <script>
    (function () {
      if (typeof Chart === 'undefined') {
        document.querySelectorAll('.canvas-wrap').forEach(function (container) {
          container.innerHTML = '<p class="chart-fallback">Chart.js could not load. Connect to the internet to view charts.</p>';
        });
        return;
      }

      const palette = ['#2563eb', '#7c3aed', '#16a34a', '#f59e0b', '#dc2626', '#0891b2', '#64748b'];
      const charts = JSON.parse(document.getElementById('chart-data').textContent);
      charts.forEach(function (item) {
        const canvas = document.getElementById(item.id);
        const colors = item.type === 'doughnut'
          ? palette
          : ['#2563eb'];
        const dataset = {
          label: item.datasetLabel,
          data: item.values,
          backgroundColor: item.type === 'line' ? 'rgba(124, 58, 237, 0.18)' : colors,
          borderColor: item.type === 'doughnut' ? '#ffffff' : '#7c3aed',
          borderWidth: item.type === 'doughnut' ? 2 : 1,
          fill: item.type === 'line',
          tension: 0,
          pointRadius: item.type === 'line' ? 0 : 3,
        };
        new Chart(canvas, {
          type: item.type,
          data: { labels: item.labels, datasets: [dataset] },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: item.type === 'doughnut', position: 'bottom' },
              tooltip: {
                callbacks: {
                  label: function (context) {
                    return context.label + ': ' + Number(context.raw).toFixed(2) + ' ' + item.unit;
                  },
                },
              },
            },
            scales: item.type === 'doughnut' ? {} : {
              x: { title: { display: Boolean(item.xAxisTitle), text: item.xAxisTitle } },
              y: { beginAtZero: true, title: { display: true, text: item.unit } },
            },
          },
        });
      });
    })();
  </script>
</body>
</html>`;
}

export function generateHtmlReport(data, reportName = 'test-report', profile = {}) {
  return {
    [`reports/${reportName}.html`]: renderReport(data, reportName, profile),
    [`reports/${reportName}.json`]: JSON.stringify(data, null, 2),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}
