"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/Sidebar';
import { api } from '@/lib/api';
import { supabase } from '@/lib/supabaseClient';
import { useToast } from '@/components/Toast';
import { 
  Users, 
  UploadCloud, 
  Cpu, 
  Award, 
  Database,
  Calendar,
  Activity,
  Loader2,
  Lock
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';

export default function AdminDashboard() {
  const router = useRouter();
  const toast = useToast();
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    const verifyAdmin = async () => {
      const { data } = await supabase.auth.getSession();
      
      if (!data?.session) {
        toast.error("Access denied. Please authenticate as Administrator.");
        router.push('/auth');
        return;
      }
      
      const email = data.session.user.email;
      const isUserAdmin = data.session.user.role === 'admin' || email === 'admin@threadcounty.com';
      
      if (!isUserAdmin) {
        toast.error("Access unauthorized. Administrative privileges required.");
        router.push('/dashboard');
        return;
      }
      
      setAuthorized(true);
      
      try {
        const adminStats = await api.getAdminStats();
        setStats(adminStats);
      } catch (err: any) {
        toast.error("Failed to load administrative diagnostic metrics.");
      } finally {
        setLoading(false);
      }
    };
    
    verifyAdmin();
  }, [router, toast]);

  if (!mounted) return null;
  if (!authorized) {
    return (
      <div className="min-h-screen bg-[#060b13] flex flex-col items-center justify-center text-slate-100 p-6 text-center">
        <Lock className="h-10 w-10 text-rose-500 mb-4 animate-bounce" />
        <h2 className="text-xl font-bold">Unauthorized Session</h2>
        <p className="text-xs text-slate-500 font-mono mt-1">Verification failed. Redirecting to workspace...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#060b13] text-slate-100">
      <Sidebar />
      
      <main className="flex-1 flex flex-col p-6 lg:p-10 overflow-y-auto max-w-7xl mx-auto w-full">
        {/* Title Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">System Administration Panel</h1>
            <p className="text-xs text-slate-450 mt-1">Global node monitoring, database syncing and network audit logs.</p>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl self-start sm:self-auto">
            <Database className="h-3.5 w-3.5" />
            <span>Node Core: Online</span>
          </div>
        </div>

        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center min-h-[400px]">
            <Loader2 className="h-8 w-8 text-emerald-400 animate-spin" />
            <p className="text-xs text-slate-500 font-mono mt-3">Syncing network metadata...</p>
          </div>
        ) : (
          <div className="space-y-8 animate-fade-in">
            {/* Aggregate Metric Widget cards */}
            <div className="grid sm:grid-cols-4 gap-6">
              {/* Card 1 */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800/40 relative">
                <p className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest">Active Operators</p>
                <div className="flex items-baseline gap-2 mt-1.5">
                  <span className="text-2xl font-extrabold text-white">{stats?.total_users || 0}</span>
                  <span className="text-[10px] text-slate-450 font-mono">registered</span>
                </div>
                <div className="absolute top-4 right-4 text-slate-700">
                  <Users className="h-5 w-5" />
                </div>
              </div>

              {/* Card 2 */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800/40 relative">
                <p className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest">Uploads Today</p>
                <div className="flex items-baseline gap-2 mt-1.5">
                  <span className="text-2xl font-extrabold text-white">{stats?.uploads_today || 0}</span>
                  <span className="text-[10px] text-slate-450 font-mono">scans</span>
                </div>
                <div className="absolute top-4 right-4 text-slate-700">
                  <UploadCloud className="h-5 w-5" />
                </div>
              </div>

              {/* Card 3 */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800/40 relative">
                <p className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest">Global Analyses</p>
                <div className="flex items-baseline gap-2 mt-1.5">
                  <span className="text-2xl font-extrabold text-white">{stats?.total_analyses || 0}</span>
                  <span className="text-[10px] text-slate-450 font-mono">processed</span>
                </div>
                <div className="absolute top-4 right-4 text-slate-700">
                  <Cpu className="h-5 w-5" />
                </div>
              </div>

              {/* Card 4 */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800/40 relative">
                <p className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest">Most Scanned Specimen</p>
                <div className="flex items-baseline gap-2 mt-1.5">
                  <span className="text-lg font-bold text-white truncate max-w-[140px] block">{stats?.most_common_fabric}</span>
                </div>
                <div className="absolute top-4 right-4 text-slate-700">
                  <Award className="h-5 w-5" />
                </div>
              </div>
            </div>

            {/* Charts Grid */}
            <div className="grid lg:grid-cols-2 gap-6">
              {/* User Growth Line Chart */}
              <div className="glass-panel p-6 rounded-3xl border border-slate-800/40 flex flex-col">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-6">User Operator Growth</h3>
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={stats?.user_growth} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <XAxis dataKey="date" stroke="#475569" fontSize={9} className="font-mono" />
                      <YAxis stroke="#475569" fontSize={9} className="font-mono" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#0f172a', 
                          borderColor: 'rgba(6, 182, 212, 0.2)',
                          borderRadius: '12px',
                          color: '#f8fafc',
                          fontSize: '11px'
                        }} 
                      />
                      <Line type="monotone" dataKey="count" name="Users" stroke="#06b6d4" strokeWidth={2.5} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Daily Uploads Bar Chart */}
              <div className="glass-panel p-6 rounded-3xl border border-slate-800/40 flex flex-col">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-6">Daily Scan Traffic</h3>
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats?.uploads_per_day} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <XAxis dataKey="date" stroke="#475569" fontSize={9} className="font-mono" />
                      <YAxis stroke="#475569" fontSize={9} className="font-mono" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#0f172a', 
                          borderColor: 'rgba(16, 185, 129, 0.2)',
                          borderRadius: '12px',
                          color: '#f8fafc',
                          fontSize: '11px'
                        }} 
                      />
                      <Bar dataKey="uploads" name="Scans" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={30} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Audit Logs activities */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-800/40">
              <div className="flex items-center gap-2 mb-6">
                <Activity className="h-4 w-4 text-emerald-450" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Workspace Operations Ledger</h3>
              </div>

              <div className="space-y-4">
                {stats?.recent_activity && stats.recent_activity.length > 0 ? (
                  stats.recent_activity.map((act: any, i: number) => (
                    <div 
                      key={act.id || i}
                      className="p-3.5 rounded-2xl border border-slate-900 bg-slate-950/20 hover:bg-slate-950/40 transition-colors flex items-start justify-between gap-4 text-left text-xs"
                    >
                      <div className="space-y-1">
                        <p className="font-semibold text-white">
                          {act.user} <span className="text-slate-450 font-normal">{act.action}</span>
                        </p>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono">
                          <Calendar className="h-3 w-3" />
                          <span>{act.time ? new Date(act.time).toLocaleString() : 'Just now'}</span>
                        </div>
                      </div>
                      <span className="text-[8px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-900 border border-slate-850 text-slate-450 select-none">
                        AUDITED
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center text-slate-500 font-mono italic">
                    No operations logged.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
