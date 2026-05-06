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
