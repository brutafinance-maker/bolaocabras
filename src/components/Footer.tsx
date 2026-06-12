import React from 'react';
import { Database, ShieldCheck, Heart, Flag } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-stone-950 border-t border-emerald-950 text-stone-400 py-12 px-4 sm:px-6 lg:px-8 mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* Brand */}
        <div className="text-center md:text-left">
          <h3 className="text-lg font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-amber-300">
            BOLÃO DA COPA
          </h3>
          <p className="text-xs text-stone-500 mt-1 max-w-sm">
            Toda a emoção da Copa do Mundo 2026 em palpites dinâmicos com dados oficiais em tempo real.
          </p>
        </div>

        {/* Integration metadata & architecture labels */}
        <div className="flex flex-wrap justify-center gap-4 text-xs">
          <div className="flex items-center gap-1.5 bg-stone-900 border border-stone-800 px-3 py-1.5 rounded-lg text-[10px] sm:text-xs">
            <Database className="w-3.5 h-3.5 text-emerald-500" />
            <span>Dados: <a href="https://www.football-data.org/" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline">Football-Data.org</a></span>
          </div>
          <div className="flex items-center gap-1.5 bg-stone-900 border border-stone-800 px-3 py-1.5 rounded-lg text-[10px] sm:text-xs" title="Pronto para Firestore Database">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
            <span>Arquitetura: <span className="text-amber-400 font-semibold font-mono">Firebase Ready</span></span>
          </div>
        </div>

        {/* Copyright */}
        <div className="text-center md:text-right text-xs text-stone-500">
          <p>&copy; {new Date().getFullYear()} Bolão da Copa.</p>
          <p className="flex items-center justify-center md:justify-end gap-1 mt-1 text-[11px]">
            Desenvolvido com <Heart className="w-3 h-3 text-emerald-500 fill-emerald-500" /> para amantes do futebol profissional.
          </p>
        </div>
      </div>
    </footer>
  );
}
