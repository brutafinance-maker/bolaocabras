import React, { useState } from 'react';
import { Mail, Lock, LogIn, ArrowRight, Trophy, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, navigateTo } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError("Por favor, preencha o endereço de e-mail.");
      return;
    }

    if (!password) {
      setError("Por favor, digite sua senha de acesso.");
      return;
    }

    try {
      setLoading(true);
      await login(email, password);
      // Salvar preferência de "Manter Conectado" no cache
      localStorage.setItem('bolao_remember_me', String(rememberMe));
      // Redireciona para home pós login bem-sucedido
      navigateTo('/');
    } catch (err: any) {
      setError(err.message || "Erro inesperado ao realizar login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="login-screen-wrapper" className="min-h-[85vh] flex items-center justify-center py-6 px-4 sm:px-6 lg:px-8 animate-fade-in relative">
      
      {/* Visual background accents reflecting World Cup mood */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/3 -translate-x-1/2 w-60 h-60 bg-amber-500/5 rounded-full blur-[80px] pointer-events-none" />

      <div id="login-card" className="max-w-md w-full bg-stone-950 border border-stone-900 rounded-3xl p-6 sm:p-10 shadow-2xl relative z-10 transition-all hover:border-emerald-500/20">
        
        {/* Card Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex p-3.5 bg-gradient-to-br from-emerald-500/10 to-amber-500/10 border border-emerald-500/20 rounded-2xl shadow-lg animate-pulse mb-1">
            <Trophy className="w-8 h-8 text-emerald-400" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-stone-100 flex items-center justify-center gap-2">
            MUNDIAL 2026
          </h2>
          <p className="text-xs text-stone-400 font-mono uppercase tracking-widest max-w-xs mx-auto leading-relaxed">
            Faça login e prepare seus palpites no bolão oficial
          </p>
        </div>

        {/* Form Error Banner */}
        {error && (
          <div id="login-error-banner" className="mt-6 bg-rose-950/20 border border-rose-900/40 p-4 rounded-xl flex items-start gap-3 text-rose-300 animate-shake">
            <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="text-[10px] uppercase font-black tracking-wider text-rose-450 font-mono block">Falha de validação</span>
              <p className="text-xs font-medium leading-normal">{error}</p>
            </div>
          </div>
        )}

        {/* Input Fields Form */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          
          <div className="space-y-4">
            
            {/* Email Field */}
            <div className="space-y-1.5">
              <label htmlFor="login-email-input" className="text-xs font-black uppercase tracking-wider text-stone-400 font-mono">
                Endereço de E-mail:
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="login-email-input"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="exemplo@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  className="block w-full pl-10 pr-4 py-3 bg-stone-900/60 border border-stone-850 rounded-xl text-stone-100 placeholder-stone-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-sm font-semibold transition-all disabled:opacity-50"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password-input" className="text-xs font-black uppercase tracking-wider text-stone-400 font-mono">
                  Senha Secreta:
                </label>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="login-password-input"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="block w-full pl-10 pr-10 py-3 bg-stone-900/60 border border-stone-850 rounded-xl text-stone-100 placeholder-stone-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-sm font-semibold transition-all disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-stone-500 hover:text-stone-300 focus:outline-none cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

          </div>

          {/* Remember Me & Recover Password */}
          <div className="flex items-center justify-between text-xs font-semibold">
            <label className="flex items-center gap-2 text-stone-400 select-none cursor-pointer group">
              <input
                id="login-remember-checkbox"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={loading}
                className="w-4 h-4 rounded border-stone-850 bg-stone-900 text-emerald-500 focus:ring-0 focus:ring-offset-0 cursor-pointer"
              />
              <span className="group-hover:text-stone-300 transition-colors">Manter conectado</span>
            </label>

            <button
              id="link-go-to-forgot-password"
              type="button"
              onClick={() => navigateTo('/forgot-password')}
              className="text-amber-400 hover:text-amber-300 transition-colors font-semibold cursor-pointer"
            >
              Esqueceu a senha?
            </button>
          </div>

          {/* Action button */}
          <button
            id="login-submit-button"
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-stone-950 font-black text-sm uppercase tracking-wide transition-all shadow-xl shadow-emerald-950/20 disabled:opacity-50 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-stone-900 border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                Entrar no Bolão
                <LogIn className="w-4 h-4" />
              </>
            )}
          </button>

        </form>

        {/* Registration redirection link footer */}
        <div className="mt-8 pt-6 border-t border-stone-900/60 text-center">
          <p className="text-xs text-stone-400">
            Ainda não tem cadastro no bolão?{' '}
            <button
              id="link-go-to-register"
              onClick={() => navigateTo('/register')}
              className="text-emerald-400 hover:text-emerald-300 font-extrabold flex items-center gap-1.5 mx-auto mt-1 cursor-pointer"
            >
              Criar Conta Grátis
              <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
            </button>
          </p>
        </div>

      </div>
    </div>
  );
}
