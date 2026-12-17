import { useState } from 'react'
import StatusFilter from '../components/StatusFilter'
import type { Status } from '../types/status'

const TestWrapper = () => {
  const [filter, setFilter] = useState<Status | null>(null)
  return <StatusFilter filter={filter} setSelectedFilter={setFilter} />
}

describe('<StatusFilter />', () => {
  beforeEach(() => {
    cy.mount(<TestWrapper />)
  })

  it('should render all five filter buttons', () => {
    cy.get('button').should('have.length', 5)
  })

  it('should have All selected by default', () => {
    cy.contains('button', 'All').should('have.attr', 'aria-pressed', 'true')
  })

  it('should select Playing when clicked', () => {
    cy.contains('button', 'Playing').click()

    cy.contains('button', 'Playing').should('have.attr', 'aria-pressed', 'true')
    cy.contains('button', 'All').should('have.attr', 'aria-pressed', 'false')
  })

  it('should reset the filter when All is clicked', () => {
    cy.contains('button', 'Playing').click()
    cy.contains('button', 'Playing').should('have.attr', 'aria-pressed', 'true')
    cy.contains('button', 'All').should('have.attr', 'aria-pressed', 'false')

    cy.contains('button', 'All').click()

    cy.contains('button', 'Playing').should(
      'have.attr',
      'aria-pressed',
      'false',
    )
    cy.contains('button', 'All').should('have.attr', 'aria-pressed', 'true')
  })
})
