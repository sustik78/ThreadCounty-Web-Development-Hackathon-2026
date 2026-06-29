"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  UploadCloud, 
  History, 
  ShieldAlert, 
  LogOut, 
  Database,
  Cpu,
  Menu,
  X
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';
import { motion, AnimatePresence } from 'framer-motion';

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const fetchSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (data?.session?.user) {
        setUser(data.session.user);
        setIsAdmin(
          data.session.user.role === 'admin' || 
          data.session.user.email === 'admin@threadcounty.com'
        );
      } else {
        // Mock user details if not signed in so developers don't get blocked
        setUser({
          full_name: 'Jane Doe',
          email: 'demo@threadcounty.com',
          company: 'EcoTextiles Ltd'
        });
      }
    };
    
    fetchSession();
    window.addEventListener('auth-change', fetchSession);
    return () => window.removeEventListener('auth-change', fetchSession);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Analyze Fabric', href: '/upload', icon: UploadCloud },
    { name: 'Upload History', href: '/history', icon: History },
  ];

  // Add Admin item if role allows
  if (isAdmin || user?.email === 'admin@threadcounty.com') {
    navItems.push({ name: 'Admin Panel', href: '/admin', icon: ShieldAlert });
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-slate-950/80 backdrop-blur-xl border-r border-slate-800 text-slate-200">
      {/* Brand Header */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-800/60">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
          <Cpu className="h-5 w-5 animate-pulse" />
        </div>
        <div>
          <span className="font-bold text-lg tracking-tight text-white font-sans text-glow-emerald">
            Thread<span className="text-emerald-400">County</span>
          </span>
          <p className="text-[10px] text-slate-500 font-mono tracking-wider uppercase">AI Textile Tech</p>
        </div>
      </div>

      {/* Database Connection Badge */}
      <div className="px-6 py-3 border-b border-slate-900 bg-slate-900/30">
        <div className="flex items-center gap-2 justify-between">
          <span className="text-[10px] font-mono text-slate-400">Database Engine</span>
          <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-mono border ${
            isSupabaseConfigured 
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
              : 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400'
          }`}>
            <Database className="h-3 w-3" />
            <span>{isSupabaseConfigured ? 'Supabase Online' : 'Local Fallback'}</span>
          </div>
        </div>
      </div>

      {/* Nav List */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link 
              key={item.name} 
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                isActive 
                  ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.05)]' 
                  : 'border border-transparent hover:bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              <item.icon className={`h-4 w-4 transition-transform group-hover:scale-110 ${isActive ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-300'}`} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Footer Profile */}
      <div className="p-4 border-t border-slate-900 bg-slate-950/40">
        <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-900/40 border border-slate-800/40">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 border border-slate-700 text-xs font-semibold text-emerald-400 font-mono">
              {user?.full_name?.split(' ').map((n: string) => n[0]).join('') || 'U'}
            </div>
            <div className="overflow-hidden text-left">
              <p className="text-xs font-medium text-white truncate">{user?.full_name || 'Loading user...'}</p>
              <p className="text-[9px] text-slate-500 truncate">{user?.email || ''}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            title="Log Out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Navbar */}
      <div className="md:hidden flex items-center justify-between px-6 py-4 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 text-white z-40">
        <div className="flex items-center gap-2.5">
          <Cpu className="h-5 w-5 text-emerald-400 animate-pulse" />
          <span className="font-bold text-sm tracking-tight text-white font-sans">
            Thread<span className="text-emerald-400">County</span>
          </span>
        </div>
        <button 
          onClick={() => setMobileOpen(!mobileOpen)} 
          className="p-1.5 rounded-lg border border-slate-800 text-slate-300 bg-slate-900"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Sidebar overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-40 flex">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black"
            />
            {/* Content container */}
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative flex flex-col w-72 h-full z-50"
            >
              <SidebarContent />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar (Permanent) */}
      <div className="hidden md:flex flex-col w-64 h-screen sticky top-0 flex-shrink-0">
        <SidebarContent />
      </div>
    </>
  );
};
