import { Link, useLocation } from 'react-router-dom';
import { Home, PlusCircle, LayoutDashboard, Map as MapIcon, Menu, X, Globe2 } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const pages = [
  { name: 'Overview', path: '/', icon: Home },
  { name: 'Report Issue', path: '/submit', icon: PlusCircle },
  { name: 'Live Tracking', path: '/dashboard', icon: LayoutDashboard },
  { name: 'City Map', path: '/map', icon: MapIcon },
];

export default function Sidebar() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="lg:hidden fixed top-4 right-4 z-50 p-2.5 bg-slate-800/80 backdrop-blur-md border border-white/10 text-cyan-400 rounded-xl shadow-2xl"
      >
        <Menu size={24} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      <motion.aside
        className={`fixed inset-y-0 left-0 z-50 w-64 glass flex flex-col transition-transform duration-500 ease-out transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 border-r border-white/10`}
      >
        <div className="flex items-center justify-between h-24 px-8 border-b border-white/5">
          <Link to="/" onClick={() => setIsOpen(false)} className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-cyan-400 to-blue-600 p-2 rounded-xl shadow-lg shadow-cyan-500/30">
              <Globe2 className="text-white" size={24} />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent tracking-tight">
              Nexus
            </span>
          </Link>
          <button onClick={() => setIsOpen(false)} className="lg:hidden text-slate-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>
        
        <nav className="flex-1 px-4 py-8 space-y-3 relative">
          {pages.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link 
                key={item.name} 
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={`relative flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-300 font-medium text-sm overflow-hidden group ${isActive ? 'text-white' : 'text-slate-400 hover:text-white'}`}
              >
                {isActive && (
                  <motion.div 
                    layoutId="activeTab"
                    className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-blue-600/10 border border-cyan-500/30 rounded-xl"
                  />
                )}
                
                <Icon size={20} className={`relative z-10 transition-colors ${isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-cyan-300'}`} />
                <span className="relative z-10 tracking-wide">{item.name}</span>
              </Link>
            )
          })}
        </nav>

        <div className="p-6 border-t border-white/5 space-y-3">
          {user ? (
            <button 
              onClick={logout} 
              className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-rose-500/10 text-rose-400 font-bold text-xs uppercase tracking-widest hover:bg-rose-500/20 transition-colors border border-rose-500/20"
            >
              Log Out ({user.name})
            </button>
          ) : (
             <Link 
              to="/login"
              className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-cyan-500/10 text-cyan-400 font-bold text-xs uppercase tracking-widest hover:bg-cyan-500/20 transition-colors border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]"
            >
              Login Operator
             </Link>
          )}
          <div className="flex items-center justify-center gap-3 bg-slate-800/50 p-2.5 rounded-xl border border-white/5">
            <div className="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.8)] animate-pulse"></div>
            <span className="text-[10px] font-mono tracking-widest text-slate-300">SYSTEM SECURE</span>
          </div>
        </div>
      </motion.aside>
    </>
  );
}
