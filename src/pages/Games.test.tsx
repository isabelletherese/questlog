import { render, screen, waitFor } from '@testing-library/react'
import { describe, test, expect, afterEach, vi } from 'vitest'
import type { Game } from '../types/game'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router'
import Games from './Games'

describe('GamesPage', () => {
  const mockGames: Game[] = [
    { id: '1', title: 'Game 1', platform: 'Platform 1', status: 'completed' },
    { id: '2', title: 'Game 2', platform: 'Platform 2', status: 'playing' },
  ]

  test('should display games when fetch is successful', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve(Response.json(mockGames)),
    )

    render(<Games />, { wrapper: MemoryRouter })

    expect(screen.getByText('Loading games...')).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.queryByText('Loading games...')).not.toBeInTheDocument()

      expect(screen.getByText('Game 1')).toBeInTheDocument()
      expect(screen.getByText('Game 2')).toBeInTheDocument()
    })
  })

  test('should display an error message when the server returns 500', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve(
        Response.json({ message: 'Server error' }, { status: 500 }),
      ),
    )

    render(<Games />, { wrapper: MemoryRouter })

    await waitFor(() => {
      expect(screen.queryByText('Loading games...')).not.toBeInTheDocument()

      expect(
        screen.getByText('Could not load games: Server error'),
      ).toBeInTheDocument()
      expect(screen.queryByText('Showing 0 of 0 games')).not.toBeInTheDocument()
      expect(screen.queryAllByRole('listitem')).toHaveLength(0)
    })
  })

  test('should display an empty state when no games are returned', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve(Response.json([])),
    )

    render(<Games />, { wrapper: MemoryRouter })

    await waitFor(() => {
      expect(screen.queryByText('Loading games...')).not.toBeInTheDocument()

      expect(
        screen.getByText(
          'You have no games yet. Add your first game from the menu.',
        ),
      ).toBeInTheDocument()
      expect(screen.queryAllByRole('listitem')).toHaveLength(0)
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })
})
