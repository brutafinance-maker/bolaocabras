/**
 * Serviço de API unificado para a integração com Football-Data.org
 * Consome os dados fornecidos pelo nosso backend proxy /api/matches,
 * garantindo a confidencialidade das chaves e a integridade da aplicação.
 */

export interface FootballMatch {
  matchId: number;
  date: string;       // Formato UTC ISO string (ex: "2026-06-12T19:00:00Z")
  status: string;     // Amigável (ex: "Não iniciado", "Ao Vivo", "Encerrado")
  stage: string;      // Fase da competição (ex: "GROUP_STAGE", "LAST_16", etc)
  group: string | null; // Grupo (ex: "Group A")
  homeTeam: string;
  awayTeam: string;
  homeCrest: string;
  awayCrest: string;
  homeScore: number | null;
  awayScore: number | null;
}

export interface MatchesProxyResponse {
  success: boolean;
  count: number;
  data: FootballMatch[];
}

export interface MatchDetailsProxyResponse {
  success: boolean;
  data: FootballMatch;
}

export interface FootballDataStatusResponse {
  configured: boolean;
  status: string;
  timestamp: string;
}

const CACHE_KEY = 'football_data_world_cup_matches';
const CACHE_TIME_KEY = 'football_data_world_cup_matches_time';
const CACHE_DURATION_MS = 30 * 60 * 1000; // 30 minutos (1800000 ms)

/**
 * Busca todas as partidas da Copa do Mundo catalogadas na Football-Data.org através do proxy.
 * Possui cache inteligente de 30 minutos local.
 */
export async function getWorldCupMatches(): Promise<FootballMatch[]> {
  // Tentar ler cache local primeiro
  const cachedDataStr = localStorage.getItem(CACHE_KEY);
  const cachedTimeStr = localStorage.getItem(CACHE_TIME_KEY);
  
  if (cachedDataStr && cachedTimeStr) {
    const timestamp = parseInt(cachedTimeStr, 10);
    const age = Date.now() - timestamp;
    if (age < CACHE_DURATION_MS) {
      try {
        const parsed = JSON.parse(cachedDataStr);
        if (Array.isArray(parsed) && parsed.length > 0) {
          console.log(`[API Service] Carregado ${parsed.length} jogos do cache de 30 min.`);
          return parsed;
        }
      } catch (err) {
        console.error('[API Service] Falha ao parsear cache do LocalStorage:', err);
      }
    }
  }

  // Se o cache expirou ou não existe, buscar do proxy Express/Vite
  try {
    const response = await fetch('/api/matches');
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.details || errData.error || `Erro na resposta do proxy: Código ${response.status}`);
    }
    
    const result: MatchesProxyResponse = await response.json();
    const data = result.data || [];
    
    // Atualizar o cache
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
    localStorage.setItem(CACHE_TIME_KEY, String(Date.now()));
    
    return data;
  } catch (error) {
    console.error('[API Service] Erro de rede ao buscar do proxy. Verificando fallback do cache expirado:', error);
    if (cachedDataStr) {
      try {
        const parsed = JSON.parse(cachedDataStr);
        if (Array.isArray(parsed) && parsed.length > 0) {
          console.warn('[API Service] Servindo cache expirado de forma resiliente pós falha de rede.');
          return parsed;
        }
      } catch {}
    }
    throw error;
  }
}

/**
 * Busca os detalhes de uma partida específica através do proxy.
 */
export async function getMatchById(matchId: number): Promise<FootballMatch> {
  try {
    const response = await fetch(`/api/matches/${matchId}`);
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.details || errData.error || `Erro na busca da partida ${matchId}: Código ${response.status}`);
    }
    const result: MatchDetailsProxyResponse = await response.json();
    return result.data;
  } catch (error) {
    console.error(`[API Service Client] Falha ao obter detalhes da partida ${matchId}:`, error);
    throw error;
  }
}

/**
 * Busca o status de configuração da FOOTBALL_DATA_API_KEY no backend.
 */
export async function getFootballDataStatus(): Promise<FootballDataStatusResponse> {
  try {
    const response = await fetch('/api/football-data/status');
    if (!response.ok) {
      throw new Error(`Erro ao buscar status da chave: Código ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('[API Service Client] Falha ao obter status do Football-Data:', error);
    throw error;
  }
}
