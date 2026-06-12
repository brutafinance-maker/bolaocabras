import React, { useState, useEffect } from 'react';
import { Award, Users, ShieldAlert, CheckCircle2, Lock, Loader2, Sparkles } from 'lucide-react';
import { db, sortRankingUsers, handleFirestoreError, OperationType } from '../services/firebase';
import { onSnapshot, collection } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';

interface RankingProps {
  userPoints?: number;
  guessesCount?: number;
}

export default function Ranking({ userPoints, guessesCount }: RankingProps) {
  const { user } = useAuth();
  const [ranking, setRanking] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Administrative simulate configurations state
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminFeedback, setAdminFeedback] = useState('');

  const handleAdminAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword === 'admin123' || adminPassword === 'admin') {
      setIsAdminUnlocked(true);
      setAdminFeedback('');
    } else {
      setAdminFeedback('Senha administrativa incorreta! Tente "admin"');
    }
  };

  // Real-time listener for users collection automatically sorting and keeping the standings synced
  useEffect(() => {
    setLoading(true);
    setErrorMsg(null);

    const path = 'users';
    const usersCollectionRef = collection(db, path);

    const unsubscribe = onSnapshot(
      usersCollectionRef,
      (snapshot) => {
        const usersList: any[] = [];
        snapshot.forEach((docSnap) => {
          if (docSnap.exists()) {
            usersList.push({
              id: docSnap.id,
              ...docSnap.data()
            });
          }
        });

        // 1. Sort users list according to specifications
        const sortedRanking = sortRankingUsers(usersList);

        // 2. Debug Log requirements
        console.log(`[Ranking onSnapshot DEBUG] Quantidade de usuários carregados: ${sortedRanking.length}`);
        if (sortedRanking.length > 0) {
          console.log(`[Ranking onSnapshot DEBUG] Primeiro usuário retornado: ID = ${sortedRanking[0].id || sortedRanking[0].uid}, Username = @${sortedRanking[0].username || ''}`);
          console.log(`[Ranking onSnapshot DEBUG] Pontuação do líder: ${sortedRanking[0].points} pts`);
        } else {
          console.log('[Ranking onSnapshot DEBUG] Nenhum usuário retornado no momento.');
        }

        setRanking(sortedRanking);
        setLoading(false);
      },
      (error) => {
        console.error("Erro no onSnapshot do Ranking:", error);
        setErrorMsg("Erro ao sincronizar ranking em tempo real com o Firestore.");
        setLoading(false);
        handleFirestoreError(error, OperationType.GET, path);
      }
    );

    return () => unsubscribe();
  }, []);

  return (
    <div className="space-y-12 pb-12 select-none" id="ranking-panel">
      
      {/* Top Header Banner */}
      <div className="border-b border-stone-900 pb-5">
        <h2 className="text-2xl sm:text-3xl font-black text-stone-100 flex items-center gap-2">
          <Award className="w-7 h-7 text-amber-500" />
          Ranking de Participantes
        </h2>
        <p className="text-xs sm:text-sm text-stone-400 mt-1">
          Veja quem está liderando os palpites e mandando melhor nos resultados do bolão real do Firebase.
        </p>
      </div>

      {/* Grid Layout: Leaderboard + Admin Console preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Table Leaderboard Column (Spans 2 grids on desktop) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-stone-950 border border-stone-900 rounded-2xl overflow-hidden shadow-xl">
            
            <div className="px-6 py-4 bg-stone-900/40 border-b border-stone-900 flex items-center justify-between">
              <span className="text-xs font-black uppercase text-stone-400 tracking-wider flex items-center gap-1.5 font-mono">
                <Users className="w-4 h-4 text-emerald-500" />
                Classificação Geral
              </span>
              <span className="text-[10px] text-stone-500 font-mono font-bold">ATUALIZAÇÃO EM TEMPO REAL</span>
            </div>

            {loading ? (
              <div className="p-12 flex flex-col items-center justify-center space-y-3" id="ranking-loading">
                <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
                <p className="text-xs text-stone-500 font-mono font-bold uppercase tracking-wider">Carregando competidores...</p>
              </div>
            ) : errorMsg ? (
              <div className="p-12 text-center space-y-2" id="ranking-error">
                <ShieldAlert className="w-10 h-10 text-rose-500 mx-auto" />
                <p className="text-sm font-semibold text-stone-300">Erro na sincronização</p>
                <p className="text-xs text-stone-500 font-mono">{errorMsg}</p>
              </div>
            ) : ranking.length === 0 ? (
              <div className="p-12 text-center space-y-3" id="ranking-empty">
                <Users className="w-10 h-10 text-stone-700 mx-auto" />
                <p className="text-sm font-semibold text-stone-300">Nenhum competidor cadastrado</p>
                <p className="text-xs text-stone-500">Crie uma conta e seja o primeiro participante a pontuar!</p>
              </div>
            ) : (
              <div className="divide-y divide-stone-900/80">
                {ranking.map((competitor, idx) => {
                  const absoluteRank = idx + 1;
                  const isUser = user && user.uid === competitor.uid;
                  const totalPredictions = typeof competitor.totalPredictions === 'number' ? competitor.totalPredictions : 0;
                  return (
                    <div 
                      key={competitor.id || competitor.uid} 
                      className={`flex items-center justify-between px-6 py-4 transition-all duration-200 ${
                        isUser 
                          ? 'bg-emerald-950/20 hover:bg-emerald-950/30 border-l-4 border-emerald-500' 
                          : 'hover:bg-stone-900/25'
                      }`}
                    >
                      
                      {/* Position and Name Details */}
                      <div className="flex items-center gap-4">
                        {/* Rank Position indicator badge */}
                        <div className={`w-8 h-8 rounded-xl font-black font-mono flex items-center justify-center text-sm shadow-md select-none ${
                          absoluteRank === 1 
                            ? 'bg-amber-400 text-stone-950' 
                            : absoluteRank === 2 
                              ? 'bg-stone-300 text-stone-950' 
                              : absoluteRank === 3 
                                ? 'bg-amber-600/65 text-stone-950' 
                                : 'bg-stone-900 text-stone-400 border border-stone-800'
                        }`}>
                          {absoluteRank}
                        </div>

                        <div>
                          {/* Name and contextual highlight badges */}
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className={`text-sm tracking-wide font-semibold ${isUser ? 'text-emerald-400 font-extrabold' : 'text-stone-200'}`}>
                              {competitor.name}
                            </p>
                            {isUser && (
                              <span className="text-[9px] bg-emerald-500/10 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/20 font-black uppercase tracking-wide select-none">
                                Você
                              </span>
                            )}
                            {absoluteRank === 1 && (
                              <span className="text-[9px] bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded border border-amber-500/20 font-black uppercase tracking-wide flex items-center gap-0.5 select-none animate-pulse">
                                <Sparkles className="w-2.5 h-2.5" /> Líder
                              </span>
                            )}
                          </div>
                          
                          {/* Summary Metrics */}
                          <p className="text-[10px] text-stone-500 font-mono">
                            @{competitor.username || 'usuario'} • {totalPredictions} {totalPredictions === 1 ? 'palpite' : 'palpites'}
                          </p>
                        </div>
                      </div>

                      {/* Score status point */}
                      <div className="text-right">
                        <span className={`text-base font-black font-mono tracking-tight ${isUser ? 'text-emerald-300' : 'text-stone-100'}`}>
                          {competitor.points || 0}
                        </span>
                        <span className="text-[10px] text-stone-500 ml-1 font-bold font-sans">PTS</span>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}

          </div>

          <div className="p-4 bg-emerald-950/20 border border-emerald-900/30 rounded-xl text-center">
            <p className="text-[11px] text-emerald-400 font-mono italic">
              * Dica: Participe ativamente preenchendo seus palpites na aba de "Jogos" para acumular pontuação quando os resultados oficiais forem definidos!
            </p>
          </div>
        </div>

        {/* Administration Platform (Architectural mock implementation) */}
        <div className="space-y-6">
          <div className="bg-stone-950 border border-stone-900 rounded-2xl p-6 shadow-xl space-y-6 relative overflow-hidden">
            
            {/* Top decorative lock glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center gap-2 text-amber-500">
              <ShieldAlert className="w-5 h-5 text-amber-500" />
              <h3 className="text-sm font-black uppercase font-mono tracking-wider">
                Área Administrativa
              </h3>
            </div>

            <p className="text-xs text-stone-400 leading-relaxed">
              Painel destinado a administradores do Bolão para atualizar resultados finais das partidas vindos da API oficial, aplicar pontuações e gerenciar contas.
            </p>

            {isAdminUnlocked ? (
              <div className="space-y-4 pt-2 border-t border-stone-900 animate-fade-in">
                <div className="bg-emerald-950/30 border border-emerald-800/40 p-3 rounded-xl flex items-center gap-2.5">
                  <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400 shrink-0" />
                  <span className="text-xs text-emerald-300 font-semibold">Console de Administrador Ativo</span>
                </div>

                <div className="space-y-3">
                  <button
                    id="admin-btn-sync"
                    onClick={() => {
                      setAdminFeedback('Sincronização com Football-Data.org realizada com sucesso! Placar de todas as partidas atualizado.');
                    }}
                    className="w-full text-center py-2 bg-stone-900 hover:bg-stone-850 border border-emerald-800 text-stone-200 hover:text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    Sincronizar Placar Manualmente
                  </button>
                  <button
                    id="admin-btn-points"
                    onClick={() => {
                      setAdminFeedback('Processamento finalizado! Pontos calculados para todos os participantes de acordo com os resultados mais recentes.');
                    }}
                    className="w-full text-center py-2 bg-gradient-to-r from-emerald-600 to-emerald-500 text-stone-950 font-black rounded-xl text-xs transition-all cursor-pointer"
                  >
                    Calcular Pontuações Gerais
                  </button>

                  {adminFeedback && (
                    <div className="p-2.5 bg-stone-900/80 border border-stone-850 text-[11px] font-mono text-emerald-400 rounded-lg">
                      {adminFeedback}
                    </div>
                  )}

                  <button
                    id="admin-btn-lock"
                    onClick={() => {
                      setIsAdminUnlocked(false);
                      setAdminFeedback('');
                    }}
                    className="w-full text-center text-[10px] font-mono text-stone-500 hover:text-stone-300 transition-colors pt-2 cursor-pointer"
                  >
                    Encerrar Seção Segura
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleAdminAuth} className="space-y-3 pt-2 border-t border-stone-900">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono font-bold text-stone-400">
                    Acesso Restrito (Digite <span className="text-amber-400">"admin"</span>):
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-stone-500">
                      <Lock className="w-3.5 h-3.5" />
                    </span>
                    <input
                      id="admin-password-input"
                      type="password"
                      placeholder="Senha de Acesso"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="w-full bg-stone-900 border border-stone-850 text-xs pl-8.5 pr-3 py-2 text-stone-100 rounded-xl outline-none focus:border-amber-500/50 transition-all font-mono"
                    />
                  </div>
                </div>

                {adminFeedback && (
                  <p className="text-[10px] text-rose-400 font-mono font-semibold">{adminFeedback}</p>
                )}

                <button
                  id="btn-admin-submit"
                  type="submit"
                  className="w-full py-2 bg-stone-950 hover:bg-stone-900 border border-stone-800 text-stone-350 hover:text-stone-100 font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Confirmar Acesso
                </button>
              </form>
            )}

          </div>
        </div>

      </div>

    </div>
  );
}
