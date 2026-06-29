"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, Cpu } from 'lucide-react';
import { motion } from 'framer-motion';

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="relative min-h-screen bg-[#060b13] bg-grid-cyber text-slate-100 flex flex-col justify-center items-center px-6">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-emerald-500/5 blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md text-center space-y-6 relative">
        {/* Animated Icon */}
        <motion.div 
          animate={{ rotate: [0, 360] }}
          transition={{ repeat: Infinity, duration: 25, ease: "linear" }}
          className="h-16 w-16 mx-auto bg-slate-900 border border-slate-800 rounded-3xl flex items-center justify-center text-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.1)]"
        >
          <AlertCircle className="h-7 w-7" />
        </motion.div>

        {/* Text Details */}
        <div className="space-y-2">
          <h2 className="text-sm font-mono font-bold text-rose-500 uppercase tracking-widest">
            ERROR_CODE: 404_NOT_FOUND
          </h2>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Specimen Route Missing
          </h1>
          <p className="text-xs text-slate-450 leading-relaxed max-w-xs mx-auto">
            The database address or frontend coordinate you requested does not exist on the ThreadCounty node network.
          </p>
        </div>

        {/* CTA */}
        <div className="pt-4 flex justify-center">
          <button 
            onClick={() => router.push('/')}
            className="flex items-center gap-2 text-xs font-semibold text-slate-955 bg-emerald-400 hover:bg-emerald-300 px-6 py-3 rounded-xl transition-all shadow-[0_0_15px_rgba(52,211,153,0.2)] hover:shadow-[0_0_20px_rgba(52,211,153,0.35)]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Platform</span>
          </button>
        </div>
      </div>
    </div>
  );
}
