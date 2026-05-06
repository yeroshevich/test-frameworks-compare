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
