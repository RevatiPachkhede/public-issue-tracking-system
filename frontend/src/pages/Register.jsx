import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, UserPlus, Loader2, User } from 'lucide-react';

export default function Register() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(name, email, password);
    } catch (err) {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4 z-10 relative">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card w-full max-w-md p-8 rounded-[2rem] border border-cyan-500/20 shadow-[0_0_50px_rgba(6,182,212,0.1)] relative overflow-hidden backdrop-blur-2xl">
        <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-600/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="text-center mb-10 relative z-10">
          <h1 className="text-4xl font-black text-white mb-2 tracking-tight">Create Node</h1>
          <p className="text-cyan-400 font-medium tracking-widest text-xs uppercase opacity-80">Register authorized credentials</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          <div>
            <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest pl-1">Operator ID (Name)</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                 <User size={18} className="text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
              </div>
              <input type="text" required placeholder="John Doe" 
                className="w-full pl-12 pr-4 py-4 rounded-xl border border-white/10 bg-slate-900/50 text-white placeholder-slate-600 focus:bg-slate-800/90 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-400 transition-all outline-none shadow-inner"
                value={name} onChange={(e) => setName(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest pl-1">Data Key (Email)</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                 <Mail size={18} className="text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
              </div>
              <input type="email" required placeholder="operator@nexus.com" 
                className="w-full pl-12 pr-4 py-4 rounded-xl border border-white/10 bg-slate-900/50 text-white placeholder-slate-600 focus:bg-slate-800/90 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-400 transition-all outline-none shadow-inner"
                value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest pl-1">Cipher (Password)</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                 <Lock size={18} className="text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
              </div>
              <input type="password" required placeholder="••••••••" 
                className="w-full pl-12 pr-4 py-4 rounded-xl border border-white/10 bg-slate-900/50 text-white placeholder-slate-600 focus:bg-slate-800/90 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-400 transition-all outline-none shadow-inner"
                value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
          </div>

          <button type="submit" disabled={loading}
            className="w-full relative overflow-hidden bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-black py-4.5 rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] transition-all flex items-center justify-center gap-2 group uppercase tracking-widest h-14 mt-4"
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
            {loading ? <Loader2 className="animate-spin relative z-10" /> : <><UserPlus size={20} className="relative z-10" /> <span className="relative z-10 ml-2">Approve</span></>}
          </button>
        </form>

        <p className="text-center mt-8 text-sm text-slate-400 font-mono tracking-tight relative z-10">
          Already authorized?{' '}
          <Link to="/login" className="text-cyan-400 font-bold hover:text-white transition-colors uppercase tracking-widest decoration-cyan-500/30 underline-offset-4 hover:underline">
            Login Here
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
