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
import { getWorldCupMatches, FootballMatch } from './services/api';
import { calculateScore, runScoringTests, PredictionPayload } from './services/scoring';
import { isMatchValidForBolao } from './services/featuredTeams';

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
    let active = true;
    const fetchAndCountMatches = async () => {
      try {
        const data = await getWorldCupMatches();
        if (active) {
          setMatchesCount(data.length);
          const validRows = data.filter(m => isMatchValidForBolao(m.homeTeam, m.awayTeam));
          setBolaoMatchesCount(validRows.length);
        }
      } catch (err) {
        console.error('[App] Erro ao sincronizar catálogo de jogos na inicialização:', err);
        // Fallback para contagem do cache se falhar
        const saved = localStorage.getItem('football_data_world_cup_matches');
        if (saved && active) {
          try {
            const parsed: FootballMatch[] = JSON.parse(saved);
            setMatchesCount(parsed.length);
            const validRows = parsed.filter(m => isMatchValidForBolao(m.homeTeam, m.awayTeam));
            setBolaoMatchesCount(validRows.length);
          } catch {}
        }
      }
    };
    fetchAndCountMatches();
    return () => {
      active = false;
    };
  }, []);

  // Keep track of official predictions locally mapping { matchId, homeGoals, awayGoals }
  const handleSavePrediction = (matchId: number, homeGoals: number, awayGoals: number) => {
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
      return updated;
    });
  };

  // Compute the current user score dynamically using the FootballMatch schema and official scoring service
  const calculateUserPointsSummary = () => {
    let scoreTotal = 0;

    const savedMatchesStr = localStorage.getItem('football_data_world_cup_matches');
    let currentMatchesList: FootballMatch[] = [];
    if (savedMatchesStr) {
      try {
        currentMatchesList = JSON.parse(savedMatchesStr);
      } catch (e) {}
    }

    Object.entries(predictions).forEach(([mId, pred]) => {
      const matchIdNum = parseInt(mId, 10);
      const matchItem = currentMatchesList.find(m => m.matchId === matchIdNum);
      
      if (
        matchItem && 
        isMatchValidForBolao(matchItem.homeTeam, matchItem.awayTeam) &&
        matchItem.status === 'Encerrado' && 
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

  // Re-calculate user points whenever predictions configuration updates
  useEffect(() => {
    calculateUserPointsSummary();
  }, [predictions]);

  const handleRefreshStats = () => {
    calculateUserPointsSummary();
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

