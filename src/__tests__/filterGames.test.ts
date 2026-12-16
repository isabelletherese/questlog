import { describe, test, expect } from 'vitest'
import { filterGames } from '../utils/filterGames'
import type { Game } from '../types/game'

// Mock data for testing
const games: Game[] = [
  // Arrange
  {
    id: '1',
    title: 'The Legend of Zelda',
    platform: 'Nintendo Switch',
    status: 'playing',
  },
  {
    id: '2',
    title: 'The Last of Us',
    platform: 'PlayStation 5',
    status: 'completed',
  },
  {
    id: '3',
    title: 'Stardew Valley',
    platform: 'PC',
    status: 'want',
  },
]

describe('filterGames', () => {
  test('should filter games by title', () => {
    const result = filterGames(games, 'Zelda') // Act
    expect(result).toEqual([games[0]]) // Assert
  })

  test('should filter games by platform', () => {
    const result = filterGames(games, 'Playstation 5')
    expect(result).toEqual([games[1]])
  })

  test('should be case insensitive', () => {
    const result = filterGames(games, 'STaRdEw')
    expect(result).toEqual([games[2]])
  })

  test('should return an empty array when no game matches', () => {
    const result = filterGames(games, 'Minecraft')
    expect(result).toEqual([])
  })

  test('should return all games when search is empty', () => {
    const result = filterGames(games, '')
    expect(result).toEqual(games)
  })

  test('should return all matching games', () => {
    const result = filterGames(games, 'the')
    expect(result).toEqual([games[0], games[1]])
  })
})
