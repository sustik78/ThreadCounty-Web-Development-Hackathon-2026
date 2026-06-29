"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/Sidebar';
import { api, AnalysisResult } from '@/lib/api';
import { supabase } from '@/lib/supabaseClient';
import { useToast } from '@/components/Toast';
import { 
  Search, 
  Trash2, 
  ExternalLink, 
  FileSpreadsheet, 
  ChevronLeft, 
  ChevronRight, 
  Loader2,
  Database,
  Calendar,
  AlertTriangle
} from 'lucide-react';

export default function HistoryPage() {
  const router = useRouter();
  const toast = useToast();
  
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [user, setUser] = useState<any>(null);

  // Filter & pagination states
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const limit = 8;

  const fetchHistoryData = async (uid: string, pageNum: number, searchVal: string) => {
    setLoading(true);
    try {
      const res = await api.getHistory(uid, pageNum, limit, searchVal);
      setHistory(res.data);
      setTotalItems(res.total);
    } catch (err: any) {
      toast.error("Failed to retrieve analysis records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    const checkAuthAndFetch = async () => {
      const { data } = await supabase.auth.getSession();
      if (!data?.session) {
        toast.info("Please sign in to view historical reports");
        router.push('/auth');
        return;
      }
      setUser(data.session.user);
      fetchHistoryData(data.session.user.id, 1, '');
    };
    checkAuthAndFetch();
  }, [router, toast]);

  // Handle Search Input Change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearch(val);
    setPage(1);
    if (user) {
      fetchHistoryData(user.id, 1, val);
    }
  };

  // Handle Page navigation
  const handlePageChange = (direction: 'prev' | 'next') => {
    const newPage = direction === 'prev' ? Math.max(1, page - 1) : page + 1;
    setPage(newPage);
    if (user) {
      fetchHistoryData(user.id, newPage, search);
    }
  };

  // Handle delete history item
  const handleDelete = async (id: string, fileName: string) => {
    if (!confirm(`Are you sure you want to delete report '${fileName}'?`)) return;
    
    try {
      const success = await api.deleteHistoryItem(id, user?.id);
      if (success) {
        toast.success(`Report for '${fileName}' deleted successfully.`);
        // Re-fetch current state
        fetchHistoryData(user.id, page, search);
      } else {
        toast.error("Failed to delete the report.");
      }
    } catch (err: any) {
      toast.error("An error occurred while deleting the report.");
    }
  };

  // Export CSV of complete list
  const handleExportCSV = async () => {
    try {
      // Get all history elements (without pagination limit)
      const res = await api.getHistory(user?.id, 1, 1000, '');
      if (res.data.length === 0) {
        toast.info("No report records found to export.");
        return;
      }

      const headers = ["ID", "File Name", "Created At", "Fabric Classification", "Pattern Weave", "Confidence %", "Quality Score %", "Defects isolated"];
      const rows = res.data.map(u => [
        u.id,
        `"${u.file_name}"`,
        u.created_at,
        u.fabric || 'Unknown',
        u.weave || 'Unknown',
        u.confidence || 0,
        u.quality_score || 0,
        u.defects ? u.defects.length : 0
      ]);

      const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `threadcounty_compliance_history_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("CSV export dispatched successfully.");
    } catch (err) {
      toast.error("Could not export history logs.");
    }
  };

  if (!mounted) return null;

  const totalPages = Math.ceil(totalItems / limit) || 1;

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#060b13] text-slate-100">
      <Sidebar />
      
      <main className="flex-1 flex flex-col p-6 lg:p-10 overflow-y-auto max-w-7xl mx-auto w-full">
        {/* Title and stats bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Fabric Specimen History</h1>
            <p className="text-xs text-slate-450 mt-1">Review historical neural scan cards and print compliance reports.</p>
          </div>
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-900 border border-slate-800 hover:border-slate-700 px-4 py-2.5 rounded-xl transition-all self-start sm:self-auto"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
            <span>Export CSV Sheet</span>
          </button>
        </div>

        {/* Filter controls */}
        <div className="glass-panel p-4 rounded-2xl border border-slate-800/40 mb-6 flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full sm:flex-1">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search by file name or fabric (e.g. Cotton, Wool)..." 
              value={search}
              onChange={handleSearchChange}
              className="bg-slate-950/60 border border-slate-900 w-full pl-10 pr-4 py-3 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500/40 placeholder:text-slate-650"
            />
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500 bg-slate-900/40 border border-slate-900 px-3 py-2 rounded-xl self-stretch justify-center">
            <Database className="h-3.5 w-3.5 text-emerald-400" />
            <span>Aggregated Records: {totalItems}</span>
          </div>
        </div>

        {/* History Table */}
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center min-h-[300px]">
            <Loader2 className="h-8 w-8 text-emerald-400 animate-spin" />
            <p className="text-xs text-slate-500 font-mono mt-3">Fetching speciment lists...</p>
          </div>
        ) : (
          <div className="glass-panel rounded-3xl border border-slate-800/60 overflow-hidden flex flex-col justify-between flex-grow">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-900 text-slate-500 font-mono font-bold uppercase tracking-wider bg-slate-950/20">
                    <th className="py-4 px-5">Fabric Image</th>
                    <th className="py-4 px-5">File Details</th>
                    <th className="py-4 px-5">Scan Date</th>
                    <th className="py-4 px-5">Type / Weave</th>
                    <th className="py-4 px-5">Confidence</th>
                    <th className="py-4 px-5">Anomalies</th>
                    <th className="py-4 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/60">
                  {history.length > 0 ? (
                    history.map((h) => (
                      <tr key={h.id} className="hover:bg-slate-900/20 transition-colors">
                        <td className="py-3.5 px-5">
                          <div className="h-11 w-16 rounded-lg overflow-hidden border border-slate-850 bg-black flex items-center justify-center">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img 
                              src={h.storage_path} 
                              alt="Fabric sample" 
                              className="h-full w-full object-cover"
                            />
                          </div>
                        </td>
                        <td className="py-3.5 px-5 max-w-[180px]">
                          <p className="font-semibold text-white truncate" title={h.file_name}>{h.file_name}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">{(h.file_size / (1024 * 1024)).toFixed(2)} MB</p>
                        </td>
                        <td className="py-3.5 px-5 text-slate-400 font-mono">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-3 w-3 text-slate-650" />
                            <span>{new Date(h.created_at).toLocaleDateString()}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-5">
                          <p className="font-medium text-white">{h.fabric}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5 font-mono">{h.weave}</p>
                        </td>
                        <td className="py-3.5 px-5 font-mono text-slate-200">{h.confidence}%</td>
                        <td className="py-3.5 px-5">
                          {h.defects_count && h.defects_count > 0 ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-mono border border-rose-500/20 bg-rose-500/10 text-rose-400">
                              <AlertTriangle className="h-3 w-3 text-rose-550" />
                              <span>{h.defects_count} defects</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-mono border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                              <span>Clear</span>
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-5 text-right space-x-1">
                          <button 
                            onClick={() => router.push(`/results/${h.id}`)}
                            className="inline-flex items-center gap-1 p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-emerald-400 hover:border-emerald-500/20 transition-all font-semibold"
                            title="View report details"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </button>
                          <button 
                            onClick={() => handleDelete(h.id, h.file_name)}
                            className="inline-flex items-center gap-1 p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/20 transition-all font-semibold"
                            title="Delete record file"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-500 font-mono italic">
                        {search ? "No matching records found." : "No analysis history found. Run your first scan inside the upload tab!"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between p-4 border-t border-slate-900 bg-slate-950/20">
                <span className="text-[10px] font-mono text-slate-500">
                  Page {page} of {totalPages}
                </span>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handlePageChange('prev')}
                    disabled={page === 1}
                    className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 disabled:opacity-30 disabled:hover:bg-slate-900 hover:bg-slate-800 text-slate-350 transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => handlePageChange('next')}
                    disabled={page === totalPages}
                    className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 disabled:opacity-30 disabled:hover:bg-slate-900 hover:bg-slate-800 text-slate-350 transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
