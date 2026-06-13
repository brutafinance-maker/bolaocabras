import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Jogos from './pages/Jogos';
import Ranking from './pages/Ranking';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import { AuthProvider, useAuth, ProtectedRoute, PublicRoute } from './context/AuthContext';
import { getAllMatches } from './services/matchService';
import { matches as localMatches, FootballMatch } from './data/matches';
import { calculateScore, runScoringTests, PredictionPayload } from './services/scoring';
import { isMatchValidForBolao } from './services/featuredTeams';
import ScrollToTop from './components/ScrollToTop';
import { doc, setDoc, query, where, getDocs, collection } from 'firebase/firestore';
import { db } from './services/firebase';

function AppContent() {
  const { currentPath, user } = useAuth();
  const [activeTab, setActiveTab] = useState<'home' | 'jogos' | 'ranking'>('home');

  // Local storage caching for predictions mapped by matchId { userId, matchId, homeGoals, awayGoals }
  const [predictions, setPredictions] = useState<Record<number, PredictionPayload>>(() => {
    const saved = localStorage.getItem('bolao_predictions_v3');
    try {
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [matchesCount, setMatchesCount] = useState<number>(0);
  const [bolaoMatchesCount, setBolaoMatchesCount] = useState<number>(0);
  const [userPoints, setUserPoints] = useState<number>(0);

  // Execute automatic scoring system unit tests on initialization
  useEffect(() => {
    runScoringTests();
  }, []);

  // Sync matches and update matchesCount dynamically
  useEffect(() => {
    setMatchesCount(localMatches.length);
    const validRows = localMatches.filter(m => isMatchValidForBolao(m.homeTeam, m.awayTeam));
    setBolaoMatchesCount(validRows.length);
  }, []);

  // Sync / Calculate points and update users/{uid} document directly in Firestore
  const syncUserPointsWithFirestore = async (currentPredictions: Record<number, PredictionPayload>) => {
    if (!user?.uid) return;

    let scoreTotal = 0;
    Object.entries(currentPredictions).forEach(([mId, pred]) => {
      const matchIdNum = parseInt(mId, 10);
      const matchItem = localMatches.find(m => m.matchId === matchIdNum);
      
      if (
        matchItem && 
        isMatchValidForBolao(matchItem.homeTeam, matchItem.awayTeam) &&
        (matchItem.status === 'FINISHED' || matchItem.status === 'Encerrado') && 
        matchItem.homeScore !== null && 
        matchItem.awayScore !== null
      ) {
        const resultSchema = {
          homeGoals: matchItem.homeScore,
          awayGoals: matchItem.awayScore
        };

        const scoreDetail = calculateScore(pred as PredictionPayload, resultSchema);
        scoreTotal += scoreDetail.points;
      }
    });

    setUserPoints(scoreTotal);

    try {
      const userDocRef = doc(db, 'users', user.uid);
      const createdAtConverted = user.createdAt && typeof user.createdAt === 'object' && 'toDate' in user.createdAt 
        ? (user.createdAt as any).toDate() 
        : (user.createdAt ? new Date(user.createdAt) : new Date());

      const updatedUserData = {
        uid: user.uid,
        name: user.name || 'Participante',
        username: user.username || 'usuario',
        email: user.email || '',
        createdAt: createdAtConverted,
        points: scoreTotal,
        totalPredictions: Object.keys(currentPredictions).length
      };

      await setDoc(userDocRef, updatedUserData);
      console.log(`[Firestore Sync] Atualizada pontuação de @${user.username}: ${scoreTotal} pts (${updatedUserData.totalPredictions} palpites)`);
    } catch (err) {
      console.error('[Firestore Sync] Erro ao sincronizar pontuação da conta:', err);
    }
  };

  // Keep track of official predictions locally mapping { matchId, homeGoals, awayGoals }
  const handleSavePrediction = (matchId: number, homeGoals: number, awayGoals: number) => {
    // Verificar se o palpite está bloqueado por conta do horário ou status do jogo
    const matchItem = localMatches.find(m => m.matchId === matchId);
    if (matchItem) {
      const matchTime = new Date(matchItem.date).getTime();
      const s = matchItem.status ? matchItem.status.toUpperCase() : '';
      const isLocked = Date.now() >= matchTime || s === 'FINISHED' || s === 'ENCERRADO' || s === 'AO VIVO' || s === 'LIVE' || s === 'IN_PLAY';
      if (isLocked) {
        console.warn(`[handleSavePrediction] Partida ${matchId} já iniciou ou encerrou. Palpite ignorado.`);
        return;
      }
    }

    setPredictions(prev => {
      const updated = {
        ...prev,
        [matchId]: {
          userId: user?.uid || 'user_matheus', // Atribuição dinâmica do userId ativo no login
          matchId,
          homeGoals,
          awayGoals
        }
      };
      localStorage.setItem('bolao_predictions_v3', JSON.stringify(updated));

      // Se estiver autenticado no Firebase, salva na nuvem e sincroniza a pontuação
      if (user?.uid) {
        const predDocRef = doc(db, 'predictions', `${user.uid}_${matchId}`);
        setDoc(predDocRef, {
          userId: user.uid,
          matchId: matchId,
          homeGoals: homeGoals,
          awayGoals: awayGoals,
          createdAt: new Date()
        }).then(() => {
          syncUserPointsWithFirestore(updated);
        }).catch(err => {
          console.error('[Firestore] Erro ao salvar palpite no banco:', err);
        });
      }

      return updated;
    });
  };

  // Compute the current user score dynamically using the FootballMatch schema and official scoring service
  const calculateUserPointsSummary = () => {
    let scoreTotal = 0;

    Object.entries(predictions).forEach(([mId, pred]) => {
      const matchIdNum = parseInt(mId, 10);
      const matchItem = localMatches.find(m => m.matchId === matchIdNum);
      
      if (
        matchItem && 
        isMatchValidForBolao(matchItem.homeTeam, matchItem.awayTeam) &&
        (matchItem.status === 'FINISHED' || matchItem.status === 'Encerrado') && 
        matchItem.homeScore !== null && 
        matchItem.awayScore !== null
      ) {
        const resultSchema = {
          homeGoals: matchItem.homeScore,
          awayGoals: matchItem.awayScore
        };

        const scoreDetail = calculateScore(pred as PredictionPayload, resultSchema);
        scoreTotal += scoreDetail.points;
      }
    });

    setUserPoints(scoreTotal);
  };

  // Sync predictions with Firestore when user logs in or out
  useEffect(() => {
    let active = true;
    
    const syncWithDb = async () => {
      if (!user?.uid) {
        // Se deslogado, carrega do localStorage
        const saved = localStorage.getItem('bolao_predictions_v3');
        try {
          if (saved) {
            setPredictions(JSON.parse(saved));
          } else {
            setPredictions({});
          }
        } catch {
          setPredictions({});
        }
        return;
      }

      console.log(`[App] Iniciando sincronização com Firestore para: @${user.username}`);
      try {
        const q = query(collection(db, 'predictions'), where('userId', '==', user.uid));
        const snap = await getDocs(q);
        const dbPredictions: Record<number, PredictionPayload> = {};
        
        snap.forEach(docSnap => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            dbPredictions[data.matchId] = {
              userId: data.userId,
              matchId: data.matchId,
              homeGoals: data.homeGoals,
              awayGoals: data.awayGoals
            };
          }
        });

        // Carregar palpites armazenados no local storage
        const localSavedStr = localStorage.getItem('bolao_predictions_v3');
        let localSaved: Record<number, PredictionPayload> = {};
        if (localSavedStr) {
          try {
            localSaved = JSON.parse(localSavedStr);
          } catch {}
        }

        const mergedPredictions = { ...localSaved, ...dbPredictions };

        if (!active) return;

        // Salva palpites locais que estão faltando no Firestore
        for (const [mId, pred] of Object.entries(localSaved)) {
          const matchId = parseInt(mId, 10);
          if (!dbPredictions[matchId] && user.uid) {
            try {
              const predDocRef = doc(db, 'predictions', `${user.uid}_${matchId}`);
              await setDoc(predDocRef, {
                userId: user.uid,
                matchId: matchId,
                homeGoals: pred.homeGoals,
                awayGoals: pred.awayGoals,
                createdAt: new Date()
              });
              mergedPredictions[matchId] = pred;
            } catch (err) {
              console.error(`[App] Erro ao sincronizar palpite local para partida ${matchId}:`, err);
            }
          }
        }

        if (!active) return;
        setPredictions(mergedPredictions);
        localStorage.setItem('bolao_predictions_v3', JSON.stringify(mergedPredictions));

        // Recalcular e atualizar pontos do usuário no Firestore
        await syncUserPointsWithFirestore(mergedPredictions);

      } catch (err) {
        console.error('[App] Falha na sincronização com o Firestore:', err);
        const saved = localStorage.getItem('bolao_predictions_v3');
        try {
          if (saved && active) {
            setPredictions(JSON.parse(saved));
          }
        } catch {}
      }
    };

    syncWithDb();

    return () => {
      active = false;
    };
  }, [user?.uid]);

  // Re-calculate user points whenever predictions configuration updates
  useEffect(() => {
    calculateUserPointsSummary();
  }, [predictions]);

  const handleRefreshStats = () => {
    calculateUserPointsSummary();
    if (user?.uid) {
      syncUserPointsWithFirestore(predictions);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-stone-950 font-sans text-stone-100 selection:bg-emerald-500/30 selection:text-emerald-300 animate-fade-in">
      
      {/* Background radial layer */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,_var(--tw-gradient-stops))] from-emerald-950/20 via-transparent to-transparent opacity-60" />
      </div>

      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        simulatedUserPoints={userPoints}
      />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 relative z-10 w-full animate-fade-in">
        
        {/* Chaveamento de Páginas Públicas / Protegidas */}
        {currentPath === '/login' && (
          <PublicRoute>
            <Login />
          </PublicRoute>
        )}

        {currentPath === '/register' && (
          <PublicRoute>
            <Register />
          </PublicRoute>
        )}

        {currentPath === '/forgot-password' && (
          <PublicRoute>
            <ForgotPassword />
          </PublicRoute>
        )}

        {currentPath === '/' && (
          <>
            {activeTab === 'home' && (
              <Home
                onNavigateToMatches={() => setActiveTab('jogos')}
                matchesCount={matchesCount}
                bolaoMatchesCount={bolaoMatchesCount}
                predictionsCount={Object.keys(predictions).length}
              />
            )}
            
            {activeTab === 'jogos' && (
              <ProtectedRoute>
                <Jogos
                  predictions={predictions}
                  onSavePrediction={handleSavePrediction}
                  isSimulatedLoggedIn={!!user}
                  onRefreshStats={handleRefreshStats}
                />
              </ProtectedRoute>
            )}

            {activeTab === 'ranking' && (
              <ProtectedRoute>
                <Ranking
                  userPoints={userPoints}
                  guessesCount={Object.keys(predictions).length}
                />
              </ProtectedRoute>
            )}
          </>
        )}

      </main>

      <Footer />
      <ScrollToTop activeTab={activeTab} currentPath={currentPath} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

