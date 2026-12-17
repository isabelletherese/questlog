import GameForm from '../components/GameForm'
import type { GameInput } from '../types/game'

const initialInputs: GameInput = {
  title: '',
  platform: '',
  status: 'want',
  rating: '',
  coverUrl: '',
  notes: '',
}

describe('<GameForm/>', () => {
  beforeEach(() => {
    cy.mount(
      <GameForm
        initialInputs={initialInputs}
        onSubmit={cy.stub().as('onSubmit')}
        isSaving={false}
        error=""
        submitLabel="Add game"
      />,
    )
  })

  it('should allow the user to enter a game title', () => {
    cy.get('#title').type('The Legend of Zelda')
    cy.get('#title').should('have.value', 'The Legend of Zelda')
  })

  it('should allow the user to select a status', () => {
    cy.get('#status').should('have.value', 'want')

    cy.get('#status').select('playing')
    cy.get('#status').should('have.value', 'playing')
  })

  it('should allow the user to select a rating', () => {
    cy.get('#rating').should('have.value', '')

    cy.get('#rating').select('5')
    cy.get('#rating').should('have.value', '5')
  })

  it('should prevent submission when title is empty', () => {
    cy.get('#platform').type('Nintendo Switch')

    cy.contains('button', 'Add game').click()

    cy.get('@onSubmit').should('not.have.been.called')
  })

  it('should prevent submission when platform is empty', () => {
    cy.get('#title').type('Zelda')

    cy.contains('button', 'Add game').click()

    cy.get('@onSubmit').should('not.have.been.called')
  })

  it('should prevent submission when cover URL is invalid', () => {
    cy.get('#title').type('Zelda')
    cy.get('#platform').type('Nintendo Switch')
    cy.get('#coverUrl').type('hej')

    cy.contains('button', 'Add game').click()

    cy.get('@onSubmit').should('not.have.been.called')
  })

  it('should disable the submit button while saving', () => {
    cy.mount(
      <GameForm
        initialInputs={initialInputs}
        onSubmit={cy.stub()}
        isSaving={true}
        error=""
        submitLabel="Add game"
      />,
    )

    cy.contains('button', 'Saving...').should('be.disabled')
  })

  it('should display an error message when saving fails', () => {
    cy.mount(
      <GameForm
        initialInputs={initialInputs}
        onSubmit={cy.stub()}
        isSaving={false}
        error="Something went wrong"
        submitLabel="Add game"
      />,
    )

    cy.contains('Could not save game: Something went wrong').should(
      'be.visible',
    )
  })

  it('should submit the form once with the correct game data', () => {
    cy.get('#title').type('Zelda')
    cy.get('#platform').type('Nintendo Switch')
    cy.get('#status').select('playing')
    cy.get('#rating').select('5')

    cy.contains('button', 'Add game').click()
    cy.get('@onSubmit').should('have.been.calledOnceWithExactly', {
      title: 'Zelda',
      platform: 'Nintendo Switch',
      status: 'playing',
      rating: 5,
      coverUrl: '',
      notes: '',
    })
  })
})
