import dotenv from 'dotenv';
dotenv.config();

/**
 * Obtém a chave de API de forma segura e preguiçosa (lazy execution)
 */
function getApiKey() {
  const apiKey = process.env.FOOTBALL_DATA_API_KEY;
  if (!apiKey) {
    console.warn('[FootballData Service] FOOTBALL_DATA_API_KEY não está configurada no arquivo de ambiente (.env).');
  }
  return apiKey || '';
}

/**
 * Função utilitária para fazer requisições HTTP para a API Football-Data.org
 */
async function fetchFromFootballData(endpoint) {
  const apiKey = getApiKey();
  const url = `https://api.football-data.org/v4/${endpoint}`;
  
  const headers = {
    'Accept': 'application/json',
  };

  if (apiKey) {
    headers['X-Auth-Token'] = apiKey;
  }

  // Se não houver chave de API, opcionalmente tenta buscar sem ela (mas o football-data geralmente exige para a maioria dos endpoints)
  const response = await fetch(url, { headers });
  
  if (!response.ok) {
    const errText = await response.text();
    let details = errText;
    try {
      const parsed = JSON.parse(errText);
      details = parsed.message || errText;
    } catch (e) {}
    throw new Error(`Erro na API Football-Data.org (HTTP ${response.status}): ${details}`);
  }

  return response.json();
}

/**
 * Busca todos os confrontos da Copa do Mundo (World Cup - 'WC')
 * Retorna os dados mapeados conforme a padronização solicitada.
 */
export async function getWorldCupMatches() {
  try {
    const data = await fetchFromFootballData('competitions/WC/matches');
    if (!data || !data.matches) {
      return [];
    }

    return data.matches.map(mapMatchData);
  } catch (error) {
    console.error('[FootballData Service] Erro ao obter partidas da Copa do Mundo:', error.message);
    throw error;
  }
}

/**
 * Busca os detalhes de uma partida específica por seu identificador único.
 * Retorna o dado mapeado conforme a padronização solicitada.
 */
export async function getMatchById(matchId) {
  try {
    const match = await fetchFromFootballData(`matches/${matchId}`);
    return mapMatchData(match);
  } catch (error) {
    console.error(`[FootballData Service] Erro ao obter detalhes da partida ${matchId}:`, error.message);
    throw error;
  }
}

/**
 * Mapeia os dados crus de uma partida da API do Football-Data para o formato padronizado do projeto.
 */
function mapMatchData(match) {
  return {
    matchId: match.id,
    date: match.utcDate, // Data original da API no formato UTC ISO string
    status: mapStatus(match.status),
    stage: match.stage,
    group: match.group || null,
    homeTeam: match.homeTeam ? (match.homeTeam.name || match.homeTeam.shortName || '') : '',
    awayTeam: match.awayTeam ? (match.awayTeam.name || match.awayTeam.shortName || '') : '',
    homeCrest: match.homeTeam ? (match.homeTeam.crest || '') : '',
    awayCrest: match.awayTeam ? (match.awayTeam.crest || '') : '',
    homeScore: match.score && match.score.fullTime ? match.score.fullTime.home : null,
    awayScore: match.score && match.score.fullTime ? match.score.fullTime.away : null
  };
}

/**
 * Mapeia o status cru da partida para um formato amigável para exibição
 */
function mapStatus(rawStatus) {
  switch (rawStatus) {
    case 'FINISHED':
      return 'Encerrado';
    case 'IN_PLAY':
    case 'PAUSED':
      return 'Ao Vivo';
    case 'TIMED':
    case 'SCHEDULED':
      return 'Não iniciado';
    case 'POSTPONED':
      return 'Adiado';
    case 'CANCELLED':
      return 'Cancelado';
    default:
      return rawStatus || 'Agendado';
  }
}
