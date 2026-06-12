import React from 'react';
import { Trophy, Calendar, Users, Award, ShieldAlert, LogIn, UserPlus, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  activeTab: 'home' | 'jogos' | 'ranking';
  setActiveTab: (tab: 'home' | 'jogos' | 'ranking') => void;
  simulatedUserPoints: number;
}

export default function Header({
  activeTab,
  setActiveTab,
  simulatedUserPoints
}: HeaderProps) {
  const { user, logout, navigateTo, currentPath } = useAuth();

  const handleTabClick = (tab: 'home' | 'jogos' | 'ranking') => {
    setActiveTab(tab);
    if (currentPath !== '/') {
      navigateTo('/');
    }
  };

  const isMainPage = currentPath === '/';

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-stone-950/90 border-b border-emerald-800/40 text-stone-100 shadow-xl transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo */}
          <div 
            onClick={() => handleTabClick('home')} 
            className="flex items-center gap-3 cursor-pointer group"
            id="header-logo-container"
          >
            <div className="p-2 sm:p-2.5 bg-gradient-to-br from-emerald-500 to-amber-500 rounded-xl shadow-lg ring-2 ring-emerald-400/20 group-hover:scale-105 transition-transform">
              <Trophy className="w-5 h-5 sm:w-6 h-6 text-stone-900 font-extrabold" />
            </div>
            <div>
              <h1 className="text-lg sm:text-2xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-amber-300 to-emerald-400 bg-[length:200%_auto] animate-pulse">
                BOLÃO DA COPA
              </h1>
              <p className="text-[9px] sm:text-[11px] text-stone-400 tracking-widest font-mono uppercase bg-emerald-950/40 px-1 py-0.5 rounded border border-emerald-900/30">
                MUNDIAL 2026
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              id="nav-btn-home"
              onClick={() => handleTabClick('home')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold tracking-wide transition-all duration-350 cursor-pointer ${
                isMainPage && activeTab === 'home'
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 shadow-inner'
                  : 'text-stone-300 hover:text-emerald-400 hover:bg-stone-900/50'
              }`}
            >
              Principal
            </button>
            <button
              id="nav-btn-jogos"
              onClick={() => handleTabClick('jogos')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold tracking-wide transition-all duration-350 cursor-pointer ${
                isMainPage && activeTab === 'jogos'
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 shadow-inner'
                  : 'text-stone-300 hover:text-emerald-400 hover:bg-stone-900/50'
              }`}
            >
              Tabela de Jogos
            </button>
            <button
              id="nav-btn-ranking"
              onClick={() => handleTabClick('ranking')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold tracking-wide transition-all duration-350 cursor-pointer ${
                isMainPage && activeTab === 'ranking'
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 shadow-inner'
                  : 'text-stone-300 hover:text-emerald-450 hover:bg-stone-900/50'
              }`}
            >
              Classificação & Ranking
            </button>
          </nav>

          {/* Actions Section */}
          <div className="flex items-center gap-3">
            {user ? (
              <div id="header-user-panel" className="flex items-center gap-2 bg-stone-900/90 py-1.5 px-3 rounded-xl border border-emerald-500/20 shadow-md">
                
                {/* User Info */}
                <div className="hidden sm:block text-right">
                  <p className="text-xs font-black text-stone-200 select-none">{user.name}</p>
                  <p className="text-[10px] font-bold text-amber-400 font-mono">@{user.username} • {simulatedUserPoints} pts</p>
                </div>

                {/* Avatar com inicial do nome */}
                <div
                  id="header-user-avatar"
                  className="w-8 h-8 rounded-full border border-emerald-500/40 bg-emerald-950/80 text-emerald-300 flex items-center justify-center font-black text-sm tracking-wide select-none uppercase shadow-inner"
                  title={user.name}
                >
                  {user.name ? user.name.charAt(0) : 'U'}
                </div>

                {/* Sair (Logout) button */}
                <button
                  id="btn-logout"
                  onClick={() => logout()}
                  className="text-xs text-stone-400 hover:text-rose-450 hover:bg-stone-850/50 p-2 rounded-lg transition-colors cursor-pointer flex items-center justify-center"
                  title="Sair da Conta"
                >
                  <LogOut className="w-4 h-4 text-stone-400 hover:text-rose-400" />
                  <span className="hidden lg:inline ml-1 text-[11px] font-mono">Sair</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {/* Entrar button */}
                <button
                  id="btn-nav-login"
                  onClick={() => navigateTo('/login')}
                  className="px-3.5 py-1.5 sm:py-2 border border-stone-800 hover:border-emerald-500/30 text-stone-300 hover:text-emerald-400 font-bold text-xs sm:text-sm rounded-xl transition-all cursor-pointer bg-stone-950/40"
                >
                  Entrar
                </button>

                {/* Cadastrar button */}
                <button
                  id="btn-nav-register"
                  onClick={() => navigateTo('/register')}
                  className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-stone-950 font-black text-xs sm:text-sm px-3.5 py-2 rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5 text-stone-900" />
                  <span className="hidden sm:inline">Cadastrar</span>
                  <span className="inline sm:hidden">Criar</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile navigation bottom bar */}
      <div className="md:hidden flex justify-around bg-stone-950/95 border-t border-emerald-900/20 py-2.5 px-2">
        <button
          id="mobile-nav-home"
          onClick={() => handleTabClick('home')}
          className={`flex flex-col items-center gap-1 text-[10px] uppercase font-bold tracking-wide transition-colors cursor-pointer ${
            isMainPage && activeTab === 'home' ? 'text-emerald-400' : 'text-stone-400 hover:text-stone-200'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Início
        </button>
        <button
          id="mobile-nav-jogos"
          onClick={() => handleTabClick('jogos')}
          className={`flex flex-col items-center gap-1 text-[10px] uppercase font-bold tracking-wide transition-colors cursor-pointer ${
            isMainPage && activeTab === 'jogos' ? 'text-emerald-400' : 'text-stone-400 hover:text-stone-200'
          }`}
        >
          <Trophy className="w-4 h-4" />
          Jogos
        </button>
        <button
          id="mobile-nav-ranking"
          onClick={() => handleTabClick('ranking')}
          className={`flex flex-col items-center gap-1 text-[10px] uppercase font-bold tracking-wide transition-colors cursor-pointer ${
            isMainPage && activeTab === 'ranking' ? 'text-emerald-400' : 'text-stone-400 hover:text-stone-200'
          }`}
        >
          <Users className="w-4 h-4" />
          Ranking
        </button>
      </div>
    </header>
  );
}
