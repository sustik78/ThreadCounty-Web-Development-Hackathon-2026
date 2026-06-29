"use client";

import React, { useEffect, useState } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { api } from '@/lib/api';
import { supabase } from '@/lib/supabaseClient';
import { useToast } from '@/components/Toast';
import { 
  BarChart, 
  AreaChart, 
  Area, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { 
  UploadCloud, 
  Award, 
  FileSpreadsheet, 
  Activity, 
  Loader2,
  ChevronRight,
  TrendingUp
} from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
  const router = useRouter();
  const toast = useToast();
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    setMounted(true);
    
    const checkAuthAndFetch = async () => {
      const { data } = await supabase.auth.getSession();
      if (!data?.session) {
        toast.info("Please sign in to access the workspace");
        router.push('/auth');
        return;
      }
      
      setUser(data.session.user);
      
      try {
        const dashboardStats = await api.getDashboardStats(data.session.user.id);
        setStats(dashboardStats);
      } catch (err: any) {
        toast.error("Could not retrieve dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };
    
    checkAuthAndFetch();
  }, [router, toast]);

  const handleExportCSV = () => {
    if (!stats || !stats.recent_uploads || stats.recent_uploads.length === 0) {
      toast.error("No analysis logs available to export.");
      return;
    }
    
    // Create CSV content
    const headers = ["ID", "File Name", "Created At", "Status", "Fabric Type", "Confidence %"];
    const rows = stats.recent_uploads.map((u: any) => [
      u.id,
      `"${u.file_name}"`,
      u.created_at,
      u.status,
      u.fabric,
      u.confidence
    ]);
    
    const csvContent = [headers.join(","), ...rows.map((r: any) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `threadcounty_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success("CSV report file downloaded successfully.");
  };

  if (!mounted) return null;

  const COLORS = ['#10b981', '#06b6d4', '#3b82f6', '#f59e0b', '#ef4444'];

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#060b13] text-slate-100">
      <Sidebar />
      
      <main className="flex-1 flex flex-col p-6 lg:p-10 overflow-y-auto max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Workspace Dashboard</h1>
            <p className="text-xs text-slate-450 mt-1">Hello, {user?.full_name || 'Operator'}. Welcome back to your quality assessment desk.</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleExportCSV}
              className="flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-900 border border-slate-800 hover:border-slate-700 px-4 py-2.5 rounded-xl transition-all"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
              <span>Export CSV Logs</span>
            </button>
            <button 
              onClick={() => router.push('/upload')}
              className="flex items-center gap-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 px-4 py-2.5 rounded-xl transition-all shadow-[0_0_15px_rgba(52,211,153,0.2)] hover:shadow-[0_0_20px_rgba(52,211,153,0.35)]"
            >
              <UploadCloud className="h-4 w-4" />
              <span>Analyze Specimen</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center min-h-[400px]">
            <Loader2 className="h-8 w-8 text-emerald-400 animate-spin" />
            <p className="text-xs text-slate-500 font-mono mt-3">Compiling dashboard widgets...</p>
          </div>
        ) : (
          <div className="space-y-8 animate-fade-in">
            {/* Widget Cards */}
            <div className="grid sm:grid-cols-3 gap-6">
              {/* Card 1 */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-800/40 relative overflow-hidden">
                <div className="absolute top-1/2 right-4 -translate-y-1/2 opacity-[0.02] pointer-events-none">
                  <UploadCloud className="h-28 w-28 text-white" />
                </div>
                <p className="text-[10px] font-mono font-bold text-slate-450 uppercase tracking-widest">Total Uploads</p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-3xl font-extrabold text-white">{stats?.total_uploads || 0}</span>
                  <span className="text-[10px] text-emerald-400 font-mono font-medium">Scans initiated</span>
                </div>
              </div>
              
              {/* Card 2 */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-800/40 relative overflow-hidden">
                <div className="absolute top-1/2 right-4 -translate-y-1/2 opacity-[0.02] pointer-events-none">
                  <Activity className="h-28 w-28 text-white" />
                </div>
                <p className="text-[10px] font-mono font-bold text-slate-450 uppercase tracking-widest">Completed Analyses</p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-3xl font-extrabold text-white">{stats?.analyses_completed || 0}</span>
                  <span className="text-[10px] text-emerald-400 font-mono font-medium">100% processed</span>
                </div>
              </div>
              
              {/* Card 3 */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-800/40 relative overflow-hidden">
                <div className="absolute top-1/2 right-4 -translate-y-1/2 opacity-[0.02] pointer-events-none">
                  <Award className="h-28 w-28 text-white" />
                </div>
                <p className="text-[10px] font-mono font-bold text-slate-450 uppercase tracking-widest">Average Confidence</p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-3xl font-extrabold text-white">{stats?.average_confidence || 0}%</span>
                  <span className="text-[10px] text-emerald-400 font-mono font-medium">Neural score</span>
                </div>
              </div>
            </div>

            {/* Charts Grid */}
            <div className="grid lg:grid-cols-12 gap-6">
              {/* Activity area Chart */}
              <div className="lg:col-span-8 glass-panel p-6 rounded-3xl border border-slate-800/40 flex flex-col">
                <div className="flex items-center gap-2 mb-6">
                  <TrendingUp className="h-4 w-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Upload Trends (Last 7 Days)</h3>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats?.upload_trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="areaGlow" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="date" stroke="#475569" fontSize={9} className="font-mono" />
                      <YAxis stroke="#475569" fontSize={9} className="font-mono" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#0f172a', 
                          borderColor: 'rgba(52, 211, 153, 0.2)',
                          borderRadius: '12px',
                          color: '#f8fafc',
                          fontSize: '11px'
                        }} 
                      />
                      <Area type="monotone" dataKey="count" name="Uploads" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#areaGlow)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Fabric Distribution Pie Chart */}
              <div className="lg:col-span-4 glass-panel p-6 rounded-3xl border border-slate-800/40 flex flex-col">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-6">Fabric Distribution</h3>
                <div className="h-56 w-full relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats?.fabric_distribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {stats?.fabric_distribution.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ 
                          backgroundColor: '#0f172a', 
                          borderColor: 'rgba(52, 211, 153, 0.2)',
                          borderRadius: '12px',
                          color: '#f8fafc',
                          fontSize: '11px'
                        }} 
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  {stats?.fabric_distribution[0]?.name === 'None' && (
                    <div className="absolute inset-0 flex items-center justify-center text-slate-500 text-xs font-mono">
                      No data loaded
                    </div>
                  )}
                </div>
                {/* Labels legend */}
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 justify-center mt-2 text-[10px] font-mono text-slate-400">
                  {stats?.fabric_distribution.map((entry: any, index: number) => (
                    <div key={entry.name} className="flex items-center gap-1.5">
                      <div className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                      <span>{entry.name}: {entry.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Uploads Table */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-800/40">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Recent Upload Logs</h3>
                <button 
                  onClick={() => router.push('/history')}
                  className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 hover:underline"
                >
                  <span>View Full History</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-900 text-slate-500 font-mono font-bold uppercase tracking-wider">
                      <th className="py-3 px-4">Specimen File</th>
                      <th className="py-3 px-4">Uploaded At</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Fabric</th>
                      <th className="py-3 px-4">Neural Conf.</th>
                      <th className="py-3 px-4 text-right">Report Card</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats?.recent_uploads && stats.recent_uploads.length > 0 ? (
                      stats.recent_uploads.map((u: any) => (
                        <tr key={u.id} className="border-b border-slate-900/60 hover:bg-slate-900/30 transition-colors">
                          <td className="py-3.5 px-4 font-medium text-white truncate max-w-[200px]">{u.file_name}</td>
                          <td className="py-3.5 px-4 text-slate-400 font-mono">{u.created_at.slice(0, 16).replace('T', ' ')}</td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono border ${
                              u.status === 'completed' 
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                : u.status === 'processing'
                                ? 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400'
                                : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                            }`}>
                              {u.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-200">{u.fabric}</td>
                          <td className="py-3.5 px-4 font-mono text-slate-350">{u.confidence}%</td>
                          <td className="py-3.5 px-4 text-right">
                            {u.status === 'completed' ? (
                              <button 
                                onClick={() => router.push(`/results/${u.id}`)}
                                className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 hover:underline"
                              >
                                View Report
                              </button>
                            ) : (
                              <span className="text-[10px] text-slate-500 italic">Processing...</span>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-500 font-mono italic">
                          No specimen reports created yet. Start by scanning a fabric sample!
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
