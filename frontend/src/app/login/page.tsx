'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { ShieldCheck, Mail, Lock, AlertCircle, Chrome } from 'lucide-react';

const LoginPage = () => {
  const router = useRouter();
  const { login, loginWithGoogleMock } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);

    try {
      // Mock Google Login details
      const randomId = Math.floor(Math.random() * 100000);
      await loginWithGoogleMock(
        `student.${randomId}@gmail.com`,
        `Google Student ${randomId}`,
        'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150'
      );
      router.push('/');
    } catch (err: any) {
      setError('Google login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center relative px-4 py-12 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-gray-950 dark:to-gray-900 overflow-hidden">
      <div className="hero-glow-1" />
      <div className="hero-glow-2" />

      <div className="max-w-md w-full space-y-8 glass-panel p-8 relative z-10 border border-slate-200/80 dark:border-white/10 shadow-2xl">
        <div>
          <div className="flex justify-center">
            <div className="w-12 h-12 bg-indigo-500/20 text-indigo-500 rounded-full flex items-center justify-center border border-indigo-500/30">
              <ShieldCheck size={28} />
            </div>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold bg-gradient-to-r from-indigo-500 to-rose-500 dark:from-indigo-400 dark:to-rose-400 bg-clip-text text-transparent">
            Welcome back
          </h2>
          <p className="mt-2 text-center text-xs text-slate-500">
            Sign in to search student-friendly spaces and chat with owners
          </p>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 rounded-lg p-3 flex items-center space-x-2 text-rose-500 text-xs font-semibold">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">College Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail size={18} />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="glass-input pl-10 pr-4 py-2 w-full text-sm placeholder-slate-400"
                  placeholder="student@college.edu"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock size={18} />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="glass-input pl-10 pr-4 py-2 w-full text-sm placeholder-slate-400"
                  placeholder="••••••••"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-400">Use admin@studenthousing.com for Admin demo</span>
            <span className="text-slate-400">owner123 for Owners</span>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full glass-btn py-2.5 flex justify-center text-sm"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </div>
        </form>

        <div className="mt-6">
          <div className="relative flex items-center justify-center my-4">
            <div className="border-t border-slate-700 w-full" />
            <span className="absolute bg-slate-50 dark:bg-gray-950 px-3 text-xs text-slate-400 font-bold uppercase">Or</span>
          </div>

          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition py-2 rounded-lg flex items-center justify-center space-x-2 text-sm font-semibold"
          >
            <Chrome size={18} className="text-rose-500" />
            <span>Continue with Google</span>
          </button>
        </div>

        <p className="mt-8 text-center text-xs text-slate-400">
          Don't have an account?{' '}
          <Link href="/register" className="font-bold text-indigo-400 hover:text-indigo-300">
            Sign up now
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
