
// Log in through the API and give back the token
Cypress.Commands.add('apiLogin', (email, password) =>
  cy
    .request(
      'POST',
      `${Cypress.expose('apiUrl')}/auth/login`,
      { email, password }
    )
    .then((res) => res.body.data.token)
);

// Call the API with a token
// Never fails the test on a 4xx, so we can assert ourselves
Cypress.Commands.add('apiAs', (token, method, path, body) =>
  cy.request({
    method,
    url: `${Cypress.expose('apiUrl')}${path}`,
    body,
    headers: { Authorization: `Bearer ${token}` },
    failOnStatusCode: false,
  })
);


Cypress.Commands.add('uiLogin', (email, password) => {
  cy.intercept('POST', '**/api/auth/login').as('loginRequest');

  cy.visit('/login');

  cy.get('input[type="email"]').type(email);
  cy.get('input[type="password"]').type(password, { log: false });

  cy.contains('button', 'Sign in').click();

  cy.wait('@loginRequest')
    .its('response.statusCode')
    .should('eq', 200);

  cy.location('pathname').should('not.eq', '/login');
});
