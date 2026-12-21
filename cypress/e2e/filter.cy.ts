describe('Filter games', () => {
  beforeEach(() => {
    cy.visit('/')
    cy.get('ul li').should('have.length', 5)
  })

  it('should filter games by status', () => {
    cy.contains('button', 'Playing').click()

    cy.contains('button', 'Playing').should('have.attr', 'aria-pressed', 'true')
    cy.get('ul li').should('have.length', 2)
    cy.get('ul li span:contains("Playing")').should('have.length', 2)
  })

  it('should display all games when All is clicked', () => {
    cy.contains('button', 'Playing').click()

    cy.contains('button', 'Playing').should('have.attr', 'aria-pressed', 'true')
    cy.get('ul li').should('have.length', 2)
    cy.get('ul li span:contains("Playing")').should('have.length', 2)

    cy.contains('button', 'All').click()
    cy.contains('button', 'Playing').should(
      'have.attr',
      'aria-pressed',
      'false',
    )
    cy.contains('button', 'All').should('have.attr', 'aria-pressed', 'true')

    cy.get('ul li').should('have.length', 5)
  })

  it('should persist the selected filter after page reload', () => {
    cy.contains('button', 'Playing').click()

    cy.contains('button', 'Playing').should('have.attr', 'aria-pressed', 'true')
    cy.get('ul li').should('have.length', 2)

    cy.reload()

    cy.contains('button', 'Playing').should('have.attr', 'aria-pressed', 'true')
    cy.get('ul li').should('have.length', 2)
    cy.get('ul li span:contains("Playing")').should('have.length', 2)
  })
})
