import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { Builder, By, until } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome.js';
import { performLogin } from './_login.mjs';

const E2E_AUTH_LOGIN = 'demo';

const E2E_AUTH_PASSWORD = 'demo123';

const E2E_SUCCESS_MESSAGE =
  'Операция выполнена успешно: все сценарии пройдены.';

const E2E_COUNTERPARTY_VALUE = 'cp-1';

const E2E_ORDER_NAME = 'Тестовая позиция';

const E2E_ORDER_QUANTITY = '5';

const E2E_ORDER_COST = '120.5';

const DEFAULT_BASE_URL = 'http://127.0.0.1:5173';

const ELEMENT_WAIT_TIMEOUT_MS = 10_000;

const SCRIPT_DIRECTORY = path.dirname(fileURLToPath(import.meta.url));

const CSV_ABSOLUTE_PATH = path.join(SCRIPT_DIRECTORY, '../fixtures/sample.csv');

const BASE_URL = process.env.BASE_URL ?? DEFAULT_BASE_URL;

async function waitDialogClosed(driver, dialogElement) {
  await driver.wait(async () => {
    const openAttribute = await dialogElement.getAttribute('open');
    return openAttribute === null;
  }, ELEMENT_WAIT_TIMEOUT_MS);
}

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

    const nameInput = await driver.findElement(By.id('order-name'));
    await nameInput.clear();
    await nameInput.sendKeys(E2E_ORDER_NAME);
    const quantityInput = await driver.findElement(By.id('order-quantity'));
    await quantityInput.clear();
    await quantityInput.sendKeys(E2E_ORDER_QUANTITY);
    const costInput = await driver.findElement(By.id('order-cost'));
    await costInput.clear();
    await costInput.sendKeys(E2E_ORDER_COST);

    const counterpartySelect = await driver.findElement(By.id('order-counterparty'));
    await counterpartySelect.findElement(By.css(`option[value="${E2E_COUNTERPARTY_VALUE}"]`)).click();

    await driver.findElement(By.xpath("//button[contains(., 'Создать заказ')]")).click();

    await driver.findElement(By.css('[data-testid="e2e-demo-modal-open"]')).click();
    const dialogElement = await driver.findElement(
      By.css('[data-testid="e2e-demo-modal-dialog"]'),
    );
    await driver.wait(until.elementIsVisible(dialogElement), ELEMENT_WAIT_TIMEOUT_MS);
    await driver.findElement(By.css('[data-testid="e2e-demo-modal-close"]')).click();
    await waitDialogClosed(driver, dialogElement);

    const fileInput = await driver.findElement(By.css('[data-testid="e2e-csv-file-input"]'));
    await fileInput.sendKeys(CSV_ABSOLUTE_PATH);

    await driver.findElement(By.css('[data-testid="e2e-scenario-finalize"]')).click();

    const successElement = await driver.findElement(
      By.css('[data-testid="e2e-scenario-success"]'),
    );
    await driver.wait(until.elementIsVisible(successElement), ELEMENT_WAIT_TIMEOUT_MS);
    const successText = await successElement.getText();
    if (successText !== E2E_SUCCESS_MESSAGE) {
      throw new Error(`Неожиданный текст успеха: ${successText}`);
    }
  } finally {
    await driver.quit();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
