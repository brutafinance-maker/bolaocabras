export interface FootballMatch {
  matchId: number;
  homeTeam: string;
  awayTeam: string;
  date: string;       // Formato ISO (ex: "2026-06-11T16:00:00")
  stage: string;      // Competição (ex: "GROUP_STAGE")
  group: string | null; // Grupo (ex: "A")
  status: string;     // status amigável (ex: "FINISHED" ou "SCHEDULED")
  homeScore?: number | null;
  awayScore?: number | null;
  homeCrest?: string;
  awayCrest?: string;
}

// Map mapping team names to their FlagCDN flags for visual richness
export const TEAM_FLAG_MAP: Record<string, string> = {
  "Mexico": "https://flagcdn.com/w160/mx.png",
  "South Africa": "https://flagcdn.com/w160/za.png",
  "Brazil": "https://flagcdn.com/w160/br.png",
  "Morocco": "https://flagcdn.com/w160/ma.png",
  "Germany": "https://flagcdn.com/w160/de.png",
  "Curacao": "https://flagcdn.com/w160/cw.png",
  "Netherlands": "https://flagcdn.com/w160/nl.png",
  "Japan": "https://flagcdn.com/w160/jp.png",
  "Belgium": "https://flagcdn.com/w160/be.png",
  "Egypt": "https://flagcdn.com/w160/eg.png",
  "Saudi Arabia": "https://flagcdn.com/w160/sa.png",
  "Uruguay": "https://flagcdn.com/w160/uy.png",
  "Spain": "https://flagcdn.com/w160/es.png",
  "Cape Verde": "https://flagcdn.com/w160/cv.png",
  "France": "https://flagcdn.com/w160/fr.png",
  "Senegal": "https://flagcdn.com/w160/sn.png",
  "Iraq": "https://flagcdn.com/w160/iq.png",
  "Norway": "https://flagcdn.com/w160/no.png",
  "Argentina": "https://flagcdn.com/w160/ar.png",
  "Algeria": "https://flagcdn.com/w160/dz.png",
  "Uzbekistan": "https://flagcdn.com/w160/uz.png",
  "Colombia": "https://flagcdn.com/w160/co.png",
  "Portugal": "https://flagcdn.com/w160/pt.png",
  "DR Congo": "https://flagcdn.com/w160/cd.png",
  "England": "https://flagcdn.com/w160/gb-eng.png",
  "Croatia": "https://flagcdn.com/w160/hr.png",
  "Jordan": "https://flagcdn.com/w160/jo.png",
  "Austria": "https://flagcdn.com/w160/at.png",
  "Haiti": "https://flagcdn.com/w160/ht.png",
  "Scotland": "https://flagcdn.com/w160/gb-sct.png",
  "Ivory Coast": "https://flagcdn.com/w160/ci.png",
  "Ecuador": "https://flagcdn.com/w160/ec.png",
  "Iran": "https://flagcdn.com/w160/ir.png",
  "New Zealand": "https://flagcdn.com/w160/nz.png",
  "Ghana": "https://flagcdn.com/w160/gh.png",
  "Sweden": "https://flagcdn.com/w160/se.png",
  "Tunisia": "https://flagcdn.com/w160/tn.png",
  "Czech Republic": "https://flagcdn.com/w160/cz.png",
  "Panama": "https://flagcdn.com/w160/pa.png",
  "South Korea": "https://flagcdn.com/w160/kr.png"
};

const getCrestUrl = (team: string): string => {
  return TEAM_FLAG_MAP[team] || "https://flagcdn.com/w160/un.png";
};

const rawMatches: Omit<FootballMatch, "homeCrest" | "awayCrest">[] = [
  {
    matchId: 1,
    homeTeam: "Mexico",
    awayTeam: "South Africa",
    date: "2026-06-11T16:00:00",
    stage: "GROUP_STAGE",
    group: "A",
    status: "FINISHED",
    homeScore: 2,
    awayScore: 0
  },
  {
    matchId: 2,
    homeTeam: "Brazil",
    awayTeam: "Morocco",
    date: "2026-06-13T19:00:00",
    stage: "GROUP_STAGE",
    group: "C",
    status: "SCHEDULED"
  },
  {
    matchId: 3,
    homeTeam: "Germany",
    awayTeam: "Curacao",
    date: "2026-06-14T14:00:00",
    stage: "GROUP_STAGE",
    group: "E",
    status: "SCHEDULED"
  },
  {
    matchId: 4,
    homeTeam: "Netherlands",
    awayTeam: "Japan",
    date: "2026-06-14T17:00:00",
    stage: "GROUP_STAGE",
    group: "F",
    status: "SCHEDULED"
  },
  {
    matchId: 5,
    homeTeam: "Belgium",
    awayTeam: "Egypt",
    date: "2026-06-15T16:00:00",
    stage: "GROUP_STAGE",
    group: "G",
    status: "SCHEDULED"
  },
  {
    matchId: 6,
    homeTeam: "Saudi Arabia",
    awayTeam: "Uruguay",
    date: "2026-06-15T19:00:00",
    stage: "GROUP_STAGE",
    group: "H",
    status: "SCHEDULED"
  },
  {
    matchId: 7,
    homeTeam: "Spain",
    awayTeam: "Cape Verde",
    date: "2026-06-15T13:00:00",
    stage: "GROUP_STAGE",
    group: "H",
    status: "SCHEDULED"
  },
  {
    matchId: 8,
    homeTeam: "France",
    awayTeam: "Senegal",
    date: "2026-06-16T16:00:00",
    stage: "GROUP_STAGE",
    group: "I",
    status: "SCHEDULED"
  },
  {
    matchId: 9,
    homeTeam: "Iraq",
    awayTeam: "Norway",
    date: "2026-06-16T19:00:00",
    stage: "GROUP_STAGE",
    group: "I",
    status: "SCHEDULED"
  },
  {
    matchId: 10,
    homeTeam: "Argentina",
    awayTeam: "Algeria",
    date: "2026-06-16T22:00:00",
    stage: "GROUP_STAGE",
    group: "J",
    status: "SCHEDULED"
  },
  {
    matchId: 11,
    homeTeam: "Uzbekistan",
    awayTeam: "Colombia",
    date: "2026-06-17T23:00:00",
    stage: "GROUP_STAGE",
    group: "K",
    status: "SCHEDULED"
  },
  {
    matchId: 12,
    homeTeam: "Portugal",
    awayTeam: "DR Congo",
    date: "2026-06-17T14:00:00",
    stage: "GROUP_STAGE",
    group: "K",
    status: "SCHEDULED"
  },
  {
    matchId: 13,
    homeTeam: "England",
    awayTeam: "Croatia",
    date: "2026-06-17T17:00:00",
    stage: "GROUP_STAGE",
    group: "L",
    status: "SCHEDULED"
  },
  {
    matchId: 14,
    homeTeam: "Argentina",
    awayTeam: "Austria",
    date: "2026-06-22T14:00:00",
    stage: "GROUP_STAGE",
    group: "J",
    status: "SCHEDULED"
  },
  {
    matchId: 15,
    homeTeam: "Jordan",
    awayTeam: "Argentina",
    date: "2026-06-27T23:00:00",
    stage: "GROUP_STAGE",
    group: "J",
    status: "SCHEDULED"
  },
  {
    matchId: 16,
    homeTeam: "Brazil",
    awayTeam: "Haiti",
    date: "2026-06-19T21:30:00",
    stage: "GROUP_STAGE",
    group: "C",
    status: "SCHEDULED"
  },
  {
    matchId: 17,
    homeTeam: "Scotland",
    awayTeam: "Brazil",
    date: "2026-06-24T19:00:00",
    stage: "GROUP_STAGE",
    group: "C",
    status: "SCHEDULED"
  },
  {
    matchId: 18,
    homeTeam: "Scotland",
    awayTeam: "Morocco",
    date: "2026-06-19T19:00:00",
    stage: "GROUP_STAGE",
    group: "C",
    status: "SCHEDULED"
  },
  {
    matchId: 19,
    homeTeam: "Morocco",
    awayTeam: "Haiti",
    date: "2026-06-24T19:00:00",
    stage: "GROUP_STAGE",
    group: "C",
    status: "SCHEDULED"
  },
  {
    matchId: 20,
    homeTeam: "Colombia",
    awayTeam: "DR Congo",
    date: "2026-06-23T23:00:00",
    stage: "GROUP_STAGE",
    group: "K",
    status: "SCHEDULED"
  },
  {
    matchId: 21,
    homeTeam: "Colombia",
    awayTeam: "Portugal",
    date: "2026-06-27T20:30:00",
    stage: "GROUP_STAGE",
    group: "K",
    status: "SCHEDULED"
  },
  {
    matchId: 22,
    homeTeam: "Mexico",
    awayTeam: "South Korea",
    date: "2026-06-18T22:00:00",
    stage: "GROUP_STAGE",
    group: "A",
    status: "SCHEDULED"
  },
  {
    matchId: 23,
    homeTeam: "Czech Republic",
    awayTeam: "Mexico",
    date: "2026-06-24T22:00:00",
    stage: "GROUP_STAGE",
    group: "A",
    status: "SCHEDULED"
  },
  {
    matchId: 24,
    homeTeam: "Uruguay",
    awayTeam: "Cape Verde",
    date: "2026-06-21T19:00:00",
    stage: "GROUP_STAGE",
    group: "H",
    status: "SCHEDULED"
  },
  {
    matchId: 25,
    homeTeam: "Uruguay",
    awayTeam: "Spain",
    date: "2026-06-26T21:00:00",
    stage: "GROUP_STAGE",
    group: "H",
    status: "SCHEDULED"
  },
  {
    matchId: 26,
    homeTeam: "Germany",
    awayTeam: "Ivory Coast",
    date: "2026-06-20T17:00:00",
    stage: "GROUP_STAGE",
    group: "E",
    status: "SCHEDULED"
  },
  {
    matchId: 27,
    homeTeam: "Ecuador",
    awayTeam: "Germany",
    date: "2026-06-25T17:00:00",
    stage: "GROUP_STAGE",
    group: "E",
    status: "SCHEDULED"
  },
  {
    matchId: 28,
    homeTeam: "Belgium",
    awayTeam: "Iran",
    date: "2026-06-21T16:00:00",
    stage: "GROUP_STAGE",
    group: "G",
    status: "SCHEDULED"
  },
  {
    matchId: 29,
    homeTeam: "New Zealand",
    awayTeam: "Belgium",
    date: "2026-06-27T00:00:00",
    stage: "GROUP_STAGE",
    group: "G",
    status: "SCHEDULED"
  },
  {
    matchId: 30,
    homeTeam: "Panama",
    awayTeam: "Croatia",
    date: "2026-06-23T20:00:00",
    stage: "GROUP_STAGE",
    group: "L",
    status: "SCHEDULED"
  },
  {
    matchId: 31,
    homeTeam: "Croatia",
    awayTeam: "Ghana",
    date: "2026-06-27T18:00:00",
    stage: "GROUP_STAGE",
    group: "L",
    status: "SCHEDULED"
  },
  {
    matchId: 32,
    homeTeam: "Spain",
    awayTeam: "Saudi Arabia",
    date: "2026-06-21T13:00:00",
    stage: "GROUP_STAGE",
    group: "H",
    status: "SCHEDULED"
  },
  {
    matchId: 33,
    homeTeam: "France",
    awayTeam: "Iraq",
    date: "2026-06-22T18:00:00",
    stage: "GROUP_STAGE",
    group: "I",
    status: "SCHEDULED"
  },
  {
    matchId: 34,
    homeTeam: "Norway",
    awayTeam: "France",
    date: "2026-06-26T16:00:00",
    stage: "GROUP_STAGE",
    group: "I",
    status: "SCHEDULED"
  },
  {
    matchId: 35,
    homeTeam: "Netherlands",
    awayTeam: "Sweden",
    date: "2026-06-20T14:00:00",
    stage: "GROUP_STAGE",
    group: "F",
    status: "SCHEDULED"
  },
  {
    matchId: 36,
    homeTeam: "Tunisia",
    awayTeam: "Netherlands",
    date: "2026-06-25T20:00:00",
    stage: "GROUP_STAGE",
    group: "F",
    status: "SCHEDULED"
  },
  {
    matchId: 37,
    homeTeam: "England",
    awayTeam: "Ghana",
    date: "2026-06-23T17:00:00",
    stage: "GROUP_STAGE",
    group: "L",
    status: "SCHEDULED"
  },
  {
    matchId: 38,
    homeTeam: "Panama",
    awayTeam: "England",
    date: "2026-06-27T18:00:00",
    stage: "GROUP_STAGE",
    group: "L",
    status: "SCHEDULED"
  },
  {
    matchId: 39,
    homeTeam: "Portugal",
    awayTeam: "Uzbekistan",
    date: "2026-06-23T14:00:00",
    stage: "GROUP_STAGE",
    group: "K",
    status: "SCHEDULED"
  },
  {
    matchId: 40,
    homeTeam: "Norway",
    awayTeam: "Senegal",
    date: "2026-06-22T21:00:00",
    stage: "GROUP_STAGE",
    group: "I",
    status: "SCHEDULED"
  },
  {
    matchId: 41,
    homeTeam: "Tunisia",
    awayTeam: "Japan",
    date: "2026-06-21T01:00:00",
    stage: "GROUP_STAGE",
    group: "F",
    status: "SCHEDULED"
  },
  {
    matchId: 42,
    homeTeam: "Japan",
    awayTeam: "Sweden",
    date: "2026-06-25T20:00:00",
    stage: "GROUP_STAGE",
    group: "F",
    status: "SCHEDULED"
  }
];

export const matches: FootballMatch[] = rawMatches.map((m) => ({
  ...m,
  homeCrest: getCrestUrl(m.homeTeam),
  awayCrest: getCrestUrl(m.awayTeam),
  homeScore: m.homeScore !== undefined ? m.homeScore : null,
  awayScore: m.awayScore !== undefined ? m.awayScore : null
}));
