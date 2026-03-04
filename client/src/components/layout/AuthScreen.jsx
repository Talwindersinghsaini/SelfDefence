import React, { useState } from 'react';
import { useAuthStore } from '../../stores/authStore.js';
import { Shield, Eye, EyeOff } from 'lucide-react';

export default function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPw, setShowPw] = useState(false);
  const { login, register, error } = useAuthStore();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(email, password, name);
      }
    } catch {
      // error is in store
    }
    setSubmitting(false);
  };

  return (
    <div className="h-screen bg-pds-bg flex items-center justify-center">
      <div className="scanline-overlay" />
      <div className="w-full max-w-md px-6">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full border border-pds-cyan/30 bg-pds-cyan/5 mb-4">
            <Shield className="w-8 h-8 text-pds-cyan" />
          </div>
          <h1 className="text-2xl font-heading font-bold text-pds-text">Personal Defense System</h1>
          <p className="text-pds-text-dim text-sm mt-1">Intelligence Dashboard</p>
        </div>

        <div className="panel-card p-6">
          <div className="flex mb-6 border-b border-pds-border">
            <button
              onClick={() => setIsLogin(true)}
              className={`pb-3 px-4 text-sm font-medium transition-colors ${
                isLogin ? 'text-pds-cyan border-b-2 border-pds-cyan' : 'text-pds-text-dim hover:text-pds-text'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`pb-3 px-4 text-sm font-medium transition-colors ${
                !isLogin ? 'text-pds-cyan border-b-2 border-pds-cyan' : 'text-pds-text-dim hover:text-pds-text'
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="data-label block mb-1">Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                />
              </div>
            )}
            <div>
              <label className="data-label block mb-1">Email</label>
              <input
                type="email"
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@command.center"
                required
              />
            </div>
            <div>
              <label className="data-label block mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  className="input-field pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-pds-text-dim hover:text-pds-text"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            {error && <p className="text-pds-red text-sm">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-primary py-3 font-semibold"
            >
              {submitting ? 'Authenticating...' : isLogin ? 'Access System' : 'Initialize Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
