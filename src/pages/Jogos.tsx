import React, { useState, useEffect } from 'react';
import { Trophy, RefreshCw, AlertTriangle, Calendar, Clock, Database, ShieldAlert, Plus, Minus, Star, Award, Sparkles, Check } from 'lucide-react';
import { getWorldCupMatches, getFootballDataStatus, FootballMatch } from '../services/api';
import { calculateScore, PredictionPayload } from '../services/scoring';
import { isMatchValidForBolao } from '../services/featuredTeams';

interface JogosProps {
  predictions: Record<number, PredictionPayload>;
  onSavePrediction: (matchId: number, homeGoals: number, awayGoals: number) => void;
  isSimulatedLoggedIn: boolean;
  onRefreshStats: () => void;
}

export default function Jogos({
  predictions,
  onSavePrediction,
  isSimulatedLoggedIn,
  onRefreshStats
}: JogosProps) {
  const [matches, setMatches] = useState<FootballMatch[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [apiKeyConfigured, setApiKeyConfigured] = useState<boolean>(true);
  const [activeFilter, setActiveFilter] = useState<string>('Todos');

  // Controle local temporário de palpite durante a edição para maior agilidade no clique
  const [localDrafts, setLocalDrafts] = useState<Record<number, { home: number; away: number }>>({});

  const fetchMatchesData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Verificar status da API Key primeiro
      const status = await getFootballDataStatus();
      setApiKeyConfigured(status.configured);

      // Buscar partidas da Copa do Mundo
      const data = await getWorldCupMatches();
      setMatches(data);
    } catch (err: any) {
      console.error('[Jogos Page] Falha ao carregar tabela de jogos:', err);
      setError(err.message || 'Erro de conexão ao buscar partidas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatchesData();
  }, []);

  const translateStageWord = (stageStr: string): string => {
    if (!stageStr) return 'Desconhecida';
    const s = stageStr.toUpperCase();
    if (s.includes('GROUP_STAGE')) return 'Fase de Grupos';
    if (s.includes('LAST_16')) return 'Oitavas de Final';
    if (s.includes('QUARTER_FINALS')) return 'Quartas de Final';
    if (s.includes('SEMI_FINALS')) return 'Semifinal';
    if (s.includes('FINAL')) return 'Grande Final';
    return stageStr;
  };

  // Obter os jogos válidos para o bolão (onde homeTeam ou awayTeam pertença aos FEATURED_TEAMS)
  const bolaoMatches = matches.filter(match => isMatchValidForBolao(match.homeTeam, match.awayTeam));

  // Filtrar partidas com base no estágio selecionado
  const filteredMatches = bolaoMatches.filter(match => {
    if (activeFilter === 'Todos') return true;
    const stageTrans = translateStageWord(match.stage);
    return stageTrans === activeFilter;
  });

  // Obter todas as fases únicas das partidas do bolão para gerar dinamicamente os filtros
  const uniqueStages = ['Todos', ...Array.from(new Set(bolaoMatches.map(m => translateStageWord(m.stage))))];

  const formatMatchDate = (isoString: string) => {
    try {
      const dateObj = new Date(isoString);
      return dateObj.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return isoString;
    }
  };

  const formatMatchTime = (isoString: string) => {
    try {
      const dateObj = new Date(isoString);
      return dateObj.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '--:--';
    }
  };

  const handleUpdateGoals = (matchId: number, isHome: boolean, increment: boolean) => {
    const currentPred = predictions[matchId];
    
    // Pegar do draft ou do palpite armazenado, ou começar em 0
    let currentHome = currentPred ? currentPred.homeGoals : 0;
    let currentAway = currentPred ? currentPred.awayGoals : 0;

    if (localDrafts[matchId] !== undefined) {
      currentHome = localDrafts[matchId].home;
      currentAway = localDrafts[matchId].away;
    }

    let newHome = currentHome;
    let newAway = currentAway;

    if (isHome) {
      newHome = increment ? currentHome + 1 : Math.max(0, currentHome - 1);
    } else {
      newAway = increment ? currentAway + 1 : Math.max(0, currentAway - 1);
    }

    // Salvar rascunho local
    setLocalDrafts(prev => ({
      ...prev,
      [matchId]: { home: newHome, away: newAway }
    }));

    // Disparar salvamento oficial
    onSavePrediction(matchId, newHome, newAway);

    setTimeout(() => {
      onRefreshStats();
    }, 20);
  };

  return (
    <div className="space-y-8 pb-12 animate-fade-in" id="panel-jogos">
      
      {/* Banner / Cabeçalho Principal do Torneio */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-900 pb-6">
        <div>
          <h2 className="text-3xl sm:text-4xl font-black text-stone-100 flex items-center gap-3">
            <Trophy className="w-8 h-8 text-amber-500 animate-pulse" />
            Palpites & Rodadas
          </h2>
          <p className="text-xs sm:text-sm text-stone-400 mt-1">
            Defina placares exatos das partidas e concorra a até 9 pontos de acordo com as regras oficiais de cálculo.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchMatchesData}
            className="flex items-center gap-2 bg-stone-900 hover:bg-stone-850 p-2 text-stone-300 hover:text-stone-100 rounded-xl border border-stone-800 text-xs font-semibold tracking-wide transition-all cursor-pointer"
            title="Atualizar dados da API"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-emerald-400' : ''}`} />
            Sincronizar
          </button>
          
          <span className="flex items-center gap-1.5 bg-emerald-950/40 text-emerald-400 text-xs px-3 py-2 rounded-xl border border-emerald-900/30 font-bold font-mono">
            <Database className="w-4 h-4" />
            Calculadora Ativa
          </span>
        </div>
      </div>

      {/* Tabela Resumo das Regras de Pontuação Oficial */}
      <div className="bg-stone-900/20 border border-stone-900 rounded-2xl p-5 space-y-4">
        <h4 className="text-xs font-black uppercase text-amber-400 tracking-wider font-mono flex items-center gap-1.5">
          <Star className="w-4 h-4 text-amber-500" />
          Tabela Regulamento de Pontuação Oficial do Bolão 2026:
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          <div className="p-3 bg-stone-950/80 border border-stone-900 rounded-xl space-y-1">
            <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 font-mono font-black rounded text-[10px]">9 PTS</span>
            <p className="font-bold text-stone-200">Placar Exato</p>
            <p className="text-[10px] text-stone-500 font-mono leading-tight">Acerta em cheio gols mandante e visitante.</p>
          </div>
          <div className="p-3 bg-stone-950/80 border border-stone-900 rounded-xl space-y-1">
            <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 font-mono font-black rounded text-[10px]">6 PTS</span>
            <p className="font-bold text-stone-200">Vencedor + Gols</p>
            <p className="text-[10px] text-stone-500 font-mono leading-tight">Acerta vencedor e gols do vencedor ou do perdedor.</p>
          </div>
          <div className="p-3 bg-stone-950/80 border border-stone-900 rounded-xl space-y-1">
            <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 font-mono font-black rounded text-[10px]">6 PTS</span>
            <p className="font-bold text-stone-200">Acertou Empate</p>
            <p className="text-[10px] text-stone-500 font-mono leading-tight">Acerta que haverá empate, mas erra o número de gols.</p>
          </div>
          <div className="p-3 bg-stone-950/80 border border-stone-900 rounded-xl space-y-1">
            <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 font-mono font-black rounded text-[10px]">4 PTS</span>
            <p className="font-bold text-stone-200">Vencedor + Saldo</p>
            <p className="text-[10px] text-stone-500 font-mono leading-tight">Acerta vencedor e saldo de gols exato do confronto.</p>
          </div>
          <div className="p-3 bg-stone-950/80 border border-stone-900 rounded-xl space-y-1">
            <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 font-mono font-black rounded text-[10px]">3 PTS</span>
            <p className="font-bold text-stone-200">Somente Vencedor</p>
            <p className="text-[10px] text-stone-500 font-mono leading-tight">Acerta apena qual time ganha o jogo.</p>
          </div>
          <div className="p-3 bg-stone-950/80 border border-stone-900 rounded-xl space-y-1">
            <span className="px-2 py-0.5 bg-stone-900 text-stone-400 font-mono font-black rounded text-[10px]">1 PT</span>
            <p className="font-bold text-stone-200">Gols de um Time</p>
            <p className="text-[10px] text-stone-500 font-mono leading-tight">Erra o resultado global, mas acerta gols de um time.</p>
          </div>
        </div>
      </div>

      {/* Alerta de chave ausente */}
      {!apiKeyConfigured && (
        <div id="api-warning-banner" className="bg-amber-950/20 border border-amber-900/40 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="p-3 bg-amber-950/80 border border-amber-800 rounded-xl text-amber-400 shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-1.5 flex-grow">
            <h4 className="text-sm font-bold text-stone-100 font-sans uppercase tracking-wide">
              Chave de API do Football-Data.org não configurada
            </h4>
            <p className="text-xs text-stone-400 leading-relaxed font-mono">
              Para integrar com os jogos reais da copa do mundo, adicione o parâmetro <span className="text-amber-400 font-bold">FOOTBALL_DATA_API_KEY</span> nas configurações (Secrets) do seu projeto no AI Studio. O sistema está rodando em modo sandbox ou de demonstração.
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-4">
          <RefreshCw className="w-10 h-10 text-emerald-400 animate-spin" />
          <p className="text-xs text-stone-400 font-mono tracking-widest uppercase">
            Sincronizando partidas da Copa do Mundo...
          </p>
        </div>
      ) : error ? (
        <div className="bg-rose-950/15 border border-rose-900/30 rounded-2xl p-6 text-center max-w-xl mx-auto space-y-4">
          <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto" />
          <div className="space-y-1">
            <h3 className="font-extrabold text-stone-200">Falha ao obter dados oficiais</h3>
            <p className="text-xs text-stone-400 font-mono leading-relaxed">{error}</p>
          </div>
          <button
            onClick={fetchMatchesData}
            className="px-5 py-2 bg-stone-900 hover:bg-stone-800 border border-stone-850 rounded-xl text-xs font-black uppercase text-stone-200 transition-all cursor-pointer"
          >
            Tentar novamente
          </button>
        </div>
      ) : matches.length === 0 ? (
        <div className="bg-stone-900/40 border border-stone-850 rounded-2xl p-10 text-center space-y-2">
          <p className="text-sm text-stone-400 italic">Nenhum evento retornado ainda para a Copa do Mundo.</p>
          <p className="text-xs text-stone-500 font-mono">Isso pode ocorrer se a chave ativa não permitir acesso a esta liga.</p>
        </div>
      ) : (
        <>
          {/* Contador de partidas importadas e do bolão */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-stone-900/40 border border-stone-900 rounded-2xl p-5 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-[10px] font-black uppercase text-stone-500 tracking-wider font-mono">Total Global do Torneio</span>
                <p id="total-worldcup-matches" className="text-xl font-black text-stone-100 font-sans">
                  🏆 {matches.length} jogos da Copa
                </p>
              </div>
              <span className="bg-stone-900 text-[10px] font-mono px-2.5 py-1 rounded-lg border border-stone-800 text-stone-400 uppercase font-bold tracking-wider">
                FIFA Oficial
              </span>
            </div>

            <div className="bg-emerald-950/20 border border-emerald-900/40 rounded-2xl p-5 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-[10px] font-black uppercase text-emerald-500 tracking-wider font-mono">Partidas Válidas do Sweepstakes</span>
                <p id="total-bolao-matches" className="text-xl font-black text-emerald-400 font-sans">
                  ⚽ {bolaoMatches.length} jogos válidos para o bolão
                </p>
              </div>
              <span className="bg-emerald-950 text-[10px] font-mono px-2.5 py-1 rounded-lg border border-emerald-900/50 text-emerald-400 uppercase font-bold tracking-wider animate-pulse">
                Exibição Ativa
              </span>
            </div>
          </div>

          {/* Filtros de Fase da Competição obtidos dinamicamente */}
          <div className="space-y-3 bg-stone-950 p-5 rounded-2xl border border-stone-900">
            <span className="text-[10px] font-black uppercase tracking-widest text-stone-500 font-mono block">
              Filtrar por Fase da Competição:
            </span>
            <div className="flex flex-wrap gap-2">
              {uniqueStages.map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`text-xs px-4 py-2 rounded-xl font-black transition-all cursor-pointer border ${
                    activeFilter === filter
                      ? 'bg-emerald-500 text-stone-950 border-emerald-450 shadow-md scale-102 font-extrabold'
                      : 'bg-stone-900 text-stone-400 border-stone-850 hover:text-stone-200 hover:bg-stone-850'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {/* Grid de Cartões de Partidas */}
          <div id="matches-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMatches.map((match) => {
              const translatedStageStr = translateStageWord(match.stage);
              const translatedStatusStr = match.status;

              // Identificar se há placar no full-time
              const hasScore = match.homeScore !== null && match.awayScore !== null;
              const scoreResultText = hasScore 
                ? `${match.homeScore} x ${match.awayScore}` 
                : 'Resultado ainda não disponível';

              // Carregar palpite
              const currentPred = predictions[match.matchId];
              
              // Pegar valores atuais (draft local caso tenha acabado de modificar para melhor feedback visual)
              const draft = localDrafts[match.matchId];
              const pHome = draft !== undefined ? draft.home : (currentPred ? currentPred.homeGoals : 0);
              const pAway = draft !== undefined ? draft.away : (currentPred ? currentPred.awayGoals : 0);
              const hasRecordedPrediction = currentPred !== undefined;

              // Realizar o cálculo se o jogo estiver Encerrado
              const resultSchema = {
                homeGoals: match.homeScore,
                awayGoals: match.awayScore
              };
              const scoreResult = calculateScore(currentPred, resultSchema);

              return (
                <div
                  key={match.matchId}
                  id={`match-card-${match.matchId}`}
                  className="bg-stone-950 border border-stone-900 hover:border-emerald-800/20 rounded-2xl p-5 shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between space-y-4 relative overflow-hidden"
                >
                  {/* Selagem se o usuário já palpitou */}
                  {hasRecordedPrediction && (
                    <div className="absolute top-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-bl-full shadow-lg" title="Palpite Registrado" />
                  )}

                  {/* Header do Cartão: Rodada e ícones de Status */}
                  <div className="flex items-center justify-between text-[11px] font-mono border-b border-stone-900/50 pb-2.5">
                    <span className="text-stone-400 font-bold uppercase">
                      {translatedStageStr} {match.group ? `(${match.group.replace('GROUP_', 'G ')})` : ''}
                    </span>
                    <span className={`font-black uppercase px-2 py-0.5 rounded text-[9px] ${
                      translatedStatusStr === 'Encerrado'
                        ? 'bg-stone-900 text-stone-400 border border-stone-850'
                        : translatedStatusStr === 'Ao Vivo'
                        ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-900 animate-pulse'
                        : 'bg-emerald-950/20 text-emerald-450 border border-emerald-900/20'
                    }`}>
                      ● {translatedStatusStr}
                    </span>
                  </div>

                  {/* Visual dos Escudos e Times */}
                  <div className="grid grid-cols-7 items-center gap-1.5 py-2">
                    {/* Casa */}
                    <div className="col-span-3 flex flex-col items-center text-center">
                      <div className="w-14 h-14 rounded-full bg-stone-900/80 border border-stone-800 flex items-center justify-center p-2.5 shadow-md">
                        <img
                          src={match.homeCrest || "https://flagcdn.com/w160/un.png"}
                          alt={match.homeTeam}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "https://flagcdn.com/w160/un.png";
                          }}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-stone-100 mt-2 min-h-8 flex items-center justify-center leading-snug tracking-tight text-center">
                        {match.homeTeam?.toUpperCase()}
                      </span>
                    </div>

                    {/* VS */}
                    <div className="col-span-1 flex flex-col items-center justify-center text-center">
                      <span className="text-[10px] font-black text-stone-600 font-mono bg-stone-900 border border-stone-850 w-6 h-6 rounded-full flex items-center justify-center leading-none">
                        VS
                      </span>
                    </div>

                    {/* Visitante */}
                    <div className="col-span-3 flex flex-col items-center text-center">
                      <div className="w-14 h-14 rounded-full bg-stone-900/80 border border-stone-800 flex items-center justify-center p-2.5 shadow-md">
                        <img
                          src={match.awayCrest || "https://flagcdn.com/w160/un.png"}
                          alt={match.awayTeam}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "https://flagcdn.com/w160/un.png";
                          }}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-stone-100 mt-2 min-h-8 flex items-center justify-center leading-snug tracking-tight text-center">
                        {match.awayTeam?.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Metadados: Data e Hora da Partida */}
                  <div className="grid grid-cols-2 gap-2 text-center text-[10px] py-1 bg-stone-900/40 rounded-xl border border-stone-900/60 font-mono">
                    <div className="flex items-center justify-center gap-1 text-stone-300 font-bold">
                      <Calendar className="w-3 h-3 text-emerald-400" />
                      <span>{formatMatchDate(match.date)}</span>
                    </div>
                    <div className="flex items-center justify-center gap-1 text-stone-300 font-bold border-l border-stone-850">
                      <Clock className="w-3 h-3 text-emerald-400" />
                      <span>{formatMatchTime(match.date)}</span>
                    </div>
                  </div>

                  {/* Placar Oficial se Estiver Disponível */}
                  <div className="py-2.5 bg-stone-900/30 border border-stone-900 rounded-xl flex flex-col items-center text-center">
                    <span className="text-[9px] font-black uppercase text-stone-500 tracking-wider font-mono">
                      Resultado Final Oficial:
                    </span>
                    <span className={`text-sm font-black mt-1 ${hasScore ? 'text-amber-400 font-mono' : 'text-stone-500 italic text-[11px]'}`}>
                      {hasScore ? `Placar: ${match.homeScore} x ${match.awayScore}` : 'Aguardando partida'}
                    </span>
                  </div>

                  {/* Painel do Palpite de Gols */}
                  <div className="pt-3 border-t border-stone-900 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 font-mono">
                        ✍️ Seu Palpite de Gols:
                      </span>
                      {hasRecordedPrediction && (
                        <span className="flex items-center gap-0.5 text-[9px] font-mono text-emerald-400 font-bold">
                          <Check className="w-3 h-3" /> Registrada
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-center gap-4 py-1.5 bg-stone-900/20 border border-stone-900 rounded-2xl">
                      
                      {/* Seleção de Gols Mandante (Casa) */}
                      <div className="flex items-center gap-2">
                        <button
                          disabled={translatedStatusStr === 'Encerrado'}
                          onClick={() => handleUpdateGoals(match.matchId, true, false)}
                          className="w-7 h-7 bg-stone-900 hover:bg-stone-850 border border-stone-800 rounded-xl flex items-center justify-center text-stone-300 select-none hover:border-stone-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xl font-black font-mono text-stone-100 min-w-6 text-center">
                          {pHome}
                        </span>
                        <button
                          disabled={translatedStatusStr === 'Encerrado'}
                          onClick={() => handleUpdateGoals(match.matchId, true, true)}
                          className="w-7 h-7 bg-stone-900 hover:bg-stone-850 border border-stone-800 rounded-xl flex items-center justify-center text-stone-300 select-none hover:border-stone-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Divisor */}
                      <span className="text-stone-600 font-mono font-black italic">X</span>

                      {/* Seleção de Gols Visitante (Fora) */}
                      <div className="flex items-center gap-2">
                        <button
                          disabled={translatedStatusStr === 'Encerrado'}
                          onClick={() => handleUpdateGoals(match.matchId, false, false)}
                          className="w-7 h-7 bg-stone-900 hover:bg-stone-850 border border-stone-800 rounded-xl flex items-center justify-center text-stone-300 select-none hover:border-stone-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xl font-black font-mono text-stone-100 min-w-6 text-center">
                          {pAway}
                        </span>
                        <button
                          disabled={translatedStatusStr === 'Encerrado'}
                          onClick={() => handleUpdateGoals(match.matchId, false, true)}
                          className="w-7 h-7 bg-stone-900 hover:bg-stone-850 border border-stone-800 rounded-xl flex items-center justify-center text-stone-300 select-none hover:border-stone-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                    </div>

                    {/* Exibição da Pontuação e Motivação Oficial se o jogo encerrou */}
                    {translatedStatusStr === 'Encerrado' && (
                      <div className={`p-2.5 rounded-xl border text-center transition-all ${
                        scoreResult.points === 9 
                          ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300 shadow-md animate-bounce'
                          : scoreResult.points === 6
                            ? 'bg-emerald-950/40 border-emerald-650 text-emerald-400'
                            : scoreResult.points > 0
                              ? 'bg-emerald-950/20 border-emerald-900/60 text-emerald-400'
                              : 'bg-stone-900 border-stone-850 text-stone-400 text-xs'
                      }`}>
                        {scoreResult.points > 0 ? (
                          <div className="space-y-1">
                            <span className="text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1">
                              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                              🎉 VOCÊ GANHOU +{scoreResult.points} {scoreResult.points === 1 ? 'PONTO' : 'PONTOS'}!
                            </span>
                            <p className="text-[11px] font-mono italic">
                              Motivo: "{scoreResult.reason}"
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-black uppercase tracking-widest text-stone-500 block">
                              0 PONTOS CONQUISTADOS
                            </span>
                            <p className="text-[11px] font-mono text-stone-500">
                              Motivo: "{scoreResult.reason}"
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {translatedStatusStr === 'Encerrado' && (
                      <p className="text-[9px] text-stone-600 text-center font-mono italic">
                        🚫 Palpites encerrados para esta partida.
                      </p>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        </>
      )}

    </div>
  );
}
