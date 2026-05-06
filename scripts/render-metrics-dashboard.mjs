import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const METRICS_JSON = path.join(ROOT, 'metrics', 'e2e-metrics.json');

const DASHBOARD_HTML = path.join(ROOT, 'metrics', 'dashboard.html');

const CHART_CDN_VERSION = '4.4.6';

const CHART_CDN_URL = `https://cdn.jsdelivr.net/npm/chart.js@${CHART_CDN_VERSION}/dist/chart.umd.min.js`;

function arithmeticMean(values) {
  if (values.length === 0) {
    return 0;
  }
  const sum = values.reduce((accumulator, value) => accumulator + value, 0);
  return sum / values.length;
}

function encodePayloadBase64(payload) {
  return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64');
}

function buildDashboardHtml(payload) {
  const encoded = encodePayloadBase64(payload);
  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>E2E метрики</title>
  <script src="${CHART_CDN_URL}"></script>
  <style>
    :root { color-scheme: light dark; }
    body { font-family: system-ui, sans-serif; margin: 0; padding: 1.25rem 1.5rem 2rem; max-width: 960px; margin-inline: auto; }
    h1 { font-size: 1.35rem; margin: 0 0 0.35rem; }
    .meta { color: #64748b; font-size: 0.9rem; margin-bottom: 1.5rem; }
    section { margin-bottom: 2rem; }
    h2 { font-size: 1.05rem; margin: 0 0 0.75rem; }
    .chart-wrap { position: relative; height: 280px; max-width: 100%; }
    .note { font-size: 0.85rem; color: #64748b; margin-top: 0.5rem; }
  </style>
</head>
<body>
  <h1>Визуализация E2E-метрик</h1>
  <p class="meta" id="meta"></p>
  <section>
    <h2>1. Скорость: пять сценариев (мс)</h2>
    <div class="chart-wrap"><canvas id="chartSpeed"></canvas></div>
    <p class="note">Один прогон «core»-набора по каждому фреймворку.</p>
  </section>
  <section>
    <h2>2. Средняя длительность прогона стабильности (мс)</h2>
    <div class="chart-wrap"><canvas id="chartStabilityMean"></canvas></div>
    <p class="note">Среднее по всем повторениям из блока stabilityPercent.details.</p>
  </section>
  <section>
    <h2>3. Параллель Playwright (два воркера)</h2>
    <div class="chart-wrap"><canvas id="chartParallel"></canvas></div>
    <p class="note">Стена времени при --workers=2 на два спека.</p>
  </section>
  <script>
    const METRICS = JSON.parse(atob('${encoded}'));
    document.getElementById('meta').textContent =
      'Сгенерировано: ' + METRICS.generatedAt + ' · повторов стабильности: ' + METRICS.iterationsConfig;

    const speed = METRICS.metrics.speedFiveScenariosMs;
    const stability = METRICS.metrics.stabilityPercent.details;
    const parallel = METRICS.metrics.parallelTwoWorkersPlaywright;

    function mean(arr) {
      if (!arr || arr.length === 0) return 0;
      return arr.reduce((a, b) => a + b, 0) / arr.length;
    }

    new Chart(document.getElementById('chartSpeed'), {
      type: 'bar',
      data: {
        labels: ['Playwright', 'Cypress', 'Selenium'],
        datasets: [{
          label: 'Время (мс)',
          data: [speed.playwright, speed.cypress, speed.selenium],
          backgroundColor: ['#2563eb', '#16a34a', '#ca8a04'],
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, title: { display: true, text: 'мс' } } },
      },
    });

    new Chart(document.getElementById('chartStabilityMean'), {
      type: 'bar',
      data: {
        labels: ['Playwright', 'Cypress', 'Selenium'],
        datasets: [{
          label: 'Среднее время прогона (мс)',
          data: [
            mean(stability.playwright.durationsMs),
            mean(stability.cypress.durationsMs),
            mean(stability.selenium.durationsMs),
          ],
          backgroundColor: ['#6366f1', '#22c55e', '#eab308'],
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, title: { display: true, text: 'мс' } } },
      },
    });

    const pwSingle = speed.playwright;
    new Chart(document.getElementById('chartParallel'), {
      type: 'bar',
      data: {
        labels: ['Один прогон (Playwright)', 'Параллель 2 workers'],
        datasets: [{
          label: 'мс',
          data: [pwSingle, parallel.wallClockMs],
          backgroundColor: ['#0ea5e9', '#a855f7'],
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, title: { display: true, text: 'мс' } } },
      },
    });
  </script>
</body>
</html>
`;
}

export function writeDashboardFromPayload(payload) {
  writeFileSync(DASHBOARD_HTML, buildDashboardHtml(payload), 'utf8');
}

function runCli() {
  const raw = readFileSync(METRICS_JSON, 'utf8');
  const payload = JSON.parse(raw);
  writeDashboardFromPayload(payload);
  process.stdout.write(`Дашборд: ${DASHBOARD_HTML}\n`);
}

const isMainModule =
  process.argv[1] &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isMainModule) {
  runCli();
}
