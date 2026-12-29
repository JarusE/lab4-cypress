import { checkStoreAccess } from './store-access'

const siteLinks = '#logo a[href], #menu a[href], #top-links a[href], footer a[href], #content a[href]'

function storeUrl() {
  return new URL(Cypress.expose('storeUrl'))
}

function publicRoutes(links) {
  const base = storeUrl()
  const destinations = new Map()

  for (const link of links) {
    const url = new URL(link.href)
    const route = url.searchParams.get('route')

    if (url.hostname !== base.hostname || url.pathname !== base.pathname || !route) {
      continue
    }

    // OpenCart can generate HTTP URLs even on HTTPS pages.
    url.protocol = base.protocol
    url.port = base.port
    url.hash = ''
    url.searchParams.sort()
    destinations.set(url.href, route)
  }

  return destinations
}

describe('Навігація магазину OpenCart', () => {
  before(checkStoreAccess)

  it('відкриває сторінки з меню, підвала та карти сайту', () => {
    const sitemap = storeUrl()
    sitemap.searchParams.set('route', 'information/sitemap')
    cy.visit(sitemap.href)
    cy.contains('#content h1', 'Site Map').should('be.visible')

    cy.get(siteLinks).then((links) => {
      const destinations = publicRoutes(links.toArray())
      const routes = [...destinations.values()]
      expect(routes, 'маршрути з навігації').to.include.members([
        'common/home',
        'product/category',
        'information/contact',
        'information/sitemap',
        'account/register',
        'checkout/cart',
      ])

      for (const [url, route] of destinations) {
        cy.log(route)
        cy.visit(url)
        cy.location('search').then((search) => {
          const actualRoute = new URLSearchParams(search).get('route')
          if (route === 'checkout/checkout') {
            expect(actualRoute, url).to.be.oneOf([route, 'checkout/cart'])
          } else if (route.startsWith('account/') && route !== 'account/register') {
            expect(actualRoute, url).to.be.oneOf([route, 'account/login'])
          } else if (route === 'common/home') {
            expect(actualRoute, url).to.be.oneOf([route, null])
          } else {
            expect(actualRoute, url).to.equal(route)
          }
        })
        cy.get('#content').should('be.visible')
        cy.get('#content').should('not.contain.text', 'The page you requested cannot be found')
      }
    })
  })
})
