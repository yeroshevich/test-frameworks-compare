import { Builder, By, until } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome.js';
import { performLogin } from './_login.mjs';

const DEFAULT_BASE_URL = 'http://127.0.0.1:5173';

const ELEMENT_WAIT_TIMEOUT_MS = 10_000;

const E2E_AUTH_LOGIN = 'demo';

const E2E_AUTH_PASSWORD = 'demo123';

const BASE_URL = process.env.BASE_URL ?? DEFAULT_BASE_URL;

async function main() {
  const chromeOptions = new chrome.Options();
  if (process.env.HEADLESS === '1') {
    chromeOptions.addArguments('--headless=new', '--window-size=1280,800');
  }

  const driver = await new Builder()
    .forBrowser('chrome')
    .setChromeOptions(chromeOptions)
    .build();

  try {
    await driver.manage().setTimeouts({ implicit: 0 });
    await performLogin(driver, BASE_URL, E2E_AUTH_LOGIN, E2E_AUTH_PASSWORD);

    const mainWindowHandle = await driver.getWindowHandle();
    await driver.findElement(By.css('[data-testid="e2e-open-report-new-tab"]')).click();

    await driver.wait(
      async () => (await driver.getAllWindowHandles()).length > 1,
      ELEMENT_WAIT_TIMEOUT_MS,
    );

    const handles = await driver.getAllWindowHandles();
    const reportHandle = handles.find((handle) => handle !== mainWindowHandle);
    if (!reportHandle) {
      throw new Error('Не найдено окно отчёта');
    }

    await driver.switchTo().window(reportHandle);
    await driver.wait(
      until.elementLocated(By.css('[data-testid="e2e-report-marker"]')),
      ELEMENT_WAIT_TIMEOUT_MS,
    );

    await driver.close();
    await driver.switchTo().window(mainWindowHandle);
    await driver.wait(
      until.elementLocated(By.css('[data-testid="e2e-app-main-marker"]')),
      ELEMENT_WAIT_TIMEOUT_MS,
    );
  } finally {
    await driver.quit();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
