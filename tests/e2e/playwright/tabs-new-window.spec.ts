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
