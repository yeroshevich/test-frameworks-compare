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
