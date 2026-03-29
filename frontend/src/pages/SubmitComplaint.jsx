import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import { Camera, MapPin, Send, Loader2, Image as ImageIcon, Type, AlignLeft, Navigation, LocateFixed, Map as MapIcon, Zap } from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// ----------------------------------------------------------------------
// Leaflet Utilities & External Sub-Components
// ----------------------------------------------------------------------

// Fix Leaflet icons
delete L.Icon.Default.prototype._getIconUrl;

const mapIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #22d3ee; width: 24px; height: 24px; border-radius: 50%; border: 3px solid #0f172a; box-shadow: 0 0 20px #22d3ee;"></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

function MapUpdater({ center: { lat, lng } }) {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) {
      map.flyTo([lat, lng], map.getZoom(), { animate: true, duration: 1.5 });
    }
  }, [lat, lng, map]);
  return null;
}

function LocationClickPicker({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    }
  });
  return null;
}

// ----------------------------------------------------------------------
// Main Component
// ----------------------------------------------------------------------

const API_URL = 'http://localhost:5000/api';

export default function SubmitComplaint() {
  // State definitions
  const [formData, setFormData] = useState({ title: '', description: '', lat: '', lng: '' });
  const [address, setAddress] = useState('');
  const [file, setFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  
  // Refs & Hooks
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  // Auto-Fill Demo Generator
  const handleAutoFill = () => {
    const scenarios = [
      { title: 'Severe Pothole Damage', desc: 'Massive crater in the road causing immediate vehicular risk. Needs asphalt patch ASAP.' },
      { title: 'Fallen Power Line', desc: 'Live electrical wire down across the walkway. Immediate emergency team required.' },
      { title: 'Water Main Break', desc: 'Street flooded from ruptured subterranean pipe. Flowing directly into commercial zones.' }
    ];
    const drop = scenarios[Math.floor(Math.random() * scenarios.length)];
    
    const lat = (40.7128 + (Math.random() - 0.5) * 0.03).toFixed(6);
    const lng = (-74.0060 + (Math.random() - 0.5) * 0.03).toFixed(6);

    setFormData(prev => ({ ...prev, title: drop.title, description: drop.desc, lat, lng }));
    fetchAddress(lat, lng);
    toast.success('Simulation Data Injected.');
  };

  // Reverse Geocoding Function
  const fetchAddress = useCallback(async (lat, lng) => {
    if (!lat || !lng) return;
    try {
      const res = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      if (res.data && res.data.display_name) {
        setAddress(res.data.display_name);
      } else {
        setAddress('Address could not be resolved from coordinates.');
      }
    } catch(err) {
      setAddress('Geocoding service unavailable.');
    }
  }, []);

  // Image Upload Handler
  const handleImageChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(selected);
    }
  };

  // Browser GPS Location Handler
  const getLocationFromBrowser = () => {
    setLocationLoading(true);
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      setLocationLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude.toFixed(6);
        const lng = position.coords.longitude.toFixed(6);
        setFormData(prev => ({ ...prev, lat, lng }));
        fetchAddress(lat, lng);
        toast.success("GPS Lock Established");
        setLocationLoading(false);
      },
      (error) => {
        let msg = "Unknown location error";
        switch (error.code) {
          case 1: msg = "Permission Denied. Please enter coordinates manually."; break;
          case 2: msg = "Position Unavailable."; break;
          case 3: msg = "Location Request Timeout."; break;
          default: msg = "Failed to retrieve location.";
        }
        toast.error(msg);
        setLocationLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Map Click Callback (memoized)
  const handleMapClick = useCallback((lat, lng) => {
    const formattedLat = lat.toFixed(6);
    const formattedLng = lng.toFixed(6);
    setFormData(prev => ({ ...prev, lat: formattedLat, lng: formattedLng }));
    fetchAddress(formattedLat, formattedLng);
  }, [fetchAddress]);

  // Draggable Marker Event Handlers - Removing markerRef and using event.target directly
  const markerEventHandlers = useMemo(() => ({
    dragend(e) {
      const marker = e.target;
      if (marker != null) {
        const { lat, lng } = marker.getLatLng();
        const formattedLat = lat.toFixed(6);
        const formattedLng = lng.toFixed(6);
        setFormData(prev => ({ ...prev, lat: formattedLat, lng: formattedLng }));
        fetchAddress(formattedLat, formattedLng);
      }
    },
  }), [fetchAddress]);

  // Form Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.lat === '' || formData.lng === '') {
      toast.error('Location coordinates are strictly required for reporting.');
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('title', formData.title);
      fd.append('description', formData.description);
      fd.append('lat', parseFloat(formData.lat));
      fd.append('lng', parseFloat(formData.lng));
      if (file) {
        fd.append('image', file);
      }

      // API call to /api/complaints matching backend setup
      const uploadPromise = axios.post(`${API_URL}/complaints`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      await toast.promise(uploadPromise, {
        loading: 'Connecting to neural node. Analyzing Data...',
        success: 'Telemetry package securely uploaded.',
        error: 'Transmission failed. Retrying required.'
      });

      navigate('/dashboard');
    } catch (err) {
      if (err.response?.status === 409) {
          toast.error('Duplicate Event Override: Similar issue at node location is already tracked.');
          navigate('/dashboard');
      } else {
          console.error('Submit Error:', err);
          toast.error('Submission encountered an unexpected error.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Map Rendering Variables
  const parsedLat = parseFloat(formData.lat);
  const parsedLng = parseFloat(formData.lng);
  const centerLat = isNaN(parsedLat) ? 40.7128 : parsedLat;
  const centerLng = isNaN(parsedLng) ? -74.0060 : parsedLng;
  const hasValidCoordinates = !isNaN(parsedLat) && !isNaN(parsedLng);

  // Animation Variants
  const formVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut", staggerChildren: 0.1 }}
  };

  const childVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 relative">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mb-8 flex flex-col items-center text-center relative z-20">
        <h1 className="text-3xl md:text-5xl font-black text-white mb-2 tracking-tight">Report Critical Event</h1>
        <p className="text-cyan-400 font-bold tracking-widest text-xs uppercase opacity-80 mb-6">Sync coordinates to central dispatch</p>
        
        <button type="button" onClick={handleAutoFill}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 hover:text-purple-300 border border-purple-500/30 transition-all font-bold text-xs uppercase tracking-widest shadow-[0_0_15px_rgba(168,85,247,0.15)] group"
        >
          <Zap size={14} className="group-hover:scale-110 group-hover:fill-purple-500 transition-all" />
          Inject Simulator Data
        </button>
      </motion.div>

      <motion.div variants={formVariants} initial="hidden" animate="visible" className="glass rounded-[2rem] p-6 md:p-10 shadow-2xl relative overflow-hidden backdrop-blur-2xl border border-white/10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none"></div>

        <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Left Column: Details & Upload */}
            <div className="space-y-6">
              <motion.div variants={childVariants}>
                <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest pl-1">Incident Title</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Type size={16} className="text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                  </div>
                  <input required type="text" placeholder="Summary of issue..."
                    className="w-full pl-11 pr-4 py-4 rounded-xl border border-white/10 bg-slate-900/40 text-white placeholder-slate-600 focus:bg-slate-800/80 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-400 transition-all outline-none shadow-inner"
                    value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})}
                  />
                </div>
              </motion.div>

              <motion.div variants={childVariants}>
                <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest pl-1">Detailed Description</label>
                <div className="relative group">
                  <div className="absolute top-4 left-0 pl-4 flex items-start pointer-events-none">
                    <AlignLeft size={16} className="text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                  </div>
                  <textarea required rows="4" placeholder="Specific physical context..."
                    className="w-full pl-11 pr-4 py-4 rounded-xl border border-white/10 bg-slate-900/40 text-white placeholder-slate-600 focus:bg-slate-800/80 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-400 transition-all outline-none resize-none shadow-inner"
                    value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})}
                  ></textarea>
                </div>
              </motion.div>

              <motion.div variants={childVariants}>
                <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest pl-1">Visual Evidence</label>
                <input type="file" ref={fileInputRef} onChange={handleImageChange} className="hidden" accept="image/*" />
                <button type="button" onClick={() => fileInputRef.current?.click()}
                  className={`w-full flex items-center justify-center p-1 rounded-xl border-2 border-dashed transition-all group overflow-hidden relative ${imagePreview ? 'border-cyan-500/30 bg-slate-900/20' : 'border-slate-700 bg-slate-800/30 hover:border-slate-500 hover:bg-slate-800'}`} style={{ minHeight: '120px' }}>
                  {imagePreview ? (
                    <div className="relative w-full h-full rounded-lg overflow-hidden flex items-center justify-center">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover max-h-48 opacity-70" />
                      <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors"></div>
                      <span className="absolute z-10 font-bold text-white flex items-center gap-2 bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-lg text-xs border border-white/10 shadow-lg group-hover:scale-105 transition-transform"><ImageIcon size={14} className="text-cyan-400" /> Replace Image</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-slate-400 group-hover:text-white transition-colors py-6">
                      <Camera size={24} className="mb-2 text-slate-500 group-hover:text-cyan-400 transition-colors" />
                      <span className="font-bold tracking-wider text-sm">Upload Photo</span>
                      <span className="text-[9px] font-mono opacity-50 mt-1 uppercase">Max Size: 5MB</span>
                    </div>
                  )}
                </button>
              </motion.div>
            </div>

            {/* Right Column: Interactive Map & Telemetry Details */}
            <div className="space-y-6 flex flex-col h-full">

              <motion.div variants={childVariants}>
                <div className="flex justify-between items-end mb-2 px-1">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Geolocation Target</label>
                  
                  {/* Detect Location Button */}
                  <button type="button" onClick={getLocationFromBrowser} disabled={locationLoading}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 border border-cyan-500/30 transition-colors text-[10px] font-bold uppercase tracking-wider shadow-[0_0_10px_rgba(34,211,238,0.1)] group disabled:opacity-50"
                  >
                    {locationLoading ? <Loader2 size={12} className="animate-spin" /> : <LocateFixed size={12} className="group-hover:scale-110 transition-transform" />}
                    {locationLoading ? 'Scanning...' : 'Detect Auto'}
                  </button>
                </div>
                
                {/* Embedded Glass Map Card */}
                <div className="w-full h-[220px] rounded-xl overflow-hidden border border-white/10 shadow-inner bg-slate-950 relative z-0 group">
                  
                  <div className="absolute inset-0 border border-cyan-400/0 group-hover:border-cyan-400/30 rounded-xl transition-all duration-500 pointer-events-none z-20"></div>

                  {/* Safely bound Leaflet elements */}
                  <MapContainer center={[centerLat, centerLng]} zoom={14} className="w-full h-full outline-none">
                    <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>' />
                    <LocationClickPicker onMapClick={handleMapClick} />
                    <MapUpdater center={{lat: centerLat, lng: centerLng}} />
                    
                    {/* Replaced ref mapping using eventContext purely! */}
                    {hasValidCoordinates && (
                        <Marker draggable={true} eventHandlers={markerEventHandlers} position={[centerLat, centerLng]} icon={mapIcon} />
                    )}
                  </MapContainer>
                  
                  {/* Floating Click Instruction */}
                  <div className="absolute top-3 left-3 z-[400] bg-slate-900/80 backdrop-blur border border-white/10 px-3 py-1.5 rounded-lg shadow-lg pointer-events-none flex items-center gap-2">
                     <MapIcon size={12} className="text-cyan-400"/>
                     <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Drag pin or tap map</span>
                  </div>
                </div>
              </motion.div>

              {/* Coordinates & Reverse Geocoded Address UI */}
              <motion.div variants={childVariants} className="grid grid-cols-2 gap-3 mt-4">
                <div>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><MapPin size={14} className="text-slate-500 group-focus-within:text-cyan-400 transition-colors" /></div>
                    <input required type="number" step="any" placeholder="Latitude" className="w-full pl-8 pr-3 py-3 rounded-xl border border-white/10 bg-slate-900/40 text-white focus:bg-slate-800/80 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-400 transition-all outline-none text-xs font-mono"
                      value={formData.lat} onChange={(e) => setFormData({...formData, lat: e.target.value})} onBlur={() => fetchAddress(formData.lat, formData.lng)} />
                  </div>
                </div>
                <div>
                   <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Navigation size={14} className="text-slate-500 group-focus-within:text-cyan-400 transition-colors" /></div>
                    <input required type="number" step="any" placeholder="Longitude" className="w-full pl-8 pr-3 py-3 rounded-xl border border-white/10 bg-slate-900/40 text-white focus:bg-slate-800/80 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-400 transition-all outline-none text-xs font-mono"
                      value={formData.lng} onChange={(e) => setFormData({...formData, lng: e.target.value})} onBlur={() => fetchAddress(formData.lat, formData.lng)}/>
                  </div>
                </div>
              </motion.div>

              {/* Display Auto-Calculated Address */}
              <motion.div variants={childVariants} className="w-full relative">
                 <AnimatePresence>
                   {address && (
                     <motion.div key="address_tooltip" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="bg-slate-900/60 p-3 rounded-xl border border-white/5 border-l-4 border-l-cyan-500 shadow-inner">
                        <p className="text-[11px] text-slate-300 font-mono tracking-wide leading-relaxed line-clamp-2">
                          <strong className="text-cyan-400 uppercase tracking-widest mr-2">Pos:</strong>{address}
                        </p>
                     </motion.div>
                   )}
                 </AnimatePresence>
              </motion.div>

            </div>
          </div>

          <motion.div variants={childVariants} className="pt-6 border-t border-white/5">
            <button type="submit" disabled={loading || formData.lat === '' || formData.lng === '' || !formData.title || !formData.description}
              className="w-full relative overflow-hidden bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-black py-5 rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:shadow-[0_0_25px_rgba(6,182,212,0.5)] transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed group uppercase tracking-widest h-14"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-20 group-hover:translate-y-0 transition-transform duration-300"></div>
              {loading ? (
                <><Loader2 className="animate-spin relative z-10" size={20} /> <span className="relative z-10">Transmitting Data Layer...</span></>
              ) : (
                <><Send size={18} className="relative z-10 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /> <span className="relative z-10">Dispatch Protocol</span></>
              )}
            </button>
          </motion.div>

        </form>
      </motion.div>
    </div>
  );
}
