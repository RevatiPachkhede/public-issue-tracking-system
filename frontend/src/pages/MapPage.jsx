import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';
import L from 'leaflet';
import { io } from 'socket.io-client';
import { Map as MapIcon, Compass } from 'lucide-react';

// Reset Leaflet's default Icon
delete L.Icon.Default.prototype._getIconUrl;

// Custom elegant dark theme map icons overriding Leaflet defaults
const createIcon = (colorCode) => {
  return L.divIcon({
    className: 'custom-div-icon',
    html: `<div style="background-color: ${colorCode}; width: 22px; height: 22px; border-radius: 50%; border: 3px solid #0f172a; box-shadow: 0 0 15px ${colorCode};"></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11]
  });
};

const icons = {
  'Open': createIcon('#f43f5e'),        // Rose
  'In Progress': createIcon('#f59e0b'), // Amber
  'Resolved': createIcon('#10b981')     // Emerald
};

const API_URL = 'http://localhost:5000/api';
const SOCKET_URL = 'http://localhost:5000';

// Helper component to auto-center map bounds
function LocationMarker({ complaints }) {
  const map = useMap();
  
  useEffect(() => {
    if (complaints.length > 0) {
      const validComplaints = complaints.filter(c => c.location && c.location.lat && c.location.lng);
      if (validComplaints.length > 0) {
        const bounds = L.latLngBounds(validComplaints.map(c => [c.location.lat, c.location.lng]));
        map.fitBounds(bounds, { padding: [80, 80], maxZoom: 14 });
      }
    }
  }, [complaints, map]);

  return null;
}

export default function MapPage() {
  const [complaints, setComplaints] = useState([]);

  useEffect(() => {
    fetchComplaints();
    
    // Live WebSocket connection for real-time map marker drops
    const socket = io(SOCKET_URL);
    
    socket.on('newComplaint', (complaint) => {
      setComplaints(prev => [...prev, complaint]);
    });

    socket.on('updateComplaint', (updated) => {
      setComplaints(prev => prev.map(c => c._id === updated._id ? updated : c));
    });

    return () => socket.disconnect();
  }, []);

  const fetchComplaints = async () => {
    try {
      const res = await axios.get(`${API_URL}/complaints`);
      setComplaints(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const defaultCenter = complaints.length > 0 && complaints[0].location
    ? [complaints[0].location.lat, complaints[0].location.lng] 
    : [40.7128, -74.0060];

  return (
    <div className="h-full flex flex-col py-8 max-w-[1600px] mx-auto w-full px-4 sm:px-8 z-10 relative">
      <div className="mb-8 border-b border-white/5 pb-6">
        <div className="flex items-center gap-4 mb-2">
          <h1 className="text-4xl lg:text-5xl font-extrabold text-white tracking-tight">Geospatial Grid</h1>
          <div className="h-10 w-10 py-1 rounded-full bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
            <Compass size={22} className="text-cyan-400 animate-pulse" />
          </div>
        </div>
        <p className="text-slate-400 font-medium text-lg tracking-wide">Live physical location tracking of active infrastructure events.</p>
      </div>

      <div className="flex-1 min-h-[600px] glass rounded-[2rem] overflow-hidden border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.6)] relative z-0">
        
        {/* Sleek Floating Key Ledger */}
        <div className="absolute top-6 right-6 z-[400] glass-card bg-slate-900/90 backdrop-blur-md p-5 rounded-2xl shadow-2xl border border-white/10">
          <h4 className="font-extrabold text-[10px] uppercase tracking-widest mb-4 text-slate-300 border-b border-white/10 pb-2">Status Node Legend</h4>
          <div className="space-y-3 font-mono text-[11px] font-semibold text-slate-400">
            <div className="flex items-center gap-3"><div className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.8)]" /> CRITICAL (OPEN)</div>
            <div className="flex items-center gap-3"><div className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.8)]" /> DISPATCHED (IN PROGRESS)</div>
            <div className="flex items-center gap-3"><div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]" /> SECURED (RESOLVED)</div>
          </div>
        </div>

        {/* Leaflet Map Renderer */}
        <MapContainer center={defaultCenter} zoom={13} className="w-full h-full relative outline-none bg-slate-950">
          
          {/* CartoDB Dark Matter base map tiles perfectly match the dark glowing SaaS theme */}
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          />
          {complaints.length > 0 && <LocationMarker complaints={complaints} />}
          
          {complaints.map(complaint => {
            if (!complaint.location?.lat || !complaint.location?.lng) return null;
            
            return (
              <Marker 
                key={complaint._id} 
                position={[complaint.location.lat, complaint.location.lng]}
                icon={icons[complaint.status] || icons['Open']}
              >
                <Popup className="premium-dark-popup">
                  <style>
                    {`
                      .leaflet-popup-content-wrapper { 
                        background: rgba(15, 23, 42, 0.95); 
                        backdrop-filter: blur(12px); 
                        color: white; 
                        border: 1px solid rgba(255,255,255,0.1); 
                        border-radius: 1.25rem; 
                        box-shadow: 0 20px 40px rgba(0,0,0,0.8); 
                        padding: 0;
                      }
                      .leaflet-popup-tip-container { display: none; }
                      .leaflet-popup-content { margin: 16px; width: 240px !important; }
                      .leaflet-container a.leaflet-popup-close-button {
                        color: #94a3b8; padding: 12px;
                      }
                      .leaflet-container a.leaflet-popup-close-button:hover {
                        color: #22d3ee; background: transparent;
                      }
                    `}
                  </style>
                  
                  <div className="font-sans">
                    <div className="flex items-center gap-2 mb-3">
                       <span className={`text-[9px] uppercase font-black tracking-widest px-2 py-0.5 rounded border shadow-inner ${complaint.status === 'Resolved' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : complaint.status === 'In Progress' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'bg-rose-500/20 text-rose-400 border-rose-500/30'}`}>
                         {complaint.status}
                       </span>
                       <span className="text-[9px] uppercase tracking-widest border font-black px-2 py-0.5 rounded border-cyan-500/30 bg-cyan-500/20 text-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.2)]">
                         {complaint.category}
                       </span>
                    </div>
                    
                    <h3 className="font-bold text-white text-base leading-tight mb-2 tracking-tight">{complaint.title}</h3>
                    <p className="text-xs text-slate-400 mb-4 line-clamp-3 leading-relaxed font-light">{complaint.description}</p>
                    
                    <div className="flex gap-2 items-center text-[10px] text-slate-500 font-mono bg-black/40 py-1.5 px-2 rounded-lg border border-white/5">
                        <MapIcon size={12} className="text-cyan-500/50" />
                        {complaint.location.lat.toFixed(4)}, {complaint.location.lng.toFixed(4)}
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}
