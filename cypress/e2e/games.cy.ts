import { API_URL } from '../../src/config'

describe('Game management', () => {
  let createdGameId: string | null = null

  beforeEach(() => {
    createdGameId = null
    cy.visit('/')
  })

  afterEach(() => {
    if (createdGameId) {
      cy.request('DELETE', `${API_URL}/games/${createdGameId}`).then(() => {
        createdGameId = null
      })
    }
  })

  it('should prevent adding a game without a title', () => {
    cy.get('[aria-label="Open menu"]').click()
    cy.contains('a', '+ Add new game').click()
    cy.url().should('include', '/games/new')

    cy.get('#platform').type('Nintendo Switch')
    cy.contains('button', 'Add Game').click()

    cy.get('#title').should('match', ':invalid')
    cy.get('#title').should('have.focus')

    cy.url().should('include', '/games/new')
  })

  it('should allow the user to add a new game', () => {
    cy.get('[aria-label="Open menu"]').click()
    cy.contains('a', '+ Add new game').click()
    cy.url().should('include', '/games/new')

    cy.get('#title').type('The Sims')
    cy.get('#platform').type('PC')
    cy.get('#status').select('completed')
    cy.get('#rating').select('3')

    cy.contains('button', 'Add Game').click()

    cy.url().should('not.include', '/games/new')
    cy.url().should('include', '/games/')

    cy.location('pathname').then((path) => {
      createdGameId = path.replace('/games/', '')
    })

    cy.contains('h1', 'The Sims').should('be.visible')
    cy.contains('p', 'PC').should('be.visible')
    cy.contains('span', 'Completed').should('be.visible')
    cy.contains('p', '★ 3/5').should('be.visible')

    cy.reload()

    cy.contains('h1', 'The Sims').should('be.visible')
  })

  it('should allow the user to edit a game', () => {
    cy.get('[aria-label="Open menu"]').click()
    cy.contains('a', '+ Add new game').click()
    cy.url().should('include', '/games/new')

    cy.get('#title').type('The Sims')
    cy.get('#platform').type('PC')
    cy.get('#status').select('completed')
    cy.get('#rating').select('3')

    cy.contains('button', 'Add Game').click()

    cy.url().should('not.include', '/games/new')
    cy.url().should('include', '/games/')

    cy.location('pathname').then((path) => {
      createdGameId = path.replace('/games/', '')
    })

    cy.contains('button', 'Edit').click()

    cy.get('#title').clear().type('The Sims-updated')

    cy.contains('button', 'Save changes').click()

    cy.get('h1').should('have.text', 'The Sims-updated')

    cy.reload()

    cy.get('h1').should('have.text', 'The Sims-updated')
  })

  it('should allow the user to delete a game', () => {
    cy.get('[aria-label="Open menu"]').click()
    cy.contains('a', '+ Add new game').click()
    cy.url().should('include', '/games/new')

    cy.get('#title').type('The Sims')
    cy.get('#platform').type('PC')
    cy.get('#status').select('completed')
    cy.get('#rating').select('3')

    cy.contains('button', 'Add Game').click()

    cy.url().should('not.include', '/games/new')
    cy.url().should('include', '/games/')

    cy.location('pathname').then((path) => {
      createdGameId = path.replace('/games/', '')
    })

    cy.contains('h1', 'The Sims').should('be.visible')

    cy.contains('button', 'Delete').click()

    cy.location('pathname')
      .should('eq', '/games')
      .then(() => {
        createdGameId = null
      })

    cy.get('ul li').should('have.length', 5)
    cy.contains('h2', 'The Sims').should('not.exist')
  })
})
