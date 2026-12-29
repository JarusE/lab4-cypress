export function checkStoreAccess() {
  const url = Cypress.expose('storeUrl')
  cy.request({ url, failOnStatusCode: false }).then((response) => {
    expect(response.status, 'Доступ до магазину ' + url + ' (HTTP 401 означає, що потрібна авторизація)').to.eq(200)
  })
}
