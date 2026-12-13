
describe('Login page', () => {
  it('redirects a logged-out visitor to the login page', () => {
    cy.visit('/admin');
    cy.url().should('include', '/login');
  });

  it('shows validation messages for empty fields', () => {
    cy.visit('/login');
    cy.contains('button', 'Sign in').click();
    cy.contains('Email is required');
    cy.contains('Password is required');
  });

  it('shows an error for a wrong password', () => {
    cy.intercept('POST', '**/api/auth/login').as('loginRequest');

    cy.visit('/login');

    cy.get('input[type="email"]')
      .type(Cypress.expose('adminEmail'));

    cy.get('input[type="password"]')
      .type('WrongPassword1', { log: false });

    cy.contains('button', 'Sign in').click();

    cy.wait('@loginRequest')
      .its('response.statusCode')
      .should('eq', 401);

    cy.contains('Invalid email or password');
    cy.url().should('include', '/login');
  });

  it('logs the admin in and out', () => {
    cy.env(['adminPassword']).then(({ adminPassword }) => {
      cy.uiLogin(Cypress.expose('adminEmail'), adminPassword);

      cy.url().should('include', '/admin');
      cy.contains('Teachers');

      cy.contains('button', 'Logout').click();
      cy.url().should('include', '/login');

      cy.visit('/admin');
      cy.url().should('include', '/login');
    });
  });
});
