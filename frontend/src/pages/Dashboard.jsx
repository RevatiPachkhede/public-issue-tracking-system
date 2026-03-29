import { useState, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, MapPin, CheckCircle2, SlidersHorizontal, Radar, AlertTriangle, Activity, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5000/api';
const SOCKET_URL = 'http://localhost:5000';

export default function Dashboard() {
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);
  const { user } = useAuth();

  const fetchComplaints = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/complaints`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      // Ensure we always have an array
      setComplaints(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('API Error:', err);
      toast.error('Failed to sync with command center.');
      setComplaints([]);
    } finally {
      // Small timeout to allow skeleton to render smoothly
      setTimeout(() => setLoading(false), 500);
    }
  }, []);

  useEffect(() => {
    fetchComplaints();

    const newSocket = io(SOCKET_URL);
    setSocket(newSocket);

    newSocket.on('newComplaint', (complaint) => {
      setComplaints((prev) => [complaint, ...prev]);
      toast('New event logged in sector.', { icon: '🔔' });
    });

    newSocket.on('updateComplaint', (updated) => {
      setComplaints((prev) => prev.map(c => c._id === updated._id ? updated : c));
      toast.success('Node status updated.');
    });

    return () => {
      newSocket.off('newComplaint');
      newSocket.off('updateComplaint');
      newSocket.disconnect();
    };
  }, [fetchComplaints]);

  const updateStatus = async (id, status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/complaints/${id}/status`, { status }, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
    } catch (err) {
      toast.error('Failed to update node status.');
    }
  };

  const filteredComplaints = filter === 'All' ? complaints : complaints.filter(c => c?.status === filter);

  const getStatusColor = (status) => {
    switch(status) {
      case 'Open': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'In Progress': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'Resolved': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      default: return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  const getPriorityBadge = (priority) => {
    if (priority === 'High') return <span className="bg-rose-500/20 text-rose-300 text-[10px] px-2.5 py-1 rounded border border-rose-500/30 font-black uppercase tracking-widest flex items-center gap-1 shadow-[0_0_10px_rgba(244,63,94,0.3)]"><AlertTriangle size={12}/> Critical</span>;
    if (priority === 'Medium') return <span className="bg-amber-500/20 text-amber-300 text-[10px] px-2.5 py-1 rounded border border-amber-500/30 font-black uppercase tracking-widest flex items-center gap-1"><Activity size={12} /> Elevated</span>;
    return <span className="bg-blue-500/20 text-blue-300 text-[10px] px-2.5 py-1 rounded border border-blue-500/30 font-black uppercase tracking-widest flex items-center gap-1">Normal</span>;
  };

  return (
    <div className="py-8 max-w-[1600px] mx-auto h-full flex flex-col relative z-10 w-full px-4 sm:px-8">
      
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pb-6 border-b border-white/5">
        <div>
          <div className="flex items-center gap-4 mb-2">
            <h1 className="text-4xl lg:text-5xl font-extrabold text-white tracking-tight">Active Events</h1>
            <div className="h-10 w-10 py-1 rounded-full bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
              <Radar size={22} className="text-cyan-400 animate-spin-slow" />
            </div>
          </div>
          <p className="text-slate-400 font-medium text-lg flex items-center select-none">
            {user ? (
              <span className="text-cyan-400 font-bold uppercase tracking-widest text-xs mr-3 py-1 px-2 border border-cyan-500/30 bg-cyan-500/10 rounded-lg flex items-center gap-1">
                <User size={12} />
                Op: {user.name || 'Unknown'}
              </span>
            ) : null}
            Live operations dashboard streaming from citizen nodes.
          </p>
        </div>
        
        <div className="glass flex items-center gap-2 p-1.5 rounded-xl border border-white/10 shadow-lg shrink-0 overflow-x-auto no-scrollbar">
          <SlidersHorizontal size={18} className="text-slate-400 mx-3 shrink-0" />
          <div className="h-6 w-px bg-white/10 mr-1 shrink-0"></div>
          {['All', 'Open', 'In Progress', 'Resolved'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-5 py-2 rounded-lg text-sm font-bold uppercase tracking-wide transition-all whitespace-nowrap ${filter === f ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-[0_0_15px_rgba(34,211,238,0.3)]' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20 w-full">
        {loading ? (
          // Premium Skeleton Loaders
          [...Array(8)].map((_, i) => (
            <div key={`skeleton-${i}`} className="glass-card flex flex-col relative overflow-hidden group border border-white/5 bg-slate-900/60 p-6 h-[320px]">
               <div className="animate-pulse flex space-x-4 h-full flex-col">
                  <div className="flex justify-between w-full mb-6">
                     <div className="h-6 w-24 bg-slate-800 rounded"></div>
                     <div className="h-6 w-20 bg-slate-800 rounded"></div>
                  </div>
                  <div className="h-4 w-16 bg-slate-800 rounded mb-4"></div>
                  <div className="h-6 bg-slate-800 rounded w-3/4 mb-4"></div>
                  <div className="h-4 bg-slate-800 rounded w-full mb-2"></div>
                  <div className="h-4 bg-slate-800 rounded w-full mb-2"></div>
                  <div className="h-4 bg-slate-800 rounded w-4/5 mb-8"></div>
                  <div className="mt-auto h-12 bg-slate-800 rounded w-full"></div>
               </div>
            </div>
          ))
        ) : (
          <AnimatePresence>
            {!filteredComplaints || filteredComplaints.length === 0 ? (
              <div className="col-span-full py-24 text-center text-slate-500 glass rounded-3xl w-full border border-white/5">
                <span className="font-mono uppercase tracking-widest text-lg opacity-50">Zero events detected in sector.</span>
              </div>
            ) : (
              filteredComplaints.map((complaint) => {
                // Safely extract properties to prevent any undefined crashes
                const safeId = complaint?._id || Math.random().toString();
                const safeTitle = complaint?.title || 'Unknown Event';
                const safeDesc = complaint?.description || 'No context provided.';
                const safeCat = complaint?.category || 'Unclassified';
                const safePrio = complaint?.priority || 'Normal';
                const safeStatus = complaint?.status || 'Open';
                const safeDate = complaint?.createdAt ? new Date(complaint.createdAt).toLocaleDateString() : 'Unknown Date';
                const safeLat = complaint?.location?.lat;
                const safeLng = complaint?.location?.lng;

                return (
                  <motion.div 
                    layout initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, filter: "blur(5px)" }} transition={{ duration: 0.4 }}
                    key={`complaint-card-${safeId}`} className="glass-card flex flex-col relative overflow-hidden group border border-white/5 bg-slate-900/60"
                  >
                    <div className="absolute inset-0 border border-cyan-400/0 group-hover:border-cyan-400/20 rounded-2xl transition-all duration-500 pointer-events-none z-20"></div>

                    <div className="bg-slate-950/80 border-b border-white/5 px-5 py-3 flex justify-between items-center rounded-t-2xl z-10">
                      <span className="text-[10px] text-slate-500 font-mono tracking-wider">ID:{safeId.substring(0,6).toUpperCase()}</span>
                      <span className="text-[10px] text-slate-400 font-bold bg-slate-800/50 px-2 py-0.5 rounded border border-slate-700/50 uppercase tracking-widest">
                        {safeDate}
                      </span>
                    </div>

                    <div className="p-6 flex flex-col flex-1 relative z-10">
                        
                        <div className="flex justify-between items-start mb-6 gap-2">
                            <span className={`text-[10px] uppercase px-2.5 py-1 rounded border font-black flex items-center gap-1.5 tracking-widest shadow-sm ${getStatusColor(safeStatus)}`}>
                                {safeStatus === 'Open' && <AlertCircle size={10} />}
                                {safeStatus === 'In Progress' && <div className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]"></div>}
                                {safeStatus === 'Resolved' && <CheckCircle2 size={10} />}
                                {safeStatus}
                            </span>
                            {getPriorityBadge(safePrio)}
                        </div>

                        <div className="mb-4">
                            <span className="inline-block text-cyan-300 font-mono text-[10px] px-2 py-0.5 rounded border border-cyan-500/30 bg-cyan-900/30 uppercase tracking-widest mb-3 backdrop-blur-md shadow-[0_0_10px_rgba(6,182,212,0.1)]">
                                SYS: {safeCat}
                            </span>
                            
                            <h3 className="text-xl font-bold text-white leading-snug tracking-tight group-hover:text-cyan-100 transition-colors">{safeTitle}</h3>
                            
                            <div className="mt-2 text-[10px] font-mono tracking-widest uppercase">
                              {complaint?.user ? (
                                  <span className="text-purple-400 flex items-center gap-1"><User size={10} /> Reported by: {complaint.user.name || 'Operator'}</span>
                              ) : (
                                  <span className="text-slate-500 flex items-center gap-1"><User size={10} /> Anonymous Node</span>
                              )}
                            </div>
                        </div>
                        
                        <p className="text-slate-400/80 text-sm mb-6 line-clamp-3 flex-1 font-light leading-relaxed">{safeDesc}</p>

                        {(safeLat !== undefined && safeLng !== undefined) ? (
                          <div className="mb-6 flex gap-2 items-center text-[11px] text-slate-400 font-mono bg-black/40 py-2.5 px-3 rounded-lg border border-white/5 group-hover:bg-slate-900 transition-colors">
                              <MapPin size={14} className="text-cyan-500/50 shrink-0" />
                              <span className="truncate">{safeLat.toFixed(4)}, {safeLng.toFixed(4)}</span>
                          </div>
                        ) : null}
                        
                        {complaint?.imageUrl && (
                            <div className="mb-6 h-40 w-full rounded-xl overflow-hidden bg-slate-950 border border-white/5 shadow-inner shrink-0">
                                <img src={complaint.imageUrl} alt="Event Context" className="w-full h-full object-cover group-hover:scale-110 group-hover:opacity-90 transition-all duration-700 opacity-70" />
                            </div>
                        )}

                        <div className="mt-auto pt-5 border-t border-white/5">
                            <select 
                                value={safeStatus}
                                onChange={(e) => updateStatus(safeId, e.target.value)}
                                className="w-full text-xs font-bold uppercase tracking-widest bg-slate-900/80 border border-slate-700/50 text-slate-300 py-3 px-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-400/50 cursor-pointer hover:bg-slate-800 transition-all shadow-inner"
                            >
                                <option value="Open">ACTION: OPEN</option>
                                <option value="In Progress">ACTION: IN PROGRESS</option>
                                <option value="Resolved">ACTION: RESOLVED</option>
                            </select>
                        </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
