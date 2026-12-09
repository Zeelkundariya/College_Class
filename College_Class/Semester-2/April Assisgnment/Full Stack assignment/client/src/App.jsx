import React from 'react'
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, Compass, Database, Info, Globe, ShieldCheck, 
  Settings, LogOut, Search, User
} from 'lucide-react'
import { AuthProvider, useAuth } from './context/AuthContext'
import Dashboard from './pages/Dashboard'
import Explore from './pages/Explore'
import PincodeDetail from './pages/PincodeDetail'
import About from './pages/About'
import Landing from './pages/Landing'

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null; // Elite loader
  if (!user) return <Navigate to="/" />;
  return children;
};

function AppContent() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const isLanding = location.pathname === '/';

  return (
    <div className="min-h-screen bg-white text-slate-900 flex font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Sidebar - Only visible for authenticated admins */}
      {user && !isLanding && (
        <nav className="w-85 bg-[#fcfdfe] border-r border-slate-100 p-10 flex flex-col fixed h-full hidden lg:flex z-50">
          <div className="flex items-center gap-4 mb-20 group cursor-pointer">
             <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center shadow-xl shadow-blue-900/5 group-hover:scale-105 transition-transform duration-500 border border-slate-50">
                <img src="/logo.png" alt="Logo" className="w-10 h-10 object-contain" />
             </div>
             <div>
                <h1 className="text-2xl font-black text-slate-950 tracking-tighter leading-none">PinPoint <span className="text-blue-600">Pro</span></h1>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1.5 opacity-60">National System</p>
             </div>
          </div>
          
          <div className="flex-1 space-y-4">
            {[
              { to: '/dashboard', icon: LayoutDashboard, label: 'Analytics Hub' },
              { to: '/explore', icon: Compass, label: 'Explore Registry' },
              { to: '/about', icon: Info, label: 'System Overview' },
            ].map(({ to, icon: Icon, label }) => (
              <NavLink 
                key={to}
                to={to} 
                className={({ isActive }) => `flex items-center px-8 py-5 rounded-3xl transition-all font-black text-sm ${isActive ? 'bg-blue-600 text-white shadow-2xl shadow-blue-600/30' : 'hover:bg-blue-50/50 text-slate-400 hover:text-blue-600'}`}
              >
                <Icon className="w-5 h-5 mr-4" />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>

          <div className="pt-10 border-t border-slate-50 space-y-4">
             <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
                   <User className="w-5 h-5" />
                </div>
                <div>
                   <p className="text-xs font-black text-slate-950">{user.name || 'System Admin'}</p>
                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Status: Authorized</p>
                </div>
             </div>
             <button 
               onClick={logout}
               className="w-full flex items-center px-8 py-5 rounded-3xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-all font-black text-sm"
             >
                <LogOut className="w-5 h-5 mr-4" />
                <span>Terminate Session</span>
             </button>
          </div>
        </nav>
      )}

      {/* Global Lite Header - Only visible for authenticated admins */}
      {user && !isLanding && (
        <header className="fixed top-0 left-85 right-0 h-24 bg-white/80 backdrop-blur-xl border-b border-slate-100 z-40 hidden lg:flex items-center justify-between px-16">
           <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Registry Status: Online</span>
              </div>
           </div>
           
           <div className="flex items-center gap-6">
              <div className="relative group">
                 <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-200 group-focus-within:text-blue-600" />
                 <input 
                   type="text" 
                   placeholder="Global system lookup..."
                   className="bg-slate-50/50 border border-slate-100 rounded-2xl pl-10 pr-6 py-2.5 text-xs font-bold outline-none focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all w-64"
                 />
              </div>
           </div>
        </header>
      )}

      {/* Main Content Area */}
      <main className={`flex-1 ${(!user || isLanding) ? 'ml-0 pt-0 p-0' : 'lg:ml-85 pt-24 lg:pt-32 p-4 lg:p-16 mb-24 lg:mb-0'} bg-white min-h-screen`}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/explore" element={<ProtectedRoute><Explore /></ProtectedRoute>} />
          <Route path="/pincode/:pincode" element={<ProtectedRoute><PincodeDetail /></ProtectedRoute>} />
          <Route path="/about" element={<ProtectedRoute><About /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  )
}

export default App
