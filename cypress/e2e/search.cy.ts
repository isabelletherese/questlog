describe('Search games', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('should filter games by title', () => {
    cy.contains('h2', 'Zelda').should('be.visible')
    cy.contains('h2', 'Super Mario').should('be.visible')

    cy.get('[aria-label="Search games or console"]').type('Zelda')

    cy.contains('h2', 'Super Mario').should('not.exist')
    cy.contains('h2', 'Zelda').should('be.visible')

    cy.get('ul li').should('have.length', 1)
  })

  it('should filter games by platform', () => {
    cy.contains('p', 'Nintendo Switch 2').should('be.visible')
    cy.contains('p', 'Mobile').should('be.visible')

    cy.get('ul li').should('have.length', 5)

    cy.get('[aria-label="Search games or console"]').type('Nintendo Switch 2')

    cy.contains('p', 'Nintendo Switch 2').should('be.visible')
    cy.contains('p', 'Mobile').should('not.exist')

    cy.get('ul li').should('have.length', 4)
  })

  it('should display a message when no games match', () => {
    cy.get('ul li').should('have.length', 5)
    cy.get('[aria-label="Search games or console"]').type('Minecraft')

    cy.get('ul li').should('have.length', 0)

    cy.contains('p', 'No games found.').should('be.visible')
  })

  it('should ignore leading and trailing spaces when searching', () => {
    cy.contains('h2', 'Zelda').should('be.visible')

    cy.get('[aria-label="Search games or console"]').type('Zelda ')

    cy.get('ul li').should('have.length', 1)
    cy.contains('h2', 'Zelda').should('be.visible')
  })
})
