import React, { useState } from 'react';
import { UserPlus, User, Mail, Lock, ArrowLeft, Trophy, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register, navigateTo } = useAuth();
  
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validação 1: Nome obrigatório
    if (!name.trim()) {
      setError("O Nome Completo é obrigatório.");
      return;
    }

    // Validação 2: Username obrigatório
    if (!username.trim()) {
      setError("O nome de usuário (username) é obrigatório.");
      return;
    }

    // Validar formato de username para evitar caracteres problemáticos
    const usernameRegex = /^[a-zA-Z0-9_\-]+$/;
    if (!usernameRegex.test(username)) {
      setError("O nome de usuário deve conter apenas letras, números, sublinhados (_) ou hifens (-).");
      return;
    }

    // Validação 3: E-mail obrigatório e válido
    if (!email.trim()) {
      setError("O e-mail é obrigatório.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Por favor, informe um endereço de e-mail válido.");
      return;
    }

    // Validação 4: Senha mínima de 6 caracteres
    if (!password) {
      setError("A senha é obrigatória.");
      return;
    }
    if (password.length < 6) {
      setError("A senha deve conter no mínimo 6 caracteres.");
      return;
    }

    // Validação 5: Senhas iguais
    if (password !== confirmPassword) {
      setError("A confirmação de senha não coincide com a senha digitada.");
      return;
    }

    try {
      setLoading(true);
      await register(name, username, email, password);
      // Redireciona para home pós registro bem-sucedido
      navigateTo('/');
    } catch (err: any) {
      setError(err.message || "Ocorreu um erro ao registrar sua conta.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="register-screen-wrapper" className="min-h-[85vh] flex items-center justify-center py-8 px-4 sm:px-6 lg:px-8 animate-fade-in relative">
      
      {/* World Cup visual glow accents */}
      <div className="absolute top-1/4 right-1/3 -translate-y-1/2 w-80 h-80 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/2 w-70 h-70 bg-amber-500/5 rounded-full blur-[90px] pointer-events-none" />

      <div id="register-card" className="max-w-md w-full bg-stone-950 border border-stone-900 rounded-3xl p-6 sm:p-10 shadow-2xl relative z-10 transition-all hover:border-emerald-500/20">
        
        {/* Top return link */}
        <button
          id="btn-register-back"
          onClick={() => navigateTo('/login')}
          className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-300 transition-colors uppercase font-mono tracking-widest font-black mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Voltar ao Login
        </button>

        {/* Card Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-gradient-to-br from-emerald-500/10 to-amber-500/10 border border-emerald-500/20 rounded-2xl">
            <UserPlus className="w-6 h-6 text-emerald-400" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-stone-100">
            CRIAR CONTA
          </h2>
          <p className="text-xs text-stone-400 font-mono uppercase tracking-widest max-w-xs mx-auto leading-relaxed">
            Cadastre-se para pontuar dando palpites certeiros
          </p>
        </div>

        {/* Error Banner */}
        {error && (
          <div id="register-error-banner" className="mt-6 bg-rose-950/20 border border-rose-900/40 p-4 rounded-xl flex items-start gap-3 text-rose-300 animate-shake">
            <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="text-[10px] uppercase font-black tracking-wider text-rose-450 font-mono block">Invalidez cadastral</span>
              <p className="text-xs font-medium leading-normal">{error}</p>
            </div>
          </div>
        )}

        {/* Form Registration Fields */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          
          <div className="space-y-3.5">
            
            {/* Full Name */}
            <div className="space-y-1">
              <label htmlFor="register-name-input" className="text-xs font-black uppercase tracking-wider text-stone-400 font-mono">
                Nome Completo:
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-500">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="register-name-input"
                  type="text"
                  required
                  placeholder="Seu nome completo"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                  className="block w-full pl-10 pr-4 py-2.5 bg-stone-900/60 border border-stone-850 rounded-xl text-stone-100 placeholder-stone-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-sm font-semibold transition-all disabled:opacity-50"
                />
              </div>
            </div>

            {/* Username */}
            <div className="space-y-1">
              <label htmlFor="register-username-input" className="text-xs font-black uppercase tracking-wider text-stone-400 font-mono">
                Nome de Usuário (Username):
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-500">
                  <span className="text-sm font-bold font-mono">@</span>
                </div>
                <input
                  id="register-username-input"
                  type="text"
                  required
                  placeholder="ex: matheus_2026"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={loading}
                  className="block w-full pl-10 pr-4 py-2.5 bg-stone-900/60 border border-stone-850 rounded-xl text-stone-100 placeholder-stone-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-sm font-semibold transition-all disabled:opacity-50"
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1">
              <label htmlFor="register-email-input" className="text-xs font-black uppercase tracking-wider text-stone-400 font-mono">
                Endereço de E-mail:
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="register-email-input"
                  type="email"
                  required
                  placeholder="exemplo@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  className="block w-full pl-10 pr-4 py-2.5 bg-stone-900/60 border border-stone-850 rounded-xl text-stone-100 placeholder-stone-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-sm font-semibold transition-all disabled:opacity-50"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label htmlFor="register-password-input" className="text-xs font-black uppercase tracking-wider text-stone-400 font-mono">
                Senha de Acesso (Min. 6 caracteres):
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="register-password-input"
                  type="password"
                  required
                  placeholder="No mínimo 6 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="block w-full pl-10 pr-4 py-2.5 bg-stone-900/60 border border-stone-850 rounded-xl text-stone-100 placeholder-stone-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-sm font-semibold transition-all disabled:opacity-50"
                />
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-1">
              <label htmlFor="register-confirm-password-input" className="text-xs font-black uppercase tracking-wider text-stone-400 font-mono">
                Confirmar sua Senha:
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-500">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <input
                  id="register-confirm-password-input"
                  type="password"
                  required
                  placeholder="Repita a senha acima"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  className="block w-full pl-10 pr-4 py-2.5 bg-stone-900/60 border border-stone-850 rounded-xl text-stone-100 placeholder-stone-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-sm font-semibold transition-all disabled:opacity-50"
                />
              </div>
            </div>

          </div>

          {/* Submit button */}
          <button
            id="register-submit-button"
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-stone-950 font-black text-sm uppercase tracking-wide transition-all shadow-xl shadow-emerald-950/20 disabled:opacity-50 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0 mt-6"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-stone-900 border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                Finalizar Cadastro
                <UserPlus className="w-4 h-4" />
              </>
            )}
          </button>

        </form>

        {/* Existing login link */}
        <div className="mt-8 pt-5 border-t border-stone-900/60 text-center">
          <p className="text-xs text-stone-400">
            Já possui cadastro?{' '}
            <button
              id="link-go-to-login"
              onClick={() => navigateTo('/login')}
              className="text-emerald-405 font-extrabold text-emerald-400 hover:text-emerald-300 ml-1 underline transition-all cursor-pointer"
            >
              Fazer Login
            </button>
          </p>
        </div>

      </div>
    </div>
  );
}
