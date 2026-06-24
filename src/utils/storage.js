// ── Storage helpers (localStorage) ───────────────────────────────

const PLAYERS_KEY = 'chess_arena_players'

export function loadPlayers() {
  try {
    return JSON.parse(localStorage.getItem(PLAYERS_KEY)) || {}
  } catch {
    return {}
  }
}

export function savePlayer(player) {
  const players = loadPlayers()
  players[player.email] = player
  localStorage.setItem(PLAYERS_KEY, JSON.stringify(players))
}

export function getPlayer(email) {
  return loadPlayers()[email] || null
}

export function createOrGetPlayer(email, nick) {
  const existing = getPlayer(email)
  if (existing) return existing
  const player = { email, nick, rating: 800, wins: 0, losses: 0, draws: 0 }
  savePlayer(player)
  return player
}

export function getAllPlayers() {
  return Object.values(loadPlayers()).sort((a, b) => b.rating - a.rating)
}

export function updateRating(email, delta) {
  const players = loadPlayers()
  if (players[email]) {
    players[email].rating = Math.max(0, players[email].rating + delta)
    localStorage.setItem(PLAYERS_KEY, JSON.stringify(players))
    return players[email].rating
  }
  return 800
}

export function recordResult(email, result) {
  const players = loadPlayers()
  if (players[email]) {
    if (result === 'win') players[email].wins = (players[email].wins || 0) + 1
    if (result === 'loss') players[email].losses = (players[email].losses || 0) + 1
    if (result === 'draw') players[email].draws = (players[email].draws || 0) + 1
    localStorage.setItem(PLAYERS_KEY, JSON.stringify(players))
  }
}

export function getTier(rating) {
  if (rating >= 2000) return { name: 'Grandmaster', icon: '👑', color: '#f59e0b' }
  if (rating >= 1600) return { name: 'Master', icon: '💎', color: '#8b5cf6' }
  if (rating >= 1200) return { name: 'Expert', icon: '🥇', color: '#3b82f6' }
  if (rating >= 900)  return { name: 'Advanced', icon: '🥈', color: '#10b981' }
  return { name: 'Beginner', icon: '🌱', color: '#6b7280' }
}
