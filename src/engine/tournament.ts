// Official FIFA World Cup 2026 format constants. Single source of truth.
// DO NOT hardcode these counts anywhere else.

export const TOURNAMENT = {
  name: 'FIFA World Cup 26',
  teams: 48,
  groups: 12,
  teamsPerGroup: 4,
  groupWinnersAdvance: 12,
  runnersUpAdvance: 12,
  thirdPlaceAdvance: 8, // 8 best third-placed teams
  knockoutTeams: 32, // 24 + 8 -> Round of 32
  hosts: ['United States', 'Canada', 'Mexico'],
  window: 'June 11 – July 19, 2026',
  finalVenue: 'MetLife Stadium, New Jersey',
} as const;
