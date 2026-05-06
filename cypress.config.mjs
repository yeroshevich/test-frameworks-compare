import { defineConfig } from 'cypress';

const E2E_HOST = '127.0.0.1';

const E2E_PORT = 5173;

export default defineConfig({
  e2e: {
    baseUrl: `http://${E2E_HOST}:${String(E2E_PORT)}`,
    supportFile: 'cypress/support/e2e.js',
    specPattern: 'cypress/e2e/**/*.cy.js',
    fixturesFolder: 'tests/e2e/fixtures',
    video: false,
  },
});
