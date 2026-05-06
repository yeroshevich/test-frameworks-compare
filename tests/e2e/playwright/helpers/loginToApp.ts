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
