'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../../store/useAuthStore';
import { Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react';

export default function Login() {
  const router = useRouter();
  const { login, loading, error } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');

    if (!email || !password) {
      setLocalError('Please fill in all fields');
      return;
    }

    const success = await login(email, password);
    if (success) {
      router.push('/trips');
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-64px)] flex items-center justify-center px-4 sm:px-6 lg:px-8 overflow-hidden">
      
      {/* Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-accentPurple/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-accentPink/5 blur-[120px] pointer-events-none" />

      <div className="max-w-md w-full space-y-8 glass-panel p-8 sm:p-10 rounded-3xl relative z-10 border border-cardBorder">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold font-display bg-gradient-to-r from-accentPurple to-accentPink bg-clip-text text-transparent">
            Welcome back
          </h2>
          <p className="mt-2 text-sm text-mutedGray">
            Or{' '}
            <Link href="/register" className="font-semibold text-accentPurple hover:text-accentPink transition-colors">
              create a new account
            </Link>
          </p>
        </div>

        {(error || localError) && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3.5 rounded-xl text-xs flex items-center space-x-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{localError || error}</span>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-mutedGray mb-2">
                Email address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-mutedGray">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-black/40 border border-cardBorder rounded-xl text-sm text-white placeholder-mutedGray focus:outline-none focus:border-accentPurple transition-colors"
                  placeholder="user@tripla.com"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-mutedGray mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-mutedGray">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-black/40 border border-cardBorder rounded-xl text-sm text-white placeholder-mutedGray focus:outline-none focus:border-accentPurple transition-colors"
                  placeholder="••••••••"
                />
              </div>
            </div>

          </div>

          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="h-4 w-4 bg-black/40 border-cardBorder rounded text-accentPurple focus:ring-accentPurple"
              />
              <label htmlFor="remember-me" className="ml-2 text-mutedGray">
                Remember me
              </label>
            </div>
            <a href="#" className="font-semibold text-accentPurple hover:text-accentPink transition-colors">
              Forgot password?
            </a>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 py-3.5 px-4 bg-gradient-to-r from-accentPurple to-accentPink text-white text-sm font-bold rounded-xl hover:opacity-90 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accentPurple"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
              ) : (
                <>
                  <span>Log in</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>

        <div className="pt-4 border-t border-cardBorder text-center">
          <div className="text-xs text-mutedGray">
            Quick demo credentials:
            <div className="grid grid-cols-3 gap-1.5 mt-2 text-[10px] text-white">
              <div className="bg-white/5 p-1 rounded border border-cardBorder">
                <p className="font-semibold">Traveler</p>
                <p>user@tripla.com</p>
                <p>user123</p>
              </div>
              <div className="bg-white/5 p-1 rounded border border-cardBorder">
                <p className="font-semibold">Provider</p>
                <p>provider@tripla.com</p>
                <p>provider123</p>
              </div>
              <div className="bg-white/5 p-1 rounded border border-cardBorder">
                <p className="font-semibold">Admin</p>
                <p>admin@tripla.com</p>
                <p>admin123</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
