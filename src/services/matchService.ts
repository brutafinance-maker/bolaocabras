import { matches, FootballMatch } from '../data/matches';
import { knockoutMatches } from '../data/knockoutMatches';

/**
 * Retorna todos os jogos disponíveis (fase de grupos + oitavas/mata-mata caso existentes)
 */
export async function getAllMatches(): Promise<FootballMatch[]> {
  const allKnockout: FootballMatch[] = [
    ...(knockoutMatches.roundOf16 || []),
    ...(knockoutMatches.quarterFinals || []),
    ...(knockoutMatches.semiFinals || []),
    ...(knockoutMatches.thirdPlace || []),
    ...(knockoutMatches.final || [])
  ];
  return [...matches, ...allKnockout];
}

/**
 * Retorna os detalhes de uma partida específica combinando as bases
 */
export async function getMatchById(id: number): Promise<FootballMatch | null> {
  const all = await getAllMatches();
  const match = all.find((m) => m.matchId === id);
  return match || null;
}

/**
 * Retorna apenas as partidas da fase de grupos
 */
export async function getGroupMatches(): Promise<FootballMatch[]> {
  return matches.filter((m) => m.stage === 'GROUP_STAGE');
}

/**
 * Retorna a estrutura ou lista de partidas do mata-mata (knockout stage)
 */
export async function getKnockoutMatches(): Promise<FootballMatch[]> {
  return [
    ...(knockoutMatches.roundOf16 || []),
    ...(knockoutMatches.quarterFinals || []),
    ...(knockoutMatches.semiFinals || []),
    ...(knockoutMatches.thirdPlace || []),
    ...(knockoutMatches.final || [])
  ];
}
