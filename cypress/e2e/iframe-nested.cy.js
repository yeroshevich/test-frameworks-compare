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
