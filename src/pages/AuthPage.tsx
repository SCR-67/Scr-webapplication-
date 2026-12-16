import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, KeyRound, Mail, Phone, Sparkles, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { SCRLogo } from '../components/brand/SCRLogo';

export const AuthPage: React.FC = () => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register, loginAsDemoCustomer } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const u = await login(email, password);
        notify('Welcome Back', `Signed in as ${u.name}.`, 'success');
        navigate(u.role === 'admin' ? '/admin' : '/account');
      } else {
        const u = await register(name, email, password, phone);
        notify('Account Created', `Welcome to SCR, ${u.name}! +150 bonus points added.`, 'success');
        navigate('/account');
      }
    } catch (err) {
      notify('Authentication Error', (err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoCustomer = async () => {
    setSubmitting(true);
    try {
      const u = await loginAsDemoCustomer();
      notify('Demo Access Active', `Signed in as ${u.name}.`, 'success');
      navigate('/account');
    } catch (err) {
      notify('Error', (err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <SCRLogo size="md" showTagline className="justify-center" />
          <h1 className="font-display text-2xl font-bold text-silver-100 pt-2">
            {mode === 'login' ? 'Sign In to SCR' : 'Create Your SCR Account'}
          </h1>
          <p className="text-xs text-silver-400">
            Access persistent cart, demo order history, saved addresses &amp; gaming rewards.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="grid grid-cols-2 rounded-xl bg-obsidian-900 p-1 border border-silver-400/15">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`py-2 rounded-lg text-sm font-semibold transition-all ${
              mode === 'login' ? 'bg-electric-500 text-obsidian-950' : 'text-silver-400 hover:text-silver-200'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`py-2 rounded-lg text-sm font-semibold transition-all ${
              mode === 'register' ? 'bg-electric-500 text-obsidian-950' : 'text-silver-400 hover:text-silver-200'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-mono text-silver-400 mb-1">Full Name</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-silver-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="input-dark pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-mono text-silver-400 mb-1">Phone (Optional)</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-silver-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="input-dark pl-10"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-mono text-silver-400 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-silver-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-dark pl-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-silver-400 mb-1">Password</label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-silver-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                required
                type="password"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="input-dark pl-10"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5 text-sm">
            <span>{submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Demo Quick Access for Evaluators */}
        <div className="pt-4 border-t border-silver-400/15 space-y-3">
          <p className="text-[11px] font-mono uppercase tracking-wider text-gold-400 text-center">
            Evaluator / Guest Instant Access
          </p>
          <button
            type="button"
            onClick={handleDemoCustomer}
            disabled={submitting}
            className="btn-gold w-full py-3 text-sm"
          >
            <Sparkles className="w-4 h-4" />
            <span>Sign In as Demo Customer (demo@scr.shop)</span>
          </button>
          <p className="text-[11px] text-silver-400 text-center">
            Or continue browsing &amp; shopping directly as a guest without registering.
          </p>
        </div>
      </div>
    </div>
  );
};
