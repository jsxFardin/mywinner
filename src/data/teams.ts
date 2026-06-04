import type { Team, GroupId } from '@/engine/types';

// Official FIFA World Cup 2026 group-stage draw — all 48 teams confirmed
// (incl. play-off winners). Team order within a group follows the published
// standings table; users reorder freely in the predictor.

export const PROVISIONAL = false; // full 48-team field confirmed

export const TEAMS: Team[] = [
  // Group A
  { id: 'mex', name: 'Mexico', code: 'MEX', flag: '🇲🇽', group: 'A', confederation: 'CONCACAF' },
  { id: 'rsa', name: 'South Africa', code: 'RSA', flag: '🇿🇦', group: 'A', confederation: 'CAF' },
  { id: 'kor', name: 'South Korea', code: 'KOR', flag: '🇰🇷', group: 'A', confederation: 'AFC' },
  { id: 'cze', name: 'Czech Republic', code: 'CZE', flag: '🇨🇿', group: 'A', confederation: 'UEFA' },
  // Group B
  { id: 'can', name: 'Canada', code: 'CAN', flag: '🇨🇦', group: 'B', confederation: 'CONCACAF' },
  { id: 'bih', name: 'Bosnia and Herzegovina', code: 'BIH', flag: '🇧🇦', group: 'B', confederation: 'UEFA' },
  { id: 'qat', name: 'Qatar', code: 'QAT', flag: '🇶🇦', group: 'B', confederation: 'AFC' },
  { id: 'sui', name: 'Switzerland', code: 'SUI', flag: '🇨🇭', group: 'B', confederation: 'UEFA' },
  // Group C
  { id: 'bra', name: 'Brazil', code: 'BRA', flag: '🇧🇷', group: 'C', confederation: 'CONMEBOL' },
  { id: 'mar', name: 'Morocco', code: 'MAR', flag: '🇲🇦', group: 'C', confederation: 'CAF' },
  { id: 'hai', name: 'Haiti', code: 'HAI', flag: '🇭🇹', group: 'C', confederation: 'CONCACAF' },
  { id: 'sco', name: 'Scotland', code: 'SCO', flag: '🏴󠁧󠁢󠁳󠁣󠁴󠁿', group: 'C', confederation: 'UEFA' },
  // Group D
  { id: 'usa', name: 'United States', code: 'USA', flag: '🇺🇸', group: 'D', confederation: 'CONCACAF' },
  { id: 'par', name: 'Paraguay', code: 'PAR', flag: '🇵🇾', group: 'D', confederation: 'CONMEBOL' },
  { id: 'aus', name: 'Australia', code: 'AUS', flag: '🇦🇺', group: 'D', confederation: 'AFC' },
  { id: 'tur', name: 'Turkey', code: 'TUR', flag: '🇹🇷', group: 'D', confederation: 'UEFA' },
  // Group E
  { id: 'ger', name: 'Germany', code: 'GER', flag: '🇩🇪', group: 'E', confederation: 'UEFA' },
  { id: 'cuw', name: 'Curaçao', code: 'CUW', flag: '🇨🇼', group: 'E', confederation: 'CONCACAF' },
  { id: 'civ', name: 'Ivory Coast', code: 'CIV', flag: '🇨🇮', group: 'E', confederation: 'CAF' },
  { id: 'ecu', name: 'Ecuador', code: 'ECU', flag: '🇪🇨', group: 'E', confederation: 'CONMEBOL' },
  // Group F
  { id: 'ned', name: 'Netherlands', code: 'NED', flag: '🇳🇱', group: 'F', confederation: 'UEFA' },
  { id: 'jpn', name: 'Japan', code: 'JPN', flag: '🇯🇵', group: 'F', confederation: 'AFC' },
  { id: 'swe', name: 'Sweden', code: 'SWE', flag: '🇸🇪', group: 'F', confederation: 'UEFA' },
  { id: 'tun', name: 'Tunisia', code: 'TUN', flag: '🇹🇳', group: 'F', confederation: 'CAF' },
  // Group G
  { id: 'bel', name: 'Belgium', code: 'BEL', flag: '🇧🇪', group: 'G', confederation: 'UEFA' },
  { id: 'egy', name: 'Egypt', code: 'EGY', flag: '🇪🇬', group: 'G', confederation: 'CAF' },
  { id: 'irn', name: 'Iran', code: 'IRN', flag: '🇮🇷', group: 'G', confederation: 'AFC' },
  { id: 'nzl', name: 'New Zealand', code: 'NZL', flag: '🇳🇿', group: 'G', confederation: 'OFC' },
  // Group H
  { id: 'esp', name: 'Spain', code: 'ESP', flag: '🇪🇸', group: 'H', confederation: 'UEFA' },
  { id: 'cpv', name: 'Cape Verde', code: 'CPV', flag: '🇨🇻', group: 'H', confederation: 'CAF' },
  { id: 'ksa', name: 'Saudi Arabia', code: 'KSA', flag: '🇸🇦', group: 'H', confederation: 'AFC' },
  { id: 'uru', name: 'Uruguay', code: 'URU', flag: '🇺🇾', group: 'H', confederation: 'CONMEBOL' },
  // Group I
  { id: 'fra', name: 'France', code: 'FRA', flag: '🇫🇷', group: 'I', confederation: 'UEFA' },
  { id: 'sen', name: 'Senegal', code: 'SEN', flag: '🇸🇳', group: 'I', confederation: 'CAF' },
  { id: 'irq', name: 'Iraq', code: 'IRQ', flag: '🇮🇶', group: 'I', confederation: 'AFC' },
  { id: 'nor', name: 'Norway', code: 'NOR', flag: '🇳🇴', group: 'I', confederation: 'UEFA' },
  // Group J
  { id: 'arg', name: 'Argentina', code: 'ARG', flag: '🇦🇷', group: 'J', confederation: 'CONMEBOL' },
  { id: 'alg', name: 'Algeria', code: 'ALG', flag: '🇩🇿', group: 'J', confederation: 'CAF' },
  { id: 'aut', name: 'Austria', code: 'AUT', flag: '🇦🇹', group: 'J', confederation: 'UEFA' },
  { id: 'jor', name: 'Jordan', code: 'JOR', flag: '🇯🇴', group: 'J', confederation: 'AFC' },
  // Group K
  { id: 'por', name: 'Portugal', code: 'POR', flag: '🇵🇹', group: 'K', confederation: 'UEFA' },
  { id: 'cod', name: 'DR Congo', code: 'COD', flag: '🇨🇩', group: 'K', confederation: 'CAF' },
  { id: 'uzb', name: 'Uzbekistan', code: 'UZB', flag: '🇺🇿', group: 'K', confederation: 'AFC' },
  { id: 'col', name: 'Colombia', code: 'COL', flag: '🇨🇴', group: 'K', confederation: 'CONMEBOL' },
  // Group L
  { id: 'eng', name: 'England', code: 'ENG', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', group: 'L', confederation: 'UEFA' },
  { id: 'cro', name: 'Croatia', code: 'CRO', flag: '🇭🇷', group: 'L', confederation: 'UEFA' },
  { id: 'gha', name: 'Ghana', code: 'GHA', flag: '🇬🇭', group: 'L', confederation: 'CAF' },
  { id: 'pan', name: 'Panama', code: 'PAN', flag: '🇵🇦', group: 'L', confederation: 'CONCACAF' },
];

export const TEAM_BY_ID: Record<string, Team> = Object.fromEntries(
  TEAMS.map((t) => [t.id, t]),
);

export function teamsInGroup(group: GroupId): Team[] {
  return TEAMS.filter((t) => t.group === group);
}
