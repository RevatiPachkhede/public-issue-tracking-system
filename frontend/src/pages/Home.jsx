import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, LocateFixed, Zap, ShieldCheck } from 'lucide-react';

export default function Home() {
  return (
    <div className="w-full h-full flex flex-col justify-center max-w-6xl mx-auto py-12">
      
      <motion.div 
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="text-center mb-20"
      >
        <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
        >
          <span className="px-5 py-1.5 rounded-full bg-slate-800/80 border border-cyan-500/30 text-cyan-400 text-xs font-bold tracking-widest uppercase shadow-[0_0_15px_rgba(34,211,238,0.2)] mb-8 inline-block backdrop-blur-md">
            Smart City OS 2.0
          </span>
        </motion.div>
        
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-white tracking-tighter leading-tight mb-8 drop-shadow-2xl">
          Urban fixes, <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 filter drop-shadow-[0_0_30px_rgba(56,189,248,0.3)]">
            powered by AI.
          </span>
        </h1>
        <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed font-light">
          A centralized command center for citizens and operators to detect, classify, and resolve public infrastructure events entirely in real-time.
        </p>

        <motion.div 
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-6"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
        >
          <Link to="/submit" className="group relative w-full sm:w-auto flex justify-center py-4 px-8 border border-transparent text-sm font-bold rounded-xl text-slate-900 bg-cyan-400 hover:bg-cyan-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 focus:ring-offset-slate-900 transition-all shadow-[0_0_20px_rgba(34,211,238,0.4)] hover:shadow-[0_0_30px_rgba(34,211,238,0.6)] hover:-translate-y-1">
            <span className="flex items-center gap-2">Report Event <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" /></span>
          </Link>
          <Link to="/dashboard" className="w-full sm:w-auto px-8 py-4 bg-slate-800/50 backdrop-blur-md border border-white/10 text-white rounded-xl font-bold tracking-wide hover:bg-slate-700/50 transition duration-300 flex items-center justify-center gap-2 shadow-xl hover:-translate-y-1">
            Command Center
          </Link>
        </motion.div>
      </motion.div>

      {/* Feature Grid */}
      <div className="grid md:grid-cols-3 gap-6 relative px-4 z-10">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }} className="glass-card p-8 group">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center mb-6 border border-cyan-500/20 group-hover:scale-110 transition-transform">
            <LocateFixed className="text-cyan-400" size={24} />
          </div>
          <h3 className="text-xl font-bold text-white mb-3">Geospatial Mapping</h3>
          <p className="text-slate-400 text-sm leading-relaxed">Pinpoint exact event coordinates using dynamic hardware-accelerated maps to route field operators instantly.</p>
        </motion.div>

        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.7 }} className="glass-card p-8 group">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center mb-6 border border-purple-500/20 group-hover:scale-110 transition-transform">
            <Zap className="text-purple-400" size={24} />
          </div>
          <h3 className="text-xl font-bold text-white mb-3">AI Engine</h3>
          <p className="text-slate-400 text-sm leading-relaxed">Neural analysis identifies report category (water, electricity, roads) and dynamically scales priority logic.</p>
        </motion.div>

        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.8 }} className="glass-card p-8 group">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center mb-6 border border-emerald-500/20 group-hover:scale-110 transition-transform">
            <ShieldCheck className="text-emerald-400" size={24} />
          </div>
          <h3 className="text-xl font-bold text-white mb-3">Live WebSockets</h3>
          <p className="text-slate-400 text-sm leading-relaxed">Bi-directional socket connections stream resolution status changes to the command dashboard latency-free.</p>
        </motion.div>
      </div>
    </div>
  )
}
