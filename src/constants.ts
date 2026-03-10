export interface Match {
  id: string;
  sport: 'Football' | 'Basketball' | 'Tennis' | 'Formula 1' | 'UFC';
  homeTeam: string;
  awayTeam: string;
  homeScore?: number;
  awayScore?: number;
  status: 'live' | 'upcoming' | 'finished';
  startTime: string;
  thumbnail: string;
  league: string;
  viewerCount?: string;
  embedCode?: string;
}

export const MOCK_MATCHES: Match[] = [
  {
    id: '1',
    sport: 'Football',
    homeTeam: 'Real Madrid',
    awayTeam: 'Manchester City',
    homeScore: 2,
    awayScore: 1,
    status: 'live',
    startTime: '20:00',
    thumbnail: 'https://picsum.photos/seed/football1/800/450',
    league: 'UEFA Champions League',
    viewerCount: '1.2M'
  },
  {
    id: '2',
    sport: 'Basketball',
    homeTeam: 'LA Lakers',
    awayTeam: 'Golden State Warriors',
    homeScore: 102,
    awayScore: 98,
    status: 'live',
    startTime: '19:30',
    thumbnail: 'https://picsum.photos/seed/basketball1/800/450',
    league: 'NBA Regular Season',
    viewerCount: '850K'
  },
  {
    id: '3',
    sport: 'Formula 1',
    homeTeam: 'Monaco Grand Prix',
    awayTeam: 'Qualifying',
    status: 'live',
    startTime: '15:00',
    thumbnail: 'https://picsum.photos/seed/f1/800/450',
    league: 'Formula 1',
    viewerCount: '2.4M'
  },
  {
    id: '4',
    sport: 'Football',
    homeTeam: 'Liverpool',
    awayTeam: 'Arsenal',
    status: 'upcoming',
    startTime: 'Tomorrow, 17:30',
    thumbnail: 'https://picsum.photos/seed/football2/800/450',
    league: 'Premier League'
  },
  {
    id: '5',
    sport: 'Tennis',
    homeTeam: 'Carlos Alcaraz',
    awayTeam: 'Jannik Sinner',
    status: 'upcoming',
    startTime: 'Today, 22:00',
    thumbnail: 'https://picsum.photos/seed/tennis1/800/450',
    league: 'Indian Wells Final'
  },
  {
    id: '6',
    sport: 'UFC',
    homeTeam: 'Makhachev',
    awayTeam: 'Poirier',
    status: 'upcoming',
    startTime: 'Sunday, 04:00',
    thumbnail: 'https://picsum.photos/seed/ufc1/800/450',
    league: 'UFC 302'
  }
];
