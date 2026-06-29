"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/Sidebar';
import { api } from '@/lib/api';
import { supabase } from '@/lib/supabaseClient';
import { useToast } from '@/components/Toast';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  UploadCloud, 
  Image as ImageIcon, 
  X, 
  Cpu, 
  CheckCircle,
  FileText,
  AlertTriangle,
  ChevronRight,
  RefreshCcw,
  Sparkles,
  Loader2
} from 'lucide-react';

interface LoadingStep {
  label: string;
  subText: string;
  duration: number;
}

const LOADING_STEPS: LoadingStep[] = [
  { label: "Uploading Image", subText: "Saving fabric specimen safely in database", duration: 1500 },
  { label: "Extracting Yarn Frequencies", subText: "Calculating warp/weft ratios using Sobel edge sensors", duration: 1800 },
  { label: "Analyzing Texture Coordinates", subText: "Evaluating standard deviation of surface roughness", duration: 1500 },
  { label: "Segmenting Fault Grids", subText: "Locating localized color blemishes and snags", duration: 1800 },
  { label: "Generating Compliance Report", subText: "Formatting density, weave class, and color lists", duration: 1200 }
];

export default function UploadPage() {
  const router = useRouter();
  const toast = useToast();
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<any>(null);
  
  // File state
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [compressing, setCompressing] = useState(false);

  // Analysis State
  const [analyzing, setAnalyzing] = useState(false);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [progressVal, setProgressVal] = useState(0);
  const [logMessages, setLogMessages] = useState<string[]>([]);

  useEffect(() => {
    setMounted(true);
    const checkAuth = async () => {
      const { data } = await supabase.auth.getSession();
      if (!data?.session) {
        toast.info("Please sign in to access the upload deck.");
        router.push('/auth');
        return;
      }
      setUser(data.session.user);
    };
    checkAuth();
  }, [router, toast]);

  // Image compression utility prior to uploading
  const compressImageFile = (rawFile: File): Promise<File> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          const MAX_BOUND = 1200;
          if (width > height) {
            if (width > MAX_BOUND) {
              height = Math.round((height * MAX_BOUND) / width);
              width = MAX_BOUND;
            }
          } else {
            if (height > MAX_BOUND) {
              width = Math.round((width * MAX_BOUND) / height);
              height = MAX_BOUND;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
          }
          
          canvas.toBlob((blob) => {
            if (blob) {
              const compressed = new File([blob], rawFile.name, {
                type: 'image/jpeg',
                lastModified: Date.now()
              });
              resolve(compressed);
            } else {
              resolve(rawFile);
            }
          }, 'image/jpeg', 0.80); // 80% jpeg compression
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(rawFile);
    });
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;
    const selectedFile = acceptedFiles[0];
    
    setCompressing(true);
    try {
      const compressed = await compressImageFile(selectedFile);
      setFile(compressed);
      
      const fileReader = new FileReader();
      fileReader.onload = () => {
        setPreview(fileReader.result as string);
      };
      fileReader.readAsDataURL(compressed);
      
      toast.success("Image loaded and compressed to optimal scanning sizes.");
    } catch (err) {
      toast.error("Failed to compress selected image.");
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    } finally {
      setCompressing(false);
    }
  }, [toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/png': ['.png'],
      'image/jpeg': ['.jpeg', '.jpg']
    },
    maxFiles: 1
  });

  const handleClear = () => {
    setFile(null);
    setPreview('');
  };

  // Run structured AI scanning loading animation sequences
  const triggerAnalysis = async () => {
    if (!file) return;
    setAnalyzing(true);
    setCurrentStepIdx(0);
    setProgressVal(0);
    setLogMessages(["[SYSTEM] Readying optical sensor components..."]);

    try {
      // 1. Initiate backend upload
      const uploadRes = await api.uploadFabric(file, user?.id);
      if (!uploadRes.upload_id) {
        throw new Error("No upload token returned by services");
      }

      // 2. Play out step animations incrementally
      for (let i = 0; i < LOADING_STEPS.length; i++) {
        setCurrentStepIdx(i);
        const step = LOADING_STEPS[i];
        
        // Add log entry
        setLogMessages(prev => [
          ...prev,
          `[SCANNER] Starting subtask: ${step.label.toUpperCase()}`,
          `[SCANNER] Details: ${step.subText}`
        ]);

        // Simulating fine-grained progress ticker during each step
        const ticks = 10;
        const tickDelay = step.duration / ticks;
        for (let j = 0; j < ticks; j++) {
          await new Promise(r => setTimeout(r, tickDelay));
          const stepBase = (i / LOADING_STEPS.length) * 100;
          const stepVal = (1 / LOADING_STEPS.length) * 100 * (j / ticks);
          setProgressVal(Math.round(stepBase + stepVal));
        }
      }

      // 3. Initiate analysis execution
      const analysisRes = await api.analyzeFabric(uploadRes.upload_id, user?.id);
      setProgressVal(100);
      setLogMessages(prev => [...prev, "[SYSTEM] Analysis complete. Redirecting to reports..."]);
      await new Promise(r => setTimeout(r, 600));

      toast.success("Fabric analysis completed successfully.");
      router.push(`/results/${analysisRes.id}`);

    } catch (err: any) {
      toast.error(err.message || "Quality analysis failed. Please verify files and try again.");
      setAnalyzing(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#060b13] text-slate-100">
      <Sidebar />
      
      <main className="flex-1 flex flex-col p-6 lg:p-10 justify-center max-w-7xl mx-auto w-full">
        <AnimatePresence mode="wait">
          {!analyzing ? (
            <motion.div 
              key="upload-pane"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="w-full max-w-3xl mx-auto space-y-8 text-left"
            >
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-white">Fabric Image Scanner</h1>
                <p className="text-xs text-slate-450 mt-1">Upload a micro-photograph of your textile specimen to calculate thread counts and isolate weave defects.</p>
              </div>

              {/* Drag Zone and Preview */}
              {!preview ? (
                <div 
                  {...getRootProps()} 
                  className={`border-2 border-dashed rounded-3xl p-12 text-center cursor-pointer transition-all ${
                    isDragActive 
                      ? 'border-emerald-400 bg-emerald-500/5' 
                      : 'border-slate-800 hover:border-slate-750 bg-slate-950/20'
                  }`}
                >
                  <input {...getInputProps()} />
                  <div className="flex flex-col items-center gap-4">
                    <div className="h-14 w-14 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400">
                      {compressing ? (
                        <RefreshCcw className="h-6 w-6 animate-spin text-emerald-400" />
                      ) : (
                        <UploadCloud className="h-6 w-6 text-emerald-400" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {isDragActive ? "Drop the fabric image here" : "Drag & drop fabric specimen"}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">Supports PNG, JPG, or JPEG formats up to 10MB</p>
                    </div>
                    <div className="flex gap-2 text-[10px] font-mono bg-slate-900/60 border border-slate-850 px-3 py-1.5 rounded-lg text-slate-450 mt-2">
                      <Sparkles className="h-3 w-3 text-emerald-400" />
                      <span>Optimized via client canvas compression</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="glass-panel p-6 rounded-3xl border border-slate-800/60 space-y-6 relative">
                  <button 
                    onClick={handleClear}
                    className="absolute top-4 right-4 p-2 rounded-xl bg-slate-950 border border-slate-850 text-slate-400 hover:text-white transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>

                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Specimen Selected</h3>
                  
                  <div className="relative aspect-video max-h-[350px] w-full rounded-2xl overflow-hidden border border-slate-800 bg-black flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={preview} 
                      alt="Fabric preview" 
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950 border border-slate-900 text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                      <ImageIcon className="h-4 w-4 text-emerald-400" />
                      <span className="font-semibold text-white max-w-[200px] truncate">{file?.name}</span>
                    </div>
                    <span className="font-mono bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-[10px]">
                      {(file ? file.size / (1024 * 1024) : 0).toFixed(2)} MB
                    </span>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button 
                      onClick={handleClear}
                      className="text-xs font-semibold text-slate-300 hover:text-white border border-slate-800 bg-slate-900/50 hover:bg-slate-900 px-5 py-3 rounded-xl transition-all"
                    >
                      Clear Selection
                    </button>
                    <button 
                      onClick={triggerAnalysis}
                      className="flex items-center gap-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 px-6 py-3 rounded-xl transition-all shadow-[0_0_20px_rgba(52,211,153,0.3)]"
                    >
                      <Cpu className="h-4 w-4" />
                      <span>Analyze Fabric</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            /* AI LOADING SCREEN PANEL */
            <motion.div 
              key="loading-pane"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-xl mx-auto space-y-8 text-center"
            >
              {/* Spinning CPU Radar */}
              <div className="relative h-24 w-24 mx-auto flex items-center justify-center rounded-3xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shadow-[0_0_40px_rgba(16,185,129,0.15)] overflow-hidden">
                <Cpu className="h-10 w-10 animate-spin text-glow-emerald" style={{ animationDuration: '6s' }} />
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-500/20 to-transparent pointer-events-none animate-pulse" />
              </div>

              <div className="space-y-2">
                <h2 className="text-xl font-bold tracking-tight text-white font-sans">Executing Fabric Diagnostics</h2>
                <p className="text-xs text-slate-500 font-mono">NEURAL COMPUTER VISION CLOUD PIPELINE v1.2</p>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5 text-left">
                <div className="flex justify-between text-[10px] font-mono font-semibold uppercase text-slate-400">
                  <span>Engine Diagnostic Progress</span>
                  <span>{progressVal}%</span>
                </div>
                <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                  <motion.div 
                    className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400"
                    style={{ width: `${progressVal}%` }}
                    transition={{ ease: "easeOut" }}
                  />
                </div>
              </div>

              {/* Pipeline Steps Tracker */}
              <div className="glass-panel p-6 rounded-3xl border border-slate-800/60 space-y-4 text-left">
                {LOADING_STEPS.map((step, idx) => {
                  const isActive = currentStepIdx === idx;
                  const isCompleted = currentStepIdx > idx;
                  
                  return (
                    <div 
                      key={step.label} 
                      className={`flex items-start gap-4 p-2.5 rounded-xl border transition-all duration-300 ${
                        isActive 
                          ? 'border-emerald-500/20 bg-emerald-500/5 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.05)]' 
                          : isCompleted
                          ? 'border-slate-850 text-slate-350 opacity-60'
                          : 'border-transparent text-slate-600 opacity-30'
                      }`}
                    >
                      <div className="flex-shrink-0 mt-0.5">
                        {isCompleted ? (
                          <CheckCircle className="h-5 w-5 text-emerald-400" />
                        ) : isActive ? (
                          <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                          <div className="h-5 w-5 rounded-full border border-slate-700" />
                        )}
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-white">{step.label}</h4>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">{step.subText}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Scanning log terminal box */}
              <div className="bg-black/80 border border-slate-850 p-4 rounded-2xl h-32 overflow-y-auto text-left text-[9px] font-mono text-emerald-500 space-y-1 select-none">
                {logMessages.map((log, i) => (
                  <div key={i} className="leading-relaxed">{log}</div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
