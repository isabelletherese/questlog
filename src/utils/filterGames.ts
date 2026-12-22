import type { Game } from '../types/game'

export const filterGames = (games: Game[], search: string): Game[] => {
  const normalizedSearch = search.trim().toLowerCase()

  return games.filter((game) => {
    const matchesSearch =
      game.title.toLowerCase().includes(normalizedSearch) ||
      game.platform.toLowerCase().includes(normalizedSearch)

    return matchesSearch
  })
}
