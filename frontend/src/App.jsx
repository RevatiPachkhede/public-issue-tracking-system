import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import SubmitComplaint from './pages/SubmitComplaint';
import Dashboard from './pages/Dashboard';
import MapPage from './pages/MapPage';
import Login from './pages/Login';
import Register from './pages/Register';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';

function App() {
  return (
    <Router>
      <div className="flex min-h-screen bg-gradient-mesh text-slate-200 font-sans selection:bg-cyan-500/30 overflow-hidden relative">
        {/* Animated Glow Globes behind content */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-cyan-600/20 blur-[120px] pointer-events-none mix-blend-screen"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/20 blur-[120px] pointer-events-none mix-blend-screen"></div>

        <AuthProvider>
          <Sidebar />
          <main className="flex-1 lg:ml-64 p-4 md:p-8 overflow-y-auto w-full h-screen z-10 relative">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/" element={<Home />} />
              <Route path="/submit" element={
                 <PrivateRoute>
                    <SubmitComplaint />
                 </PrivateRoute>
              } />
              <Route path="/dashboard" element={
                 <PrivateRoute>
                    <Dashboard />
                 </PrivateRoute>
              } />
              <Route path="/map" element={<MapPage />} />
            </Routes>
          </main>
        </AuthProvider>
        
        {/* Premium Toaster injected globally */}
        <Toaster 
          position="bottom-right"
          toastOptions={{
            style: {
              background: 'rgba(15, 23, 42, 0.95)',
              color: '#f8fafc',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
              fontFamily: 'inherit',
              padding: '16px',
            },
            success: {
              iconTheme: { primary: '#22d3ee', secondary: '#0f172a' },
            },
            error: {
              iconTheme: { primary: '#f43f5e', secondary: '#0f172a' },
            }
          }}
        />
      </div>
    </Router>
  );
}

export default App;
