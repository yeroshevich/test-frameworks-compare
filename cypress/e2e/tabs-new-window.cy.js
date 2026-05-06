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
