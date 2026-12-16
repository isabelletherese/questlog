import type { Game } from '../types/game'

export const filterGames = (games: Game[], search: string): Game[] => {
  return games.filter((game) => {
    const matchesSearch =
      game.title.toLowerCase().includes(search.toLowerCase()) ||
      game.platform.toLowerCase().includes(search.toLowerCase())

    return matchesSearch
  })
}
