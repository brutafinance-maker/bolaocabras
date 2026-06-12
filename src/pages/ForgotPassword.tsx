import React, { useState } from 'react';
import { Mail, ArrowLeft, Key, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ForgotPassword() {
  const { resetPassword, navigateTo } = useAuth();
  
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!email.trim()) {
      setError("Por favor, digite seu endereço de e-mail.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Por favor, informe um endereço de e-mail válido.");
      return;
    }

    try {
      setLoading(true);
      await resetPassword(email);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "E-mail não localizado em nosso banco local.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="forgot-password-screen-wrapper" className="min-h-[85vh] flex items-center justify-center py-8 px-4 sm:px-6 lg:px-8 animate-fade-in relative">
      
      {/* Background glow filters */}
      <div className="absolute top-1/4 left-1/3 -translate-y-1/2 w-80 h-80 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />

      <div id="forgot-password-card" className="max-w-md w-full bg-stone-950 border border-stone-900 rounded-3xl p-6 sm:p-10 shadow-2xl relative z-10 transition-all hover:border-emerald-500/20">
        
        {/* Top return link */}
        <button
          id="btn-forgot-back"
          onClick={() => navigateTo('/login')}
          className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-300 transition-colors uppercase font-mono tracking-widest font-black mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Voltar ao Login
        </button>

        {!success ? (
          <>
            {/* Form Header */}
            <div className="text-center space-y-2">
              <div className="inline-flex p-3 bg-gradient-to-br from-amber-500/10 to-emerald-500/10 border border-amber-500/20 rounded-2xl">
                <Key className="w-6 h-6 text-amber-400" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-stone-100">
                RECUPERAR SENHA
              </h2>
              <p className="text-xs text-stone-400 font-mono uppercase tracking-widest max-w-xs mx-auto leading-relaxed">
                Digite seu e-mail cadastrado para enviarmos as instruções de recuperação
              </p>
            </div>

            {/* Error Banner */}
            {error && (
              <div id="forgot-error-banner" className="mt-6 bg-rose-950/20 border border-rose-900/40 p-4 rounded-xl flex items-start gap-3 text-rose-300 animate-shake">
                <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="text-[10px] uppercase font-black tracking-wider text-rose-450 font-mono block">Erro de recuperação</span>
                  <p className="text-xs font-medium leading-normal">{error}</p>
                </div>
              </div>
            )}

            {/* Recovery Input Form */}
            <form onSubmit={handleSubmit} className="mt-6 space-y-6">
              
              <div className="space-y-1">
                <label htmlFor="forgot-email-input" className="text-xs font-black uppercase tracking-wider text-stone-400 font-mono">
                  Endereço de E-mail Cadastrado:
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-500">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="forgot-email-input"
                    type="email"
                    required
                    placeholder="Seu e-mail cadastrado"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    className="block w-full pl-10 pr-4 py-3 bg-stone-900/60 border border-stone-850 rounded-xl text-stone-100 placeholder-stone-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-sm font-semibold transition-all disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Action Submit */}
              <button
                id="forgot-submit-button"
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-stone-950 font-black text-sm uppercase tracking-wide transition-all shadow-xl shadow-emerald-950/20 disabled:opacity-50 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0 mt-4"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-stone-900 border-t-transparent rounded-full animate-spin" />
                ) : (
                  "Enviar Link de Recuperação"
                )}
              </button>

            </form>
          </>
        ) : (
          /* Success Screen Feedback */
          <div id="forgot-success-banner" className="text-center py-4 space-y-5 animate-fade-in">
            <div className="inline-flex p-4 bg-emerald-950/30 border border-emerald-900/50 rounded-full text-emerald-400 mb-2">
              <CheckCircle className="w-12 h-12" />
            </div>
            
            <h3 className="text-xl font-black text-emerald-400">
              E-mail Enviado!
            </h3>

            <div className="bg-stone-900/50 border border-stone-900 rounded-2xl p-5 text-left text-xs text-stone-300 font-mono space-y-3 leading-relaxed">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-500 block">E-mail Enviado com Sucesso</span>
              <p>
                O link de redefinição foi despachado via Firebase para: <strong className="text-stone-100">{email}</strong>.
              </p>
              <p className="border-t border-stone-850 pt-2 text-stone-400">
                💡 <span className="font-sans font-bold text-stone-300">Nota:</span> Verifique sua caixa de entrada e spam para redefinir sua senha com segurança.
              </p>
            </div>

            <button
              id="btn-return-login-success"
              onClick={() => navigateTo('/login')}
              className="mt-6 w-full py-3 px-4 bg-stone-900 hover:bg-stone-850 text-stone-200 hover:text-stone-100 border border-stone-800 rounded-xl transition-all cursor-pointer font-bold text-sm tracking-wide"
            >
              Voltar para a página de Login
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
