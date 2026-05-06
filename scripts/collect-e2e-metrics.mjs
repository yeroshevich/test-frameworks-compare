import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { writeDashboardFromPayload } from './render-metrics-dashboard.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const METRICS_DIR = path.join(ROOT, 'metrics');

const OUTPUT_FILE = path.join(METRICS_DIR, 'e2e-metrics.json');

const DEFAULT_ITERATIONS = 10;

const QUICK_ITERATIONS = 2;

const ITERATIONS = process.env.METRICS_QUICK
  ? QUICK_ITERATIONS
  : Number(process.env.METRICS_ITERATIONS || DEFAULT_ITERATIONS);

function runCommand(command, args, environment) {
  return new Promise((resolve, reject) => {
    const startedAt = Date.now();
    const child = spawn(command, args, {
      cwd: ROOT,
      stdio: 'inherit',
      env: { ...process.env, ...environment },
      shell: process.platform === 'win32',
    });
    child.on('error', reject);
    child.on('close', (exitCode) => {
      resolve({
        durationMs: Date.now() - startedAt,
        ok: exitCode === 0,
      });
    });
  });
}

async function measurePlaywrightFiveScenarios() {
  return runCommand('npx', [
    'playwright',
    'test',
    'tests/e2e/playwright/scenario-flow.spec.ts',
    '--reporter=line',
  ]);
}

async function measureCypressFiveScenarios() {
  return runCommand('npm', ['run', 'test:cypress:core']);
}

async function measureSeleniumFiveScenarios() {
  return runCommand('npm', ['run', 'test:selenium'], { HEADLESS: '1' });
}

async function measureStability(label, runner) {
  let passed = 0;
  const durations = [];
  for (let index = 0; index < ITERATIONS; index += 1) {
    process.stdout.write(`  ${label} прогон ${String(index + 1)}/${String(ITERATIONS)}…\n`);
    const result = await runner();
    durations.push(result.durationMs);
    if (result.ok) {
      passed += 1;
    }
  }
  const stabilityPercent = (passed / ITERATIONS) * 100;
  return {
    iterations: ITERATIONS,
    passedRuns: passed,
    stabilityPercent,
    durationsMs: durations,
  };
}

async function measureParallelPlaywrightTwoWorkers() {
  const combined = await runCommand('npx', [
    'playwright',
    'test',
    'tests/e2e/playwright/scenario-flow.spec.ts',
    'tests/e2e/playwright/tabs-new-window.spec.ts',
    '--workers=2',
    '--reporter=line',
  ]);
  return {
    wallClockMs: combined.durationMs,
    ok: combined.ok,
  };
}

async function runOncePlaywright(specFile) {
  return runCommand('npx', ['playwright', 'test', specFile, '--reporter=line']);
}

async function main() {
  mkdirSync(METRICS_DIR, { recursive: true });

  process.stdout.write('Сбор метрик E2E (пять основных сценариев + доп. тесты)…\n');

  const speedPlaywright = await measurePlaywrightFiveScenarios();
  const speedCypress = await measureCypressFiveScenarios();
  const speedSelenium = await measureSeleniumFiveScenarios();

  const iframePlaywright = await runOncePlaywright('tests/e2e/playwright/iframe-nested.spec.ts');
  const iframeCypress = await runCommand('npm', ['run', 'test:cypress:iframe']);
  const iframeSelenium = await runCommand('npm', ['run', 'test:selenium:iframe'], {
    HEADLESS: '1',
  });

  const tabsPlaywright = await runOncePlaywright('tests/e2e/playwright/tabs-new-window.spec.ts');
  const tabsCypress = await runCommand('npm', ['run', 'test:cypress:tabs']);
  const tabsSelenium = await runCommand('npm', ['run', 'test:selenium:tabs'], {
    HEADLESS: '1',
  });

  process.stdout.write(`Стабильность (${String(ITERATIONS)} прогонов)…\n`);
  const stabilityPlaywright = await measureStability('Playwright', measurePlaywrightFiveScenarios);
  const stabilityCypress = await measureStability('Cypress', measureCypressFiveScenarios);
  const stabilitySelenium = await measureStability(
    'Selenium',
    async () => runCommand('npm', ['run', 'test:selenium'], { HEADLESS: '1' }),
  );

  process.stdout.write('Параллельный запуск (Playwright, --workers=2, два спека)…\n');
  const parallelPlaywright = await measureParallelPlaywrightTwoWorkers();

  const payload = {
    generatedAt: new Date().toISOString(),
    iterationsConfig: ITERATIONS,
    metrics: {
      speedFiveScenariosMs: {
        description:
          'Общее время прогона пяти основных сценариев (один e2e-файл / один прогон npm-скрипта).',
        playwright: speedPlaywright.durationMs,
        cypress: speedCypress.durationMs,
        selenium: speedSelenium.durationMs,
      },
      stabilityPercent: {
        description:
          'Доля успешных прогонов без падений из N повторений (синхронизация/флейки учитываются как провал).',
        iterations: ITERATIONS,
        playwright: stabilityPlaywright.stabilityPercent,
        cypress: stabilityCypress.stabilityPercent,
        selenium: stabilitySelenium.stabilityPercent,
        details: {
          playwright: stabilityPlaywright,
          cypress: stabilityCypress,
          selenium: stabilitySelenium,
        },
      },
      iframeSupport: {
        description:
          'Качественная оценка: способность взаимодействовать с элементом во вложенном same-origin iframe.',
        playwright: {
          verdict: iframePlaywright.ok ? 'поддерживается' : 'ошибка прогона',
          api: 'frameLocator / contentFrame',
        },
        cypress: {
          verdict: iframeCypress.ok ? 'поддерживается' : 'ошибка прогона',
          api: 'contentDocument.querySelector + native click (same-origin, без instanceof из-за cross-realm)',
        },
        selenium: {
          verdict: iframeSelenium.ok ? 'поддерживается' : 'ошибка прогона',
          api: 'switchTo().frame(WebElement)',
        },
      },
      multipleTabs: {
        description:
          'Доп. тест: отчёт в новой вкладке и возврат к основной (Cypress — эквивалент через последовательные visit).',
        playwright: {
          verdict: tabsPlaywright.ok ? 'поддерживается' : 'ошибка прогона',
          approach: 'context.waitForEvent("page")',
        },
        cypress: {
          verdict: tabsCypress.ok ? 'частично (навигационный эквивалент)' : 'ошибка прогона',
          approach: 'invoke("attr","href") + cy.visit + cy.visit("/app")',
        },
        selenium: {
          verdict: tabsSelenium.ok ? 'поддерживается' : 'ошибка прогона',
          approach: 'getWindowHandles / switchTo',
        },
      },
      parallelTwoWorkersPlaywright: {
        description:
          'Время стены одного запуска Playwright с двумя спеками и --workers=2 (параллель внутри одного процесса).',
        wallClockMs: parallelPlaywright.wallClockMs,
        ok: parallelPlaywright.ok,
      },
      debuggingExpert: {
        description:
          'Экспертная оценка удобства отладки (встроенный просмотр шагов, скриншоты при падении, пауза).',
        playwright: {
          stepViewer: 'Trace Viewer, UI mode (`npx playwright test --ui`)',
          screenshotsOnFailure: 'trace: on-first-retry; screenshot в HTML-отчёте',
          pause: 'page.pause(), --debug',
        },
        cypress: {
          stepViewer: 'Command Log / time-travel в открытом Cypress',
          screenshotsOnFailure: 'встроенные скриншоты при падении (настраивается)',
          pause: 'cy.debug(), .pause()',
        },
        selenium: {
          stepViewer: 'внешние отчёты (Allure и т.п.) при интеграции; из коробки — логи',
          screenshotsOnFailure: 'ручной driver.takeScreenshot() или обёртки',
          pause: 'IDE breakpoints / debugger',
        },
      },
    },
  };

  writeFileSync(OUTPUT_FILE, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  process.stdout.write(`Готово: ${OUTPUT_FILE}\n`);
  writeDashboardFromPayload(payload);
  process.stdout.write(`Дашборд: ${path.join(METRICS_DIR, 'dashboard.html')}\n`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
