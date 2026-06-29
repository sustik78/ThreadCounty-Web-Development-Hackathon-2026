"use client";

import React, { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/Sidebar';
import { api, AnalysisResult } from '@/lib/api';
import { useToast } from '@/components/Toast';
import { 
  Award, 
  AlertTriangle, 
  Download, 
  ArrowLeft, 
  Layers, 
  Scissors, 
  Printer, 
  Copy, 
  Cpu, 
  CheckCircle,
  HelpCircle,
  RefreshCcw,
  Loader2
} from 'lucide-react';
import { motion } from 'framer-motion';

interface ResultsPageProps {
  params: Promise<{ id: string }>;
}

export default function ResultsPage({ params }: ResultsPageProps) {
  const router = useRouter();
  const toast = useToast();
  const resolvedParams = use(params);
  const id = resolvedParams.id;

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AnalysisResult | null>(null);
  const [copiedColor, setCopiedColor] = useState<string | null>(null);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const result = await api.getHistoryItem(id);
        setData(result);
      } catch (err: any) {
        toast.error("Failed to retrieve analysis report details.");
        router.push('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [id, router, toast]);

  const handleCopyColor = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedColor(hex);
    toast.success(`Color ${hex} copied to clipboard.`);
    setTimeout(() => setCopiedColor(null), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex flex-col md:flex-row min-h-screen bg-[#060b13] text-slate-100">
        <Sidebar />
        <div className="flex-1 flex flex-col items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 text-emerald-400 animate-spin" />
          <p className="text-xs text-slate-500 font-mono mt-3">Retrieving optical telemetry reports...</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#060b13] text-slate-100">
      {/* Hide sidebar when printing */}
      <div className="print:hidden">
        <Sidebar />
      </div>

      <main className="flex-1 flex flex-col p-6 lg:p-10 overflow-y-auto max-w-7xl mx-auto w-full print:p-0 print:max-w-full">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 print:hidden">
          <button 
            onClick={() => router.push('/history')}
            className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors self-start"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to History</span>
          </button>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={handlePrint}
              className="flex items-center gap-2 text-xs font-semibold text-slate-355 hover:text-white bg-slate-900 border border-slate-800 hover:border-slate-700 px-4 py-2.5 rounded-xl transition-all"
            >
              <Printer className="h-4 w-4" />
              <span>Print Compliance Certificate</span>
            </button>
          </div>
        </div>

        {/* PRINT CERTIFICATE HEADER */}
        <div className="hidden print:flex flex-col items-center border-b-2 border-slate-800 pb-6 mb-6 text-center text-slate-900 bg-white p-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-9 w-9 bg-slate-950 flex items-center justify-center text-emerald-400 rounded-xl">
              <Cpu className="h-5 w-5" />
            </div>
            <span className="font-bold text-lg text-slate-950">ThreadCounty AI Labs</span>
          </div>
          <h2 className="text-xl font-extrabold uppercase tracking-widest text-slate-950">Textile Compliance Certificate</h2>
          <p className="text-[10px] font-mono text-slate-500 mt-1">Generated: {new Date(data.created_at).toLocaleString()}</p>
        </div>

        {/* Main Grid content */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Specimen Visualizer Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="glass-panel p-6 rounded-3xl border border-slate-800/60 print:border-none print:p-0">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-4 print:text-slate-950 print:mb-2">
                Specimen Analysis Grid
              </h3>
              
              {/* Image Frame with Defect Overlay Absolute boxes */}
              <div className="relative aspect-video max-h-[400px] w-full rounded-2xl overflow-hidden border border-slate-850 bg-black flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={data.storage_path} 
                  alt="Fabric Specimen" 
                  className="max-h-full max-w-full object-contain"
                />

                {/* Overlaid bounding boxes for defects */}
                {data.defects && data.defects.map((def) => (
                  <div 
                    key={def.id}
                    className={`absolute border-2 border-dashed transition-all group cursor-pointer ${
                      def.severity === 'Critical' 
                        ? 'border-rose-500 bg-rose-500/10' 
                        : 'border-amber-400 bg-amber-400/10'
                    }`}
                    style={{
                      left: `${def.x}%`,
                      top: `${def.y}%`,
                      width: `${def.width}%`,
                      height: `${def.height}%`
                    }}
                  >
                    {/* Bounding box hover panel */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2.5 rounded-xl border border-slate-800 bg-slate-950/95 text-[10px] font-sans text-slate-100 opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-10 shadow-2xl flex flex-col gap-1 text-left leading-normal">
                      <div className="flex items-center justify-between">
                        <span className={`font-mono text-[8px] font-bold px-1.5 py-0.5 rounded ${
                          def.severity === 'Critical' ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-400/20 text-amber-300'
                        }`}>
                          {def.severity} Blemish
                        </span>
                        <span className="text-slate-500">[{def.x}%, {def.y}%]</span>
                      </div>
                      <p className="text-white font-medium">{def.type}</p>
                      <p className="text-slate-400 text-[9px]">{def.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Informational overlay label */}
              {data.defects && data.defects.length > 0 && (
                <div className="flex items-center gap-2 mt-4 text-[10px] text-slate-450 border border-slate-900 bg-slate-950/40 p-3 rounded-xl print:text-slate-600">
                  <AlertTriangle className="h-4 w-4 text-rose-500 animate-pulse flex-shrink-0" />
                  <span>Hover over bounding box overlays in the analysis grid to inspect isolated blemishes.</span>
                </div>
              )}
            </div>

            {/* AI Summary and recommendations */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-800/60 print:bg-white print:text-slate-900 print:p-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-4 print:text-slate-950 print:mb-1">
                Evaluation Summary
              </h3>
              <p className="text-xs text-slate-350 leading-relaxed print:text-slate-700">{data.summary}</p>
              
              <div className="h-px bg-slate-900 my-4 print:bg-slate-200" />
              
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono mb-2 print:text-slate-950">
                Recommended Applications
              </h4>
              <p className="text-xs text-slate-350 leading-relaxed print:text-slate-700">{data.recommendation}</p>
            </div>
          </div>

          {/* Report Metrics Column */}
          <div className="lg:col-span-6 space-y-6">
            {/* Compliance Badge card */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-800/60 bg-gradient-to-r from-slate-950/60 to-emerald-950/10 flex items-center justify-between print:bg-white print:text-slate-900 print:p-4">
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-emerald-400 uppercase tracking-widest font-bold">Neural Rating</span>
                <h3 className="text-2xl font-extrabold text-white print:text-slate-950">{data.fabric}</h3>
                <p className="text-[10px] text-slate-500 font-mono">Tested quality: {data.weave}</p>
              </div>
              <div className="text-right">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono text-lg font-bold shadow-[0_0_15px_rgba(16,185,129,0.1)] print:border-emerald-600 print:text-emerald-700">
                  {data.quality_score}
                </div>
                <p className="text-[9px] text-slate-500 font-mono mt-1">Quality Index</p>
              </div>
            </div>

            {/* Neural Parameters */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-800/60 space-y-5 print:bg-white print:text-slate-900 print:p-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono print:text-slate-950">
                Diagnostic Parameters
              </h3>
              
              {/* Confidence Attribute */}
              <div className="space-y-1.5 text-left">
                <div className="flex justify-between text-[10px] font-mono text-slate-400 print:text-slate-600">
                  <span>Image classification confidence</span>
                  <span className="font-bold text-white print:text-slate-950">{data.confidence}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-850 print:bg-slate-200">
                  <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${data.confidence}%` }} />
                </div>
              </div>

              {/* Quality score Attribute */}
              <div className="space-y-1.5 text-left">
                <div className="flex justify-between text-[10px] font-mono text-slate-400 print:text-slate-600">
                  <span>Surface Uniformity index</span>
                  <span className="font-bold text-white print:text-slate-950">{data.quality_score}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-850 print:bg-slate-200">
                  <div className="h-full bg-cyan-400 rounded-full" style={{ width: `${data.quality_score}%` }} />
                </div>
              </div>

              {/* Structural stats list */}
              <div className="grid grid-cols-2 gap-4 pt-2 text-xs">
                <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-900 text-left print:bg-slate-50">
                  <span className="text-[9px] font-mono text-slate-500 uppercase">Estimated Thread Density</span>
                  <p className="text-sm font-bold text-white mt-1 print:text-slate-950">{data.thread_count} TPI</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-900 text-left print:bg-slate-50">
                  <span className="text-[9px] font-mono text-slate-500 uppercase">Texture Roughness</span>
                  <p className="text-sm font-bold text-white mt-1 print:text-slate-950 truncate">{data.texture}</p>
                </div>
              </div>
            </div>

            {/* Extracted Colors Palette */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-800/60 space-y-4 print:bg-white print:text-slate-900 print:p-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono print:text-slate-950">
                Extracted Batched Color Palette
              </h3>
              
              <div className="grid grid-cols-5 gap-3">
                {data.color_palette && data.color_palette.map((hex) => (
                  <button 
                    key={hex}
                    onClick={() => handleCopyColor(hex)}
                    className="flex flex-col items-center gap-1.5 group focus:outline-none"
                    title="Click to copy color hex code"
                  >
                    <div 
                      className="h-10 w-full rounded-xl border border-slate-800 shadow transition-transform group-hover:scale-105"
                      style={{ backgroundColor: hex }}
                    />
                    <span className="text-[9px] font-mono text-slate-550 group-hover:text-white flex items-center gap-1 transition-colors print:text-slate-600">
                      {hex}
                      {copiedColor === hex ? (
                        <CheckCircle className="h-2.5 w-2.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-2.5 w-2.5 text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                      )}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Defects listing */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-800/60 space-y-4 print:bg-white print:text-slate-900 print:p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono print:text-slate-950">
                  Surface Defects isolated
                </h3>
                <span className="text-xs font-mono px-2 py-0.5 rounded border border-slate-800 bg-slate-900 text-slate-400 print:bg-slate-100 print:text-slate-700">
                  Count: {data.defects ? data.defects.length : 0}
                </span>
              </div>

              <div className="space-y-3">
                {data.defects && data.defects.length > 0 ? (
                  data.defects.map((def) => (
                    <div 
                      key={def.id} 
                      className={`p-3.5 rounded-2xl border flex items-start gap-3 text-left ${
                        def.severity === 'Critical' 
                          ? 'border-rose-500/20 bg-rose-500/5 text-slate-200' 
                          : 'border-amber-400/20 bg-amber-400/5 text-slate-200'
                      }`}
                    >
                      <AlertTriangle className={`h-4 w-4 mt-0.5 ${def.severity === 'Critical' ? 'text-rose-500' : 'text-amber-400'}`} />
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white print:text-slate-950">{def.type}</span>
                          <span className={`text-[8px] font-mono font-bold px-1.5 rounded uppercase ${
                            def.severity === 'Critical' ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-400/20 text-amber-300'
                          }`}>
                            {def.severity}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-450 leading-relaxed print:text-slate-650">{def.description}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-4 border border-dashed border-slate-850 rounded-2xl flex items-center justify-center gap-2 text-xs text-slate-500 font-mono italic print:text-slate-600">
                    <CheckCircle className="h-4 w-4 text-emerald-450" />
                    <span>No structural yarn anomalies isolated on sample.</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* PRINT SIGNATURE BLOCK */}
        <div className="hidden print:grid grid-cols-2 gap-12 mt-16 pt-12 border-t border-slate-200 text-xs text-slate-900 bg-white">
          <div className="text-left space-y-4">
            <p className="font-semibold">OPERATOR LOG DETAILS:</p>
            <div className="space-y-1 font-mono text-[10px] text-slate-600">
              <p>Specimen ID: {data.id}</p>
              <p>Filename: {data.file_name}</p>
              <p>Classification: {data.fabric} ({data.weave})</p>
            </div>
          </div>
          <div className="text-right flex flex-col justify-end space-y-1">
            <div className="h-10 border-b border-slate-400 w-48 ml-auto" />
            <p className="font-semibold">AUTHORIZED SIGNATORY</p>
            <p className="text-[9px] text-slate-500">ThreadCounty Diagnostics Quality Shield</p>
          </div>
        </div>
      </main>
    </div>
  );
}
