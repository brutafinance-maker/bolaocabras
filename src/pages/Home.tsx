import React, { useState, useEffect } from 'react';
import { Calendar, Shield, Trophy, Users, ChevronRight, Zap, Target, Star } from 'lucide-react';

interface HomeProps {
  onNavigateToMatches: () => void;
  matchesCount: number;
  bolaoMatchesCount: number;
  predictionsCount: number;
}

export default function Home({ onNavigateToMatches, matchesCount, bolaoMatchesCount, predictionsCount }: HomeProps) {
  // Opening Match Kickoff target: June 11, 2026 at 16:00:00 UTC
  const targetDate = new Date('2026-06-11T16:00:00Z');
  
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isOver: false
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const difference = targetDate.getTime() - now.getTime();

      if (difference <= 0) {
        setTimeLeft(prev => ({ ...prev, isOver: true }));
        clearInterval(timer);
      } else {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / 1000 / 60) % 60);
        const seconds = Math.floor((difference / 1000) % 60);

        setTimeLeft({ days, hours, minutes, seconds, isOver: false });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="space-y-16 pb-12">
      
      {/* Hero Banner Section */}
      <section className="relative rounded-3xl overflow-hidden shadow-2xl border border-emerald-900/30">
        
        {/* Dynamic decorative soccer background */}
        <div className="absolute inset-0 bg-stone-950">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-950/40 via-stone-950 to-stone-950" />
          <div className="absolute inset-0 opacity-15" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #10b981 1px, transparent 0)`,
            backgroundSize: '24px 24px'
          }} />
        </div>

        {/* Banner Content Layout */}
        <div className="relative z-10 px-6 py-16 sm:px-12 sm:py-24 max-w-4xl mx-auto text-center flex flex-col items-center">
          
          <div className="inline-flex items-center gap-1.5 bg-emerald-950/80 border border-emerald-800/60 px-3.5 py-1.5 rounded-full text-xs text-emerald-400 font-bold uppercase tracking-widest mb-6 font-mono shadow-md">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>Copa do Mundo FIFA 2026</span>
          </div>

          <h2 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight">
            Seu Palpite Pode Valer a <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-amber-300 to-emerald-400">
              Glória Máxima!
            </span>
          </h2>
          
          <p className="mt-4 text-base sm:text-xl text-stone-300 max-w-xl text-center leading-relaxed">
            Monte os seus resultados, acumule pontos e dispute o primeiro lugar no ranking oficial de apostas com seus amigos!
          </p>

          {/* Dynamic countdown container */}
          <div className="mt-10 p-6 sm:p-8 bg-stone-900/90 border border-emerald-800/40 rounded-2xl shadow-xl w-full max-w-lg relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500 text-stone-950 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full shadow-md font-mono">
              Status da Copa
            </div>

            {timeLeft.isOver ? (
              <div className="text-center py-2 space-y-2">
                <span className="inline-flex h-3 w-3 rounded-full bg-red-400 animate-ping" />
                <h3 className="text-xl sm:text-2xl font-black text-amber-400 tracking-tight uppercase">
                  ✓ A Copa do Mundo Começou!
                </h3>
                <p className="text-xs sm:text-sm text-stone-300">
                  Os jogos estão acontecendo em tempo real. Faça e altere seus palpites antes do apito inicial de cada partida!
                </p>
              </div>
            ) : (
              <div>
                <p className="text-stone-400 uppercase font-mono tracking-widest text-[11px] mb-4">
                  Contagem Regressiva para a Abertura
                </p>
                <div className="grid grid-cols-4 gap-2 sm:gap-4">
                  <div className="bg-stone-950/80 p-3 rounded-xl border border-stone-800 shadow-inner">
                    <div className="text-2xl sm:text-4xl font-black font-mono text-emerald-300">{timeLeft.days}</div>
                    <div className="text-[10px] text-stone-500 font-bold uppercase mt-1">Dias</div>
                  </div>
                  <div className="bg-stone-950/80 p-3 rounded-xl border border-stone-800 shadow-inner">
                    <div className="text-2xl sm:text-4xl font-black font-mono text-emerald-300">{timeLeft.hours}</div>
                    <div className="text-[10px] text-stone-500 font-bold uppercase mt-1">Horas</div>
                  </div>
                  <div className="bg-stone-950/80 p-3 rounded-xl border border-stone-800 shadow-inner">
                    <div className="text-2xl sm:text-4xl font-black font-mono text-emerald-300">{timeLeft.minutes}</div>
                    <div className="text-[10px] text-stone-500 font-bold uppercase mt-1">Minutos</div>
                  </div>
                  <div className="bg-stone-950/80 p-3 rounded-xl border border-stone-800 shadow-inner">
                    <div className="text-2xl sm:text-4xl font-black font-mono text-emerald-300">{timeLeft.seconds}</div>
                    <div className="text-[10px] text-stone-500 font-bold uppercase mt-1">Segundos</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Action button */}
          <div className="mt-10 flex flex-wrap gap-4 items-center justify-center">
            <button
              id="btn-hero-see-matches"
              onClick={onNavigateToMatches}
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-stone-950 font-black tracking-wide text-base shadow-xl hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all duration-150 flex items-center gap-2 cursor-pointer"
            >
              Consultar Partidas & Palpitar
              <ChevronRight className="w-5 h-5 text-stone-950 stroke-[3]" />
            </button>
          </div>

          {/* Fast Stats Preview */}
          <div className="mt-8 flex flex-wrap gap-4 sm:gap-6 justify-center text-xs text-stone-400 font-mono">
            <div>
              Jogos da Copa: <span className="text-emerald-400 font-bold">{matchesCount}</span>
            </div>
            <div className="text-stone-700 hidden sm:block">|</div>
            <div>
              Jogos do Bolão: <span className="text-emerald-300 font-bold">{bolaoMatchesCount}</span>
            </div>
            <div className="text-stone-700 hidden sm:block">|</div>
            <div>
              Meus Palpites: <span className="text-amber-400 font-bold">{predictionsCount}</span>
            </div>
          </div>

        </div>
      </section>

      {/* Scoring tutorial section - architectural display for "sistema de pontuação" */}
      <section className="bg-stone-950 border border-emerald-950/60 p-8 sm:p-12 rounded-3xl space-y-8 select-none relative">
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/5 to-transparent pointer-events-none" />
        
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-[10px] uppercase font-black text-emerald-500 tracking-widest font-mono">Regulamento Oficial</span>
          <h3 className="text-2xl sm:text-3xl font-black text-stone-100 mt-2">
            Como Funciona o Sistema de Pontuação?
          </h3>
          <p className="text-sm sm:text-base text-stone-400 mt-2">
            Cada palpite de placar exato salvo é avaliado de forma automatizada após a conclusão da partida de acordo com os seguintes critérios de acerto:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-stone-900/60 border border-emerald-500/10 p-5 rounded-2xl flex flex-col items-center text-center hover:bg-stone-900 hover:border-emerald-500/20 transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-3 font-black text-sm">
              9
            </div>
            <h4 className="font-bold text-stone-100 text-sm">Placar Exato</h4>
            <p className="text-[11px] text-stone-400 mt-1">
              Acerta a quantidade de gols exata das duas seleções no confronto.
            </p>
          </div>

          <div className="bg-stone-900/60 border border-emerald-500/10 p-5 rounded-2xl flex flex-col items-center text-center hover:bg-stone-900 hover:border-emerald-500/20 transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-3 font-black text-sm">
              6
            </div>
            <h4 className="font-bold text-stone-100 text-sm">Vencedor e Gols</h4>
            <p className="text-[11px] text-stone-400 mt-1">
              Acerta o vencedor do jogo e o número de gols do vencedor (ou perdedor), ou acerta o empate.
            </p>
          </div>

          <div className="bg-stone-900/60 border border-emerald-500/10 p-5 rounded-2xl flex flex-col items-center text-center hover:bg-stone-900 hover:border-emerald-500/20 transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-3 font-black text-sm">
              4
            </div>
            <h4 className="font-bold text-stone-100 text-sm">Vencedor e Saldo</h4>
            <p className="text-[11px] text-stone-400 mt-1">
              Acerta quem venceu o jogo e a diferença exata de gols (saldo) do confronto.
            </p>
          </div>

          <div className="bg-stone-900/60 border border-emerald-500/10 p-5 rounded-2xl flex flex-col items-center text-center hover:bg-stone-900 hover:border-emerald-500/20 transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-3 font-black text-sm">
              3
            </div>
            <h4 className="font-bold text-stone-100 text-sm">Apenas Vencedor</h4>
            <p className="text-[11px] text-stone-400 mt-1">
              Acerta qual time venceu o jogo (Coluna 1 ou Coluna 2) sem bater gols nem saldo.
            </p>
          </div>

          <div className="bg-stone-900/60 border border-emerald-500/10 p-5 rounded-2xl flex flex-col items-center text-center hover:bg-stone-900 hover:border-emerald-500/20 transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-3 font-black text-sm">
              1
            </div>
            <h4 className="font-bold text-stone-100 text-sm">Gols de um Time</h4>
            <p className="text-[11px] text-stone-400 mt-1">
              Erra o desfecho geral da partida, mas acerta gols marcados por uma das duas equipes.
            </p>
          </div>

          <div className="bg-stone-900/60 border border-emerald-500/10 p-5 rounded-2xl flex flex-col items-center text-center hover:bg-stone-900 hover:border-emerald-500/20 transition-all">
            <div className="w-10 h-10 rounded-xl bg-stone-800/50 flex items-center justify-center text-stone-400 mb-3 font-black text-sm">
              0
            </div>
            <h4 className="font-bold text-stone-100 text-sm">Acertos nulos / Sem palpite</h4>
            <p className="text-[11px] text-stone-400 mt-1">
              Erra completamente as previsões ou não envia o palpite antes da partida.
            </p>
          </div>
        </div>
      </section>

      {/* Structural notice detailing Football and Firebase ready architecture */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch select-none">
        
        <div className="bg-stone-950 border border-stone-900 p-8 rounded-3xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Zap className="w-5 h-5 text-emerald-400" />
            </div>
            <h3 className="text-lg font-black text-stone-100">
              Football-Data.org API
            </h3>
            <p className="text-xs text-stone-400 leading-relaxed">
              O backend do app conecta-se de forma segura à API oficial do Football-Data.org para consultar dados. Isso garante que a tabela de partidas esteja sempre correta, dinâmica e contendo os escudos e dados reais de cada país!
            </p>
          </div>
          <div className="border-t border-stone-900 mt-6 pt-4 flex items-center gap-1.5 text-[11px] text-stone-500 font-mono">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Sincronização Ativa</span>
          </div>
        </div>

        <div className="bg-stone-950 border border-stone-900 p-8 rounded-3xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Shield className="w-5 h-5 text-amber-400" />
            </div>
            <h3 className="text-lg font-black text-stone-100">
              Firebase Autenticação & Firestore
            </h3>
            <p className="text-xs text-stone-400 leading-relaxed">
              Este projeto foi integralmente arquitetado para aceitar Firebase futuramente. Toda a estrutura de dados de palpites (Fixture ID, Nome, Escolha, timestamp) está pronta para ser sincronizada de maneira simples na nuvem em tempo real!
            </p>
          </div>
          <div className="border-t border-stone-900 mt-6 pt-4 flex items-center gap-1.5 text-[11px] text-amber-500 font-mono">
            <div className="w-2 h-2 rounded-full bg-amber-500" />
            <span>Futura implementação imediata</span>
          </div>
        </div>

      </section>

    </div>
  );
}
