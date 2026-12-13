describe('Навчальна форма Robot power', () => {
  it('обчислює відповідь за поточним x і отримує підтвердження', () => {
    cy.visit('https://suninjuly.github.io/math.html')

    const alert = cy.stub().as('resultAlert')
    cy.on('window:alert', alert)

    cy.get('#input_value').invoke('text').then((text) => {
      const x = Number(text.trim())
      expect(x, 'значення x зі сторінки').to.be.within(1, 1000)

      const answer = Math.log(Math.abs(12 * Math.sin(x)))
      cy.get('#answer').type(String(answer), { delay: 0 })
    })

    cy.get('#robotCheckbox').check().should('be.checked')
    cy.get('#robotsRule').check().should('be.checked')
    cy.contains('button[type="submit"]', 'Submit').click()
    cy.get('@resultAlert').should('have.been.calledOnce')
    cy.get('@resultAlert').its('firstCall.args.0').should('match', /^Congrats, you've passed the task!/)
  })
})
