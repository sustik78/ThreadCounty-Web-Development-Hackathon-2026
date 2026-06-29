"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Cpu, Mail, Lock, User, Building, ArrowLeft, Key } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { useToast } from '@/components/Toast';
import { motion, AnimatePresence } from 'framer-motion';

type AuthMode = 'login' | 'register' | 'forgot';

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();
  
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [loading, setLoading] = useState(false);

  // Sync mode from query param if available
  useEffect(() => {
    const qMode = searchParams.get('mode');
    if (qMode === 'register' || qMode === 'forgot' || qMode === 'login') {
      setMode(qMode as AuthMode);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === 'login') {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        
        if (error) throw error;
        toast.success(`Welcome back, ${data.user?.full_name || email}!`);
        router.push('/dashboard');
      } else if (mode === 'register') {
        if (!fullName || !company) {
          throw new Error('Please fill in all profile fields');
        }
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              company: company
            }
          }
        });
        
        if (error) throw error;
        toast.success('Registration successful! Welcome to ThreadCounty.');
        router.push('/dashboard');
      } else {
        // Forgot password
        // Since we are mocking/Supabase auth, we show toast
        toast.info(`If ${email} is registered, a password reset link has been dispatched.`);
        setMode('login');
      }
    } catch (err: any) {
      toast.error(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  // Quick Login Helpers for testing roles
  const handleQuickLogin = async (role: 'user' | 'admin') => {
    setLoading(true);
    const demoEmail = role === 'admin' ? 'admin@threadcounty.com' : 'demo@threadcounty.com';
    const demoPassword = 'password123';
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: demoEmail,
        password: demoPassword
      });
      if (error) throw error;
      
      toast.success(`Logged in as Demo ${role === 'admin' ? 'Administrator' : 'User'}`);
      router.push('/dashboard');
    } catch (err: any) {
      toast.error(err.message || 'Quick login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#060b13] bg-grid-cyber text-slate-100 flex flex-col justify-center items-center px-6 py-12">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none" />

      {/* Back home arrow */}
      <button 
        onClick={() => router.push('/')} 
        className="absolute top-6 left-6 flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Return Home</span>
      </button>

      <div className="w-full max-w-[450px]">
        {/* Brand */}
        <div className="flex flex-col items-center gap-3 mb-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/35 text-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.15)]">
            <Cpu className="h-5 w-5" />
          </div>
          <h2 className="font-bold text-xl tracking-tight text-white">
            Thread<span className="text-emerald-400">County</span>
          </h2>
          <p className="text-xs text-slate-500">Fabric computer vision workspace</p>
        </div>

        {/* Auth Glass Card */}
        <div className="glass-panel p-8 rounded-3xl border border-slate-800/60 shadow-[0_15px_40px_rgba(0,0,0,0.4)]">
          <h3 className="text-lg font-bold text-white mb-6">
            {mode === 'login' && 'Sign in to Workspace'}
            {mode === 'register' && 'Create Operator Account'}
            {mode === 'forgot' && 'Reset Access Key'}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence mode="popLayout">
              {mode === 'register' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4 overflow-hidden"
                >
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                      <input 
                        type="text"
                        placeholder="Jane Doe"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="bg-slate-950/60 border border-slate-800 w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500/40 placeholder:text-slate-650"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Company Name</label>
                    <div className="relative">
                      <Building className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                      <input 
                        type="text"
                        placeholder="EcoTextiles Ltd"
                        required
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        className="bg-slate-950/60 border border-slate-800 w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500/40 placeholder:text-slate-650"
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-1">
              <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                <input 
                  type="email"
                  placeholder="name@company.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-slate-950/60 border border-slate-800 w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500/40 placeholder:text-slate-650"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Secret Password</label>
                  {mode === 'login' && (
                    <button 
                      type="button" 
                      onClick={() => setMode('forgot')} 
                      className="text-[10px] text-slate-500 hover:text-slate-350 transition-colors"
                    >
                      Forgot?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                  <input 
                    type="password"
                    placeholder="••••••••"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-slate-950/60 border border-slate-800 w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500/40 placeholder:text-slate-650"
                  />
                </div>
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-emerald-400 hover:bg-emerald-300 disabled:bg-emerald-500/50 text-slate-950 font-semibold py-3 rounded-xl text-sm mt-6 shadow-[0_0_20px_rgba(52,211,153,0.25)] hover:shadow-[0_0_25px_rgba(52,211,153,0.45)] transition-all duration-300 flex justify-center items-center"
            >
              {loading ? (
                <div className="h-4 w-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
              ) : (
                <span>
                  {mode === 'login' && 'Sign In to Dashboard'}
                  {mode === 'register' && 'Register Operator Account'}
                  {mode === 'forgot' && 'Send Password Reset Link'}
                </span>
              )}
            </button>
          </form>

          {/* Form switchers */}
          <div className="mt-6 text-center text-xs text-slate-450 border-t border-slate-800/60 pt-4 space-y-1">
            {mode === 'login' && (
              <p>
                New operator?{' '}
                <button onClick={() => setMode('register')} className="text-emerald-400 hover:underline font-semibold">
                  Register here
                </button>
              </p>
            )}
            {mode === 'register' && (
              <p>
                Have an account?{' '}
                <button onClick={() => setMode('login')} className="text-emerald-400 hover:underline font-semibold">
                  Sign in instead
                </button>
              </p>
            )}
            {mode === 'forgot' && (
              <p>
                Back to{' '}
                <button onClick={() => setMode('login')} className="text-emerald-400 hover:underline font-semibold">
                  Sign In
                </button>
              </p>
            )}
          </div>
        </div>

        {/* Quick Mock logins for Hackathon Evaluators */}
        {mode === 'login' && (
          <div className="mt-6 p-4 bg-slate-950/40 border border-slate-800/40 rounded-2xl flex flex-col gap-2">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest text-center flex items-center justify-center gap-1.5">
              <Key className="h-3 w-3" /> Quick Demo Profiles
            </span>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <button 
                onClick={() => handleQuickLogin('user')}
                disabled={loading}
                className="bg-slate-900 hover:bg-slate-800/70 border border-slate-800 hover:border-emerald-500/20 text-slate-300 py-2.5 px-3 rounded-xl transition-all"
              >
                Demo Operator
              </button>
              <button 
                onClick={() => handleQuickLogin('admin')}
                disabled={loading}
                className="bg-slate-900 hover:bg-slate-800/70 border border-slate-800 hover:border-cyan-500/20 text-slate-300 py-2.5 px-3 rounded-xl transition-all"
              >
                Demo Admin
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#060b13] flex items-center justify-center text-slate-100 font-mono text-xs">
        <div className="flex flex-col items-center gap-2">
          <div className="h-6 w-6 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
          <span>Authenticating node session...</span>
        </div>
      </div>
    }>
      <AuthContent />
    </Suspense>
  );
}
