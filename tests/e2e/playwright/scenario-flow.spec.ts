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
