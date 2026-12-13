
describe('School flow: admin, teacher and student', () => {
  const stamp = Date.now();
  const password = 'Cypress@123';

  const names = {
    teacher: `Flow Teacher ${stamp}`,
    student: `Flow Student ${stamp}`,
    subject: `Flow Subject ${stamp}`,
    grade: `Flow Grade ${stamp}`,
  };

  const emails = {
    teacher: `flow.teacher.${stamp}@test.com`,
    student: `flow.student.${stamp}@test.com`,
  };

  const ids = {};
  let adminToken;
  let adminPassword;

  
before(() => {
  return cy.env(['adminPassword']).then(({ adminPassword: storedPassword }) => {
    adminPassword = storedPassword;

    return cy.apiLogin(
      Cypress.expose('adminEmail'),
      adminPassword
    );
  }).then((token) => {
    adminToken = token;

    return cy.apiAs(adminToken, 'POST', '/teachers', {
      name: names.teacher,
      email: emails.teacher,
      password,
    });
  }).then((r) => {
    cy.log('Teacher creation: ' + r.status);
    expect(r.status).to.eq(201);
    ids.teacher = r.body.data._id;

    return cy.apiAs(adminToken, 'POST', '/subjects', {
      name: names.subject,
    });
  }).then((r) => {
    cy.log('Subject creation: ' + r.status);
    expect(r.status).to.eq(201);
    ids.subject = r.body.data._id;

    return cy.apiAs(adminToken, 'POST', '/grades', {
      gradeName: names.grade,
    });
  }).then((r) => {
    cy.log('Grade creation: ' + r.status);
    cy.log('Grade response: ' + JSON.stringify(r.body));

    expect(r.status).to.eq(201);
    ids.grade = r.body.data._id;

    
      // Assign the teacher to the grade
      return cy.apiAs(adminToken, 'PUT', `/grades/${ids.grade}/teachers`, {
        teachers: [ids.teacher],
      });
    }).then((r) => {
      cy.log('Teacher assignment: ' + r.status);
      cy.log('Teacher assignment response: ' + JSON.stringify(r.body));
      expect(r.status).to.eq(200);

      // Assign the subject to the grade
      return cy.apiAs(adminToken, 'PUT', `/grades/${ids.grade}/subjects`, {
        subjects: [ids.subject],
      });
    }).then((r) => {
      cy.log('Subject assignment: ' + r.status);
      expect(r.status).to.eq(200);
    });
});

  // Deleting the student first also removes the marks
after(() => {
  if (ids.student) {
    cy.apiAs(adminToken, 'DELETE', `/students/${ids.student}`);
  }

  if (ids.teacher) {
    cy.apiAs(adminToken, 'DELETE', `/teachers/${ids.teacher}`);
  }

  if (ids.grade) {
    cy.apiAs(adminToken, 'DELETE', `/grades/${ids.grade}`);
  }

  if (ids.subject) {
    cy.apiAs(adminToken, 'DELETE', `/subjects/${ids.subject}`);
  }
});

  it('1. admin creates a student in the interface', () => {
    cy.uiLogin(Cypress.expose('adminEmail'), adminPassword);

cy.url().then((url) => {
  cy.log('URL after admin login: ' + url);
});

cy.visit('/admin/students');

cy.url().then((url) => {
  cy.log('URL after visiting students: ' + url);
});

cy.screenshot('students-page-before-add');

cy.get('body').then(($body) => {
  cy.log('Page text: ' + $body.text().slice(0, 1000));
});

cy.contains('button', 'Add Student').click();

    cy.get('[role="dialog"]')
  .filter(':visible')
  .last()
  .within(() => {
      cy.get('input[name="name"]').type(names.student);
      cy.get('input[name="email"]').type(emails.student);
      cy.get('input[name="password"]').type(password, { log: false });
      cy.contains('button', 'Add Student').click();
    });

    cy.contains('Student created successfully');
    cy.get('input[placeholder*="Search"]').type(names.student);
    cy.contains('tr', names.student).should('contain', emails.student);

    // Put the new student into the grade through the API
    cy.then(() =>
      cy.apiAs(adminToken, 'GET', `/students?search=${emails.student}`)
    ).then((r) => {
      ids.student = r.body.data.items[0]._id;
    });

    cy.then(() =>
      cy.apiAs(adminToken, 'PUT', `/grades/${ids.grade}/students`, {
        students: [ids.student]
      })
    ).its('status').should('eq', 200);
  });

  it('2. teacher records marks for the student', () => {
    cy.uiLogin(emails.teacher, password);
    cy.visit('/teacher/marks');

    cy.contains('tr', names.student).within(() => {
      cy.get('input[type="number"]').type('88');
      cy.contains('button', 'Save').click();
    });

    cy.contains('Marks saved');
    cy.contains('tr', names.student).should('contain', '88 · A');
  });

  it('2b. the interface blocks marks above 100', () => {
    cy.uiLogin(emails.teacher, password);
    cy.visit('/teacher/marks');

    cy.contains('tr', names.student).within(() => {
      cy.get('input[type="number"]').clear().type('150');
      cy.contains('Enter 0 to 100');
      cy.contains('button', 'Update').should('be.disabled');
    });
  });

  it('3. student sees their marks', () => {
    cy.uiLogin(emails.student, password);
    cy.url().should('include', '/student');

    cy.contains(names.subject);
    cy.contains('88 · A');
    cy.contains('Overall average');
  });
});
