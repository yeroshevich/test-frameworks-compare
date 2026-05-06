// FILE:tests/e2e/constants.ts
/** Должны совпадать с эталонными значениями в приложении (без импорта из `src` для Cypress). */
export const E2E_AUTH_LOGIN = 'demo';
export const E2E_AUTH_PASSWORD = 'demo123';
export const E2E_SUCCESS_MESSAGE =
  'Операция выполнена успешно: все сценарии пройдены.';
export const E2E_COUNTERPARTY_VALUE = 'cp-1';
export const E2E_ORDER_NAME = 'Тестовая позиция';
export const E2E_ORDER_QUANTITY = '5';
export const E2E_ORDER_COST = '120.5';
// FILE:tests/e2e/playwright/helpers/loginToApp.ts
import type { Page } from '@playwright/test';
import {
  E2E_AUTH_LOGIN,
  E2E_AUTH_PASSWORD,
} from '../../constants';
export async function loginToApp(page: Page): Promise<void> {
  await page.goto('/login');
  await page.locator('#login').fill(E2E_AUTH_LOGIN);
  await page.locator('#password').fill(E2E_AUTH_PASSWORD);
  await page.getByRole('button', { name: 'Войти' }).click();
  await page.waitForURL(/\/app$/);
}
// FILE:tests/e2e/playwright/scenario-flow.spec.ts
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import {
  E2E_AUTH_LOGIN,
  E2E_AUTH_PASSWORD,
  E2E_COUNTERPARTY_VALUE,
  E2E_ORDER_COST,
  E2E_ORDER_NAME,
  E2E_ORDER_QUANTITY,
  E2E_SUCCESS_MESSAGE,
} from '../constants';
import { E2E_DATA_TEST_IDS } from '../../../src/shared/e2e/dataTestIds';
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
test.describe('E2E: сценарии 1–5', () => {
  test('авторизация, заказ, модалка, CSV, сообщение об успехе', async ({ page }) => {
    await page.goto('/login');
    await page.locator('#login').fill(E2E_AUTH_LOGIN);
    await page.locator('#password').fill(E2E_AUTH_PASSWORD);
    await page.getByRole('button', { name: 'Войти' }).click();
    await expect(page).toHaveURL(/\/app$/);
    await page.locator('#order-name').fill(E2E_ORDER_NAME);
    await page.locator('#order-quantity').fill(E2E_ORDER_QUANTITY);
    await page.locator('#order-cost').fill(E2E_ORDER_COST);
    await page.locator('#order-counterparty').selectOption(E2E_COUNTERPARTY_VALUE);
    await page.getByRole('button', { name: 'Создать заказ' }).click();
    await page.getByTestId(E2E_DATA_TEST_IDS.demoModalOpen).click();
    await expect(page.getByTestId(E2E_DATA_TEST_IDS.demoModalDialog)).toBeVisible();
    await page.getByTestId(E2E_DATA_TEST_IDS.demoModalClose).click();
    await expect(page.getByTestId(E2E_DATA_TEST_IDS.demoModalDialog)).toBeHidden();
    const csvAbsolutePath = path.join(currentDirectory, '../fixtures/sample.csv');
    await page.getByTestId(E2E_DATA_TEST_IDS.csvFileInput).setInputFiles(csvAbsolutePath);
    await page.getByTestId(E2E_DATA_TEST_IDS.scenarioFinalize).click();
    await expect(page.getByTestId(E2E_DATA_TEST_IDS.scenarioSuccess)).toHaveText(
      E2E_SUCCESS_MESSAGE,
    );
  });
});
// FILE:tests/e2e/playwright/iframe-nested.spec.ts
import { expect, test } from '@playwright/test';
import { E2E_DATA_TEST_IDS } from '../../../src/shared/e2e/dataTestIds';
import { loginToApp } from './helpers/loginToApp';
test.describe('Метрика: iframe', () => {
  test('клик по элементу внутри вложенного iframe', async ({ page }) => {
    await loginToApp(page);
    await page.goto('/metrics/iframe-parent');
    const frame = page.frameLocator(`[data-testid="${E2E_DATA_TEST_IDS.metricsIframe}"]`);
    await frame.getByTestId(E2E_DATA_TEST_IDS.iframeInnerButton).click();
    await expect(frame.getByTestId(E2E_DATA_TEST_IDS.iframeInnerResult)).toHaveText('inner-ok');
  });
});
// FILE:tests/e2e/playwright/tabs-new-window.spec.ts
import { expect, test } from '@playwright/test';
import { E2E_DATA_TEST_IDS } from '../../../src/shared/e2e/dataTestIds';
import { loginToApp } from './helpers/loginToApp';
test.describe('Метрика: новая вкладка', () => {
  test('отчёт в новой вкладке и возврат на основную', async ({ page, context }) => {
    await loginToApp(page);
    await expect(page.getByTestId(E2E_DATA_TEST_IDS.appMainMarker)).toBeVisible();
    const pagePromise = context.waitForEvent('page');
    await page.getByTestId(E2E_DATA_TEST_IDS.openReportNewTab).click();
    const reportPage = await pagePromise;
    await reportPage.waitForURL(/\/metrics\/report/);
    await reportPage.waitForLoadState('domcontentloaded');
    await expect(reportPage.getByTestId(E2E_DATA_TEST_IDS.reportMarker)).toBeVisible();
    await reportPage.close();
    await expect(page.getByTestId(E2E_DATA_TEST_IDS.appMainMarker)).toBeVisible();
  });
});
// FILE:tests/e2e/selenium/_login.mjs
import { By, until } from 'selenium-webdriver';
const ELEMENT_WAIT_TIMEOUT_MS = 10_000;
export async function performLogin(driver, baseUrl, login, password) {
  await driver.get(`${baseUrl}/login`);
  await driver.wait(until.elementLocated(By.id('login')), ELEMENT_WAIT_TIMEOUT_MS);
  const loginInput = await driver.findElement(By.id('login'));
  await loginInput.clear();
  await loginInput.sendKeys(login);
  const passwordInput = await driver.findElement(By.id('password'));
  await passwordInput.clear();
  await passwordInput.sendKeys(password);
  await driver.findElement(By.css('button[type="submit"]')).click();
  await driver.wait(until.urlContains('/app'), ELEMENT_WAIT_TIMEOUT_MS);
  await driver.wait(until.elementLocated(By.id('order-name')), ELEMENT_WAIT_TIMEOUT_MS);
}
// FILE:tests/e2e/selenium/scenario-flow.mjs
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
// FILE:tests/e2e/selenium/iframe-nested.mjs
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
    await driver.get(`${BASE_URL}/metrics/iframe-parent`);
    await driver.wait(
      until.elementLocated(By.css('[data-testid="e2e-metrics-iframe"]')),
      ELEMENT_WAIT_TIMEOUT_MS,
    );
    const iframeElement = await driver.findElement(
      By.css('[data-testid="e2e-metrics-iframe"]'),
    );
    await driver.switchTo().frame(iframeElement);
    await driver.findElement(By.css('[data-testid="e2e-iframe-inner-button"]')).click();
    await driver.wait(
      until.elementLocated(By.css('[data-testid="e2e-iframe-inner-result"]')),
      ELEMENT_WAIT_TIMEOUT_MS,
    );
    await driver.switchTo().defaultContent();
  } finally {
    await driver.quit();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
// FILE:tests/e2e/selenium/tabs-new-window.mjs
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
// FILE:cypress/support/e2e.js
// Общая точка расширения Cypress (пока пусто).
// FILE:cypress/e2e/scenario-flow.cy.js
const E2E_AUTH_LOGIN = 'demo';
const E2E_AUTH_PASSWORD = 'demo123';
const E2E_SUCCESS_MESSAGE =
  'Операция выполнена успешно: все сценарии пройдены.';
const E2E_COUNTERPARTY_VALUE = 'cp-1';
const E2E_ORDER_NAME = 'Тестовая позиция';
const E2E_ORDER_QUANTITY = '5';
const E2E_ORDER_COST = '120.5';
describe('E2E: сценарии 1–5', () => {
  it('авторизация, заказ, модалка, CSV, сообщение об успехе', () => {
    cy.visit('/login');
    cy.get('#login').clear();
    cy.get('#login').type(E2E_AUTH_LOGIN);
    cy.get('#password').clear();
    cy.get('#password').type(E2E_AUTH_PASSWORD);
    cy.contains('button', 'Войти').click();
    cy.url().should('match', /\/app$/);
    cy.get('#order-name').clear();
    cy.get('#order-name').type(E2E_ORDER_NAME);
    cy.get('#order-quantity').clear();
    cy.get('#order-quantity').type(E2E_ORDER_QUANTITY);
    cy.get('#order-cost').clear();
    cy.get('#order-cost').type(E2E_ORDER_COST);
    cy.get('#order-counterparty').select(E2E_COUNTERPARTY_VALUE);
    cy.contains('button', 'Создать заказ').click();
    cy.get('[data-testid=e2e-demo-modal-open]').click();
    cy.get('[data-testid=e2e-demo-modal-dialog]').should('be.visible');
    cy.get('[data-testid=e2e-demo-modal-close]').click();
    cy.get('[data-testid=e2e-demo-modal-dialog]').should('not.be.visible');
    cy.get('[data-testid=e2e-csv-file-input]').selectFile('tests/e2e/fixtures/sample.csv', {
      force: true,
    });
    cy.get('[data-testid=e2e-scenario-finalize]').click();
    cy.get('[data-testid=e2e-scenario-success]').should('have.text', E2E_SUCCESS_MESSAGE);
  });
});
// FILE:cypress/e2e/iframe-nested.cy.js
const E2E_AUTH_LOGIN = 'demo';
const E2E_AUTH_PASSWORD = 'demo123';
const DOM_ELEMENT_NODE_TYPE = 1;
describe('Метрика: iframe', () => {
  it('клик по элементу внутри вложенного iframe', () => {
    cy.visit('/login');
    cy.get('#login').clear().type(E2E_AUTH_LOGIN);
    cy.get('#password').clear().type(E2E_AUTH_PASSWORD);
    cy.contains('button', 'Войти').click();
    cy.url().should('match', /\/app$/);
    cy.visit('/metrics/iframe-parent');
    cy.get('[data-testid=e2e-metrics-iframe]', { timeout: 10000 }).should(($iframe) => {
      const button = $iframe[0].contentDocument?.querySelector(
        '[data-testid=e2e-iframe-inner-button]',
      );
      expect(button, 'кнопка во вложенном iframe').to.be.ok;
      expect(button?.nodeType).to.equal(DOM_ELEMENT_NODE_TYPE);
      expect(button?.tagName).to.equal('BUTTON');
    });
    cy.get('[data-testid=e2e-metrics-iframe]').then(($iframe) => {
      const button = $iframe[0].contentDocument?.querySelector(
        '[data-testid=e2e-iframe-inner-button]',
      );
      if (!button || button.nodeType !== DOM_ELEMENT_NODE_TYPE) {
        throw new Error('Кнопка во вложенном iframe не найдена');
      }
      (button).click();
    });
    cy.get('[data-testid=e2e-metrics-iframe]', { timeout: 10000 }).should(($iframe) => {
      const result = $iframe[0].contentDocument?.querySelector(
        '[data-testid=e2e-iframe-inner-result]',
      );
      expect(result?.textContent?.trim()).to.equal('inner-ok');
    });
  });
});
// FILE:cypress/e2e/tabs-new-window.cy.js
const E2E_AUTH_LOGIN = 'demo';
const E2E_AUTH_PASSWORD = 'demo123';
describe('Метрика: новая вкладка (эквивалент навигации)', () => {
  it('содержимое отчёта и возврат на /app', () => {
    cy.visit('/login');
    cy.get('#login').clear().type(E2E_AUTH_LOGIN);
    cy.get('#password').clear().type(E2E_AUTH_PASSWORD);
    cy.contains('button', 'Войти').click();
    cy.get('[data-testid=e2e-app-main-marker]').should('be.visible');
    cy.get('[data-testid=e2e-open-report-new-tab]')
      .should('have.attr', 'target', '_blank')
      .invoke('attr', 'href')
      .then((href) => {
        if (!href) {
          throw new Error('href отчёта не найден');
        }
        cy.visit(href);
      });
    cy.get('[data-testid=e2e-report-marker]').should('be.visible');
    cy.visit('/app');
    cy.get('[data-testid=e2e-app-main-marker]').should('be.visible');
  });
});
