import { checkStoreAccess } from './store-access'

function storeUrl() {
  return new URL(Cypress.expose('storeUrl'))
}

function openStore(route) {
  const url = storeUrl()
  if (route) {
    url.searchParams.set('route', route)
  }
  cy.visit(url.href)
}

describe('Функціональність магазину OpenCart', () => {
  before(checkStoreAccess)

  it('реєструє нового користувача з унікальною тестовою адресою', () => {
    openStore('account/register')
    cy.contains('#content legend', 'Your Personal Details').should('be.visible')

    const email = 'lab4-' + Date.now() + '-' + Cypress._.random(100000, 999999) + '@example.com'
    const password = 'Lab4-Demo#2026'
    cy.get('#input-firstname').type('Test')
    cy.get('#input-lastname').type('Student')
    cy.get('#input-email').type(email)
    cy.get('#input-telephone').type('2025550104')
    cy.get('#input-password').type(password, { log: false })
    cy.get('#input-confirm').type(password, { log: false })
    cy.get('input[name="agree"]').check().should('be.checked')
    cy.get('#content input[type="submit"][value="Continue"]').click()

    cy.location('search').should((search) => {
      expect(new URLSearchParams(search).get('route')).to.equal('account/success')
    })
    cy.contains('#content h1', 'Your Account Has Been Created!').should('be.visible')
  })

  it('знаходить iPhone через пошук у каталозі', () => {
    openStore()

    cy.get('#search input[name="search"]').type('iPhone')
    cy.get('#search button').click()
    cy.location('search').then((search) => {
      const params = new URLSearchParams(search)
      expect(params.get('route')).to.equal('product/search')
      expect(params.get('search')).to.equal('iPhone')
    })
    cy.contains('#content .product-thumb h4 a', /^iPhone$/).should('be.visible')
  })
})
