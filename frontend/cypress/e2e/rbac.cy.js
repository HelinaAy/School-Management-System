
describe('Role-based access in the browser', () => {
  const stamp = Date.now();
  const password = 'Cypress@123';

  const teacher = {
    name: `Cy Teacher ${stamp}`,
    email: `rbac.teacher.${stamp}@test.com`,
  };

  const student = {
    name: `Cy Student ${stamp}`,
    email: `rbac.student.${stamp}@test.com`,
  };

  const ids = {};
  let adminToken;

  before(() => {
    cy.env(['adminPassword']).then(({ adminPassword }) => {
      return cy.apiLogin(
        Cypress.expose('adminEmail'),
        adminPassword
      );
    }).then((token) => {
      adminToken = token;

      return cy.apiAs(adminToken, 'POST', '/teachers', {
        ...teacher,
        password,
      });
    }).then((response) => {
      expect(response.status).to.eq(201);
      ids.teacher = response.body.data._id;

      return cy.apiAs(adminToken, 'POST', '/students', {
        ...student,
        password,
      });
    }).then((response) => {
      expect(response.status).to.eq(201);
      ids.student = response.body.data._id;
    });
  });

  after(() => {
    if (ids.student) {
      cy.apiAs(adminToken, 'DELETE', `/students/${ids.student}`);
    }

    if (ids.teacher) {
      cy.apiAs(adminToken, 'DELETE', `/teachers/${ids.teacher}`);
    }
  });

  it('sends each role to its own dashboard', () => {
    cy.uiLogin(teacher.email, password);
    cy.url().should('include', '/teacher');

    cy.clearLocalStorage();

    cy.uiLogin(student.email, password);
    cy.url().should('include', '/student');
  });

  it('blocks a teacher from the admin area', () => {
    cy.uiLogin(teacher.email, password);

    cy.url().should('include', '/teacher');

    cy.visit('/admin/teachers');

    cy.url().should('include', '/unauthorized');
    cy.contains('403');
  });

  it('blocks a student from the teacher and admin areas', () => {
    cy.uiLogin(student.email, password);

    cy.url().should('include', '/student');

    cy.visit('/teacher/marks');
    cy.url().should('include', '/unauthorized');

    cy.visit('/admin');
    cy.url().should('include', '/unauthorized');
  });

  it('blocks an admin from the teacher area', () => {
    cy.env(['adminPassword']).then(({ adminPassword }) => {
      cy.uiLogin(Cypress.expose('adminEmail'), adminPassword);

      cy.url().should('include', '/admin');

      cy.visit('/teacher');
      cy.url().should('include', '/unauthorized');
    });
  });

  it('the server also rejects forbidden API calls', () => {
    cy.apiLogin(student.email, password).then((token) => {
      cy.apiAs(token, 'GET', '/teachers')
        .its('status')
        .should('eq', 403);

      cy.apiAs(token, 'POST', '/subjects', { name: 'Hack' })
        .its('status')
        .should('eq', 403);
    });

    cy.apiLogin(teacher.email, password).then((token) => {
      cy.apiAs(token, 'GET', '/students')
        .its('status')
        .should('eq', 403);
    });
  });
});
