"use client";

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Cpu, 
  Layers, 
  Eye, 
  FileCheck, 
  BarChart3, 
  Zap, 
  ChevronRight, 
  Search, 
  ArrowRight,
  Sparkles,
  GitBranch,
  ShieldCheck
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function LandingPage() {
  const router = useRouter();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  } as const;

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } }
  } as const;

  return (
    <div className="relative min-h-screen bg-[#060b13] bg-grid-cyber text-slate-100 flex flex-col">
      {/* Background glowing effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none" />

      {/* NAVBAR */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-800/40 bg-slate-950/60 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Cpu className="h-4 w-4" />
            </div>
            <span className="font-bold text-md tracking-tight text-white font-sans text-glow-emerald">
              Thread<span className="text-emerald-400">County</span>
            </span>
          </div>
          
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">
            <a href="#features" className="hover:text-slate-100 transition-colors">Features</a>
            <a href="#workflow" className="hover:text-slate-100 transition-colors">How It Works</a>
            <a href="#benefits" className="hover:text-slate-100 transition-colors">Benefits</a>
            <a href="#tech" className="hover:text-slate-100 transition-colors">Technology</a>
          </nav>

          <div className="flex items-center gap-4">
            <Link 
              href="/auth" 
              className="text-xs font-semibold text-slate-300 hover:text-white px-3 py-1.5 transition-colors"
            >
              Sign In
            </Link>
            <Link 
              href="/auth?mode=register" 
              className="text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 shadow-[0_0_20px_rgba(52,211,153,0.3)] hover:shadow-[0_0_25px_rgba(52,211,153,0.5)] px-4 py-2 rounded-xl transition-all duration-300 transform hover:-translate-y-0.5"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative flex-grow flex flex-col justify-center max-w-7xl mx-auto px-6 py-20 lg:py-32 w-full">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-left">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 text-xs font-semibold font-mono tracking-wider shadow-[0_0_15px_rgba(16,185,129,0.05)]"
            >
              <Sparkles className="h-3.5 w-3.5 animate-spin" />
              <span>Next-Gen Textile Intelligence</span>
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold font-sans tracking-tight text-white leading-tight"
            >
              Inspect Fabric Quality <br/>
              With <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 text-glow-emerald">AI Edge Precision</span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-base sm:text-lg text-slate-400 max-w-2xl"
            >
              ThreadCounty harnesses computer vision and neural density analysis to verify thread counts, identify weave patterns, and isolate structural defects in real-time.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-wrap gap-4 pt-4"
            >
              <button 
                onClick={() => router.push('/auth?mode=register')}
                className="flex items-center gap-2 text-sm font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 shadow-[0_0_20px_rgba(52,211,153,0.35)] px-6 py-3.5 rounded-xl transition-all duration-300 transform hover:-translate-y-0.5"
              >
                <span>Analyze Specimen Free</span>
                <ChevronRight className="h-4 w-4" />
              </button>
              <a 
                href="#features"
                className="flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white border border-slate-800 bg-slate-900/50 hover:bg-slate-900 px-6 py-3.5 rounded-xl transition-all"
              >
                <span>Explore Platform</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </motion.div>
          </div>

          {/* Glowing Specimen Graphic */}
          <motion.div 
            initial={{ opacity: 0, x: 50, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, type: 'spring', damping: 20 }}
            className="lg:col-span-5 relative flex justify-center"
          >
            <div className="relative w-full max-w-[420px] aspect-square rounded-3xl overflow-hidden glass-panel border border-emerald-500/20 shadow-[0_0_50px_rgba(16,185,129,0.05)] p-6">
              {/* Virtual Scanner Weave Animation */}
              <div className="absolute inset-0 bg-grid-cyber opacity-20 pointer-events-none" />
              
              {/* SVG Animated Textile Grid representing warp/weft */}
              <div className="relative h-full w-full rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-center p-4">
                <svg width="100%" height="100%" viewBox="0 0 200 200" className="opacity-75">
                  <defs>
                    <linearGradient id="grid-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.8" />
                    </linearGradient>
                  </defs>
                  
                  {/* Warp threads */}
                  {Array.from({ length: 15 }).map((_, i) => (
                    <line 
                      key={`warp-${i}`} 
                      x1={15 + i * 12} y1="10" 
                      x2={15 + i * 12} y2="190" 
                      stroke="url(#grid-grad)" 
                      strokeWidth={1.5}
                      strokeDasharray={i % 3 === 0 ? "2, 2" : "none"}
                    />
                  ))}
                  
                  {/* Weft threads */}
                  {Array.from({ length: 15 }).map((_, i) => (
                    <line 
                      key={`weft-${i}`} 
                      x1="10" y1={15 + i * 12} 
                      x2="190" y2={15 + i * 12} 
                      stroke="url(#grid-grad)" 
                      strokeWidth={1.5}
                      strokeDasharray={i % 4 === 0 ? "4, 2" : "none"}
                    />
                  ))}

                  {/* Scanner overlay line */}
                  <motion.line 
                    x1="10" y1="20" 
                    x2="190" y2="20" 
                    stroke="#10b981" 
                    strokeWidth="3.5"
                    animate={{ y: [0, 160, 0] }}
                    transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
                    className="shadow-[0_0_15px_rgba(16,185,129,0.8)] filter drop-shadow"
                  />
                  
                  {/* Defect Circle target */}
                  <circle cx="87" cy="99" r="14" fill="none" stroke="#ef4444" strokeWidth="2" strokeDasharray="3, 3" />
                  <rect x="73" y="85" width="28" height="28" fill="none" stroke="#ef4444" strokeWidth="1" />
                </svg>

                {/* Simulated Analysis Labels */}
                <div className="absolute top-4 left-4 bg-slate-900/90 border border-emerald-500/30 px-3 py-1.5 rounded-lg backdrop-blur-md flex flex-col">
                  <span className="text-[9px] font-mono text-emerald-400">CLASSIFIED</span>
                  <span className="text-xs font-bold text-white tracking-wider">Premium Cotton</span>
                </div>

                <div className="absolute bottom-4 right-4 bg-slate-900/90 border border-rose-500/30 px-3 py-1.5 rounded-lg backdrop-blur-md flex flex-col">
                  <span className="text-[9px] font-mono text-rose-500">ANOMALY FOUND</span>
                  <span className="text-xs font-bold text-white tracking-wider">Weave Imperfection</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* STATS / FEATURES BANNER */}
      <section className="border-y border-slate-800 bg-slate-950/40 py-10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <h3 className="text-3xl font-extrabold text-white text-glow-emerald">480k+</h3>
            <p className="text-xs text-slate-500 font-mono uppercase mt-1">Samples Scanned</p>
          </div>
          <div>
            <h3 className="text-3xl font-extrabold text-white text-glow-cyan">99.2%</h3>
            <p className="text-xs text-slate-500 font-mono uppercase mt-1">CV Accuracy</p>
          </div>
          <div>
            <h3 className="text-3xl font-extrabold text-white text-glow-emerald">&lt; 3.0s</h3>
            <p className="text-xs text-slate-500 font-mono uppercase mt-1">Processing Time</p>
          </div>
          <div>
            <h3 className="text-3xl font-extrabold text-white text-glow-cyan">100%</h3>
            <p className="text-xs text-slate-500 font-mono uppercase mt-1">Encrypted Reports</p>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-24 lg:py-32 max-w-7xl mx-auto px-6 w-full">
        <div className="text-center space-y-4 max-w-2xl mx-auto mb-16">
          <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest">Advanced Capability</span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">Inspect, Validate, and Optimize</h2>
          <p className="text-sm sm:text-base text-slate-400">
            A comprehensive suite of micro-inspection tools built to digitize textile quality management.
          </p>
        </div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid md:grid-cols-3 gap-8"
        >
          {/* Card 1 */}
          <motion.div variants={itemVariants} className="glass-panel rounded-2xl p-6 border border-slate-800/40 relative flex flex-col gap-4">
            <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Eye className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Pattern Recognition</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Auto-classify structural fabric weaves including plain, twill, satin, and composite knits from simple magnification snapshots.
            </p>
          </motion.div>

          {/* Card 2 */}
          <motion.div variants={itemVariants} className="glass-panel-cyan rounded-2xl p-6 border border-slate-800/40 relative flex flex-col gap-4">
            <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <Layers className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Yarn Density Mapping</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Scan specimens to instantly extract warp-weft threads per inch (TPI/TCM) calculations via spectral frequency calculations.
            </p>
          </motion.div>

          {/* Card 3 */}
          <motion.div variants={itemVariants} className="glass-panel rounded-2xl p-6 border border-slate-800/40 relative flex flex-col gap-4">
            <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <FileCheck className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Fault Identification</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Highlight spots, structural thread breakage, slubs, and color drift directly overlaid on the fabric coordinate preview.
            </p>
          </motion.div>

          {/* Card 4 */}
          <motion.div variants={itemVariants} className="glass-panel-cyan rounded-2xl p-6 border border-slate-800/40 relative flex flex-col gap-4">
            <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <BarChart3 className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Color Analytics</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Generate 5-color matching histograms to catalog fabric dyes and ensure visual consistency across separate batches.
            </p>
          </motion.div>

          {/* Card 5 */}
          <motion.div variants={itemVariants} className="glass-panel rounded-2xl p-6 border border-slate-800/40 relative flex flex-col gap-4">
            <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Zap className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Real-Time Dashboards</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Track multi-upload quality score averages, export spreadsheets, and build visual quality charts in an admin workspace.
            </p>
          </motion.div>

          {/* Card 6 */}
          <motion.div variants={itemVariants} className="glass-panel-cyan rounded-2xl p-6 border border-slate-800/40 relative flex flex-col gap-4">
            <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <Search className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white">PDF / CSV Export</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Download clean styled compliance reports for quality audits, and export historical analysis tables as CSV for spreadsheet integrations.
            </p>
          </motion.div>
        </motion.div>
      </section>

      {/* HOW IT WORKS / WORKFLOW SECTION */}
      <section id="workflow" className="border-t border-slate-900 py-24 bg-slate-950/20">
        <div className="max-w-7xl mx-auto px-6 w-full">
          <div className="text-center space-y-4 max-w-2xl mx-auto mb-16">
            <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest">Inspection Flow</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">How It Works</h2>
            <p className="text-sm sm:text-base text-slate-400">
              Three streamlined steps from physical specimen to digital analysis reports.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-12 relative">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center relative space-y-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 border border-slate-800 text-xl font-bold text-emerald-400 font-mono shadow-[0_0_15px_rgba(16,185,129,0.05)]">
                01
              </div>
              <h3 className="text-lg font-bold text-white">Upload Fabric Photo</h3>
              <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
                Drag and drop your fabric specimen snapshot. Supported in JPEG, JPG, and PNG formats.
              </p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center relative space-y-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 border border-slate-800 text-xl font-bold text-cyan-400 font-mono shadow-[0_0_15px_rgba(6,182,212,0.05)]">
                02
              </div>
              <h3 className="text-lg font-bold text-white">Spectral Texture Scan</h3>
              <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
                Our computer vision logic detects gradients, isolates colors, and checks surface grids for flaws.
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center relative space-y-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 border border-slate-800 text-xl font-bold text-emerald-400 font-mono shadow-[0_0_15px_rgba(16,185,129,0.05)]">
                03
              </div>
              <h3 className="text-lg font-bold text-white">Generate Report Card</h3>
              <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
                View fabric classification, defects coordinates, quality score, recommendations, and print PDF report cards.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* BENEFITS SECTION */}
      <section id="benefits" className="py-24 lg:py-32 border-t border-slate-900 max-w-7xl mx-auto px-6 w-full">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-6 text-left">
            <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-widest">Business Value</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">Reduce Quality Cycles from Days to Seconds</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Manual textile scanning is slow, subjective, and expensive. ThreadCounty digitizes quality checks, providing consistent, auditable metrics instantaneously.
            </p>
            <div className="space-y-3.5 pt-2">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-full bg-emerald-500/20 text-emerald-400 p-1">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">100% Audit Readiness</h4>
                  <p className="text-[11px] text-slate-400">Save detailed analysis logs and color pallets for every batch.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-full bg-emerald-500/20 text-emerald-400 p-1">
                  <GitBranch className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Interoperable Formats</h4>
                  <p className="text-[11px] text-slate-400">Integrate historical data into third-party ERP layouts via CSV.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-6">
            <div className="glass-panel p-6 rounded-2xl border border-slate-800/40 text-left space-y-2">
              <h4 className="text-sm font-bold text-emerald-400 font-mono">COST REDUCTION</h4>
              <p className="text-3xl font-extrabold text-white">-80%</p>
              <p className="text-xs text-slate-400">Average savings compared to sending specimens to external labs for standard thread validation.</p>
            </div>
            <div className="glass-panel p-6 rounded-2xl border border-slate-800/40 text-left space-y-2">
              <h4 className="text-sm font-bold text-cyan-400 font-mono">INSPECTION SPEED</h4>
              <p className="text-3xl font-extrabold text-white">15x</p>
              <p className="text-xs text-slate-400">Accelerated validation turnaround, allowing operators to run scans directly on warehouse lines.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="py-24 border-t border-slate-900 bg-gradient-to-b from-[#060b13] to-slate-950 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] rounded-full bg-emerald-500/5 blur-[100px] pointer-events-none" />
        <div className="max-w-4xl mx-auto px-6 text-center space-y-8 relative">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight">
            Ready to Digitize Your <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 text-glow-emerald">Textile Quality Checks?</span>
          </h2>
          <p className="text-sm text-slate-400 max-w-lg mx-auto">
            Join modern manufacturers digitizing warp counts, yarn colors, and quality audits on our secure cloud workspace.
          </p>
          <div className="flex justify-center">
            <button 
              onClick={() => router.push('/auth?mode=register')}
              className="flex items-center gap-2 text-sm font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 shadow-[0_0_30px_rgba(52,211,153,0.3)] hover:shadow-[0_0_35px_rgba(52,211,153,0.55)] px-8 py-4 rounded-xl transition-all duration-300 transform hover:-translate-y-0.5"
            >
              <span>Get Started For Free</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-900 bg-slate-950 py-12 text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-white">
              <Cpu className="h-4 w-4 text-emerald-400" />
              <span className="font-bold text-sm">ThreadCounty</span>
            </div>
            <p className="text-[11px] leading-relaxed max-w-xs text-slate-500">
              AI-driven textile validation providing precision thread calculations, weave tracking, and optical diagnostics.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-white uppercase tracking-wider text-[10px] mb-3">Capabilities</h4>
            <ul className="space-y-2 text-[11px]">
              <li><a href="#features" className="hover:text-slate-300 transition-colors">Pattern Scanner</a></li>
              <li><a href="#features" className="hover:text-slate-300 transition-colors">Density Estimator</a></li>
              <li><a href="#features" className="hover:text-slate-300 transition-colors">Defect Spotting</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white uppercase tracking-wider text-[10px] mb-3">Enterprise</h4>
            <ul className="space-y-2 text-[11px]">
              <li><a href="#benefits" className="hover:text-slate-300 transition-colors">Precision Standards</a></li>
              <li><a href="#benefits" className="hover:text-slate-300 transition-colors">Integrations</a></li>
              <li><a href="#benefits" className="hover:text-slate-300 transition-colors">Privacy Shield</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white uppercase tracking-wider text-[10px] mb-3">Platform</h4>
            <p className="text-[11px] leading-relaxed text-slate-500 mb-3">
              Get quality updates and tech briefs direct to your inbox.
            </p>
            <div className="flex gap-2">
              <input 
                type="email" 
                placeholder="work@company.com" 
                className="bg-slate-900 border border-slate-850 px-3 py-2 rounded-lg text-[11px] text-white focus:outline-none focus:border-emerald-500/50 w-full"
              />
              <button className="bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-300 px-3 py-2 rounded-lg transition-colors font-medium">
                Join
              </button>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-12 pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-slate-600">
          <span>&copy; 2026 ThreadCounty Inc. All rights reserved.</span>
          <div className="flex gap-6">
            <a href="#" className="hover:text-slate-400 transition-colors">Security</a>
            <a href="#" className="hover:text-slate-400 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-slate-400 transition-colors">Compliance</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
