import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { ShieldCheck, Eye, EyeOff, Lock, Mail, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const { login } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    const success = login(email, password);
    if (!success) setError('Email ou mot de passe incorrect');
    setLoading(false);
  };

  const quickLogin = (e: string, p: string) => {
    setEmail(e);
    setPassword(p);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0d2238] via-[#1a3a5c] to-[#0d2238] flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-64 h-64 bg-[#e8b84b]/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl"></div>
      </div>

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#1a3a5c] to-[#0d2238] px-8 py-8 text-center">
            <div className="w-16 h-16 bg-[#e8b84b] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <ShieldCheck className="w-9 h-9 text-[#1a3a5c]" />
            </div>
            <h1 className="text-white text-2xl font-bold">ALMARAI VIANDES</h1>
            <p className="text-[#e8b84b] text-sm font-medium mt-1">Système de Traçabilité</p>
            <div className="flex items-center justify-center gap-3 mt-3">
              <span className="text-white/40 text-xs bg-white/10 px-2 py-0.5 rounded-full">ISO 22000</span>
              <span className="text-white/40 text-xs bg-white/10 px-2 py-0.5 rounded-full">HACCP</span>
              <span className="text-white/40 text-xs bg-white/10 px-2 py-0.5 rounded-full">v2025</span>
            </div>
          </div>

          {/* Form */}
          <div className="px-8 py-8">
            <h2 className="text-[#1a3a5c] text-lg font-semibold mb-6">Connexion</h2>

            {error && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-4">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Adresse Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="votre@email.ma"
                    required
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] focus:border-transparent text-sm transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Mot de passe</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••••"
                    required
                    className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] focus:border-transparent text-sm transition-all"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#1a3a5c] hover:bg-[#0d2238] text-white font-semibold py-3 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-[#1a3a5c]/30 disabled:opacity-60"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Se connecter
                  </>
                )}
              </button>
            </form>

            {/* Quick Access */}
            <div className="mt-6 pt-5 border-t border-gray-100">
              <p className="text-xs text-gray-500 text-center mb-3 font-medium">Accès rapide (démonstration)</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Admin', email: 'admin@almarai.ma', color: 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100' },
                  { label: 'Qualité', email: 'qualite@almarai.ma', color: 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100' },
                  { label: 'Production', email: 'production@almarai.ma', color: 'border-green-200 bg-green-50 text-green-700 hover:bg-green-100' },
                  { label: 'Expédition', email: 'expedition@almarai.ma', color: 'border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100' },
                  { label: 'Magasinier', email: 'magasin@almarai.ma', color: 'border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100' },
                ].map(item => (
                  <button
                    key={item.email}
                    type="button"
                    onClick={() => quickLogin(item.email, 'almarai2025')}
                    className={`text-xs font-medium py-2 px-3 rounded-lg border transition-colors ${item.color}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-400 text-center mt-3">Mot de passe : <span className="font-mono font-semibold text-gray-600">almarai2025</span></p>
            </div>
          </div>
        </div>

        <p className="text-center text-white/30 text-xs mt-4">© 2025 ALMARAI VIANDES — Tous droits réservés</p>
      </div>
    </div>
  );
}
