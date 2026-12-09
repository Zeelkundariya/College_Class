import React, { useState, useEffect } from 'react';
import { ShieldCheck, ArrowRight, Database, Globe, Cpu, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Landing = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [serverStatus, setServerStatus] = useState('Checking Security Hub...');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const checkServer = async () => {
      try {
        await axios.get('http://localhost:5000/api/auth/check');
        setServerStatus('ONLINE: Security Registry Stabilized');
      } catch (err) {
        setServerStatus('STANDBY: Hub Initializing (Ensure server is running)');
      }
    };
    checkServer();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Quick validation before registry submission
    if (!formData.email.includes('@')) {
       return setError('Invalid Administrative Format: Requires @gmail.com');
    }

    try {
      console.log("Registry Access Request Initiated...");
      if (isLogin) {
        await login(formData.email, formData.password);
      } else {
        await register(formData.name, formData.email, formData.password);
      }
      console.log("Registry Gateway Synchronized. Redirecting to Hub...");
      navigate('/dashboard');
    } catch (err) {
      console.error("Registry Gate Rejection Trace:", err);
      const msg = err.response?.data?.error || err.response?.data?.message || err.message;
      setError(`Master Registry Rejection: ${msg}`);
    }
  };

  return (
    <div className="min-h-screen bg-white overflow-hidden relative selection:bg-blue-100 selection:text-blue-900">
      {/* Cinematic Background Elements */}
      <div className="absolute top-0 right-0 w-[1200px] h-[1200px] bg-blue-50/50 blur-[180px] rounded-full -mr-64 -mt-64 -z-10 animate-pulse duration-[10s]"></div>
      <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-indigo-50/50 blur-[150px] rounded-full -ml-32 -mb-32 -z-10"></div>

      <div className="container mx-auto px-8 lg:px-20 min-h-screen flex flex-col pt-10">
        
        {/* Elite Header */}
        <nav className="flex items-center justify-between mb-24 relative z-50">
          <div className="flex items-center gap-4 group cursor-pointer">
             <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center shadow-2xl shadow-blue-600/30 group-hover:scale-105 transition-transform">
                <Globe className="w-8 h-8 text-white" />
             </div>
             <div>
                <h1 className="text-2xl font-black text-slate-950 tracking-tighter leading-none">PinPoint <span className="text-blue-600">Pro</span></h1>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1.5 opacity-60">National Registry Entry</p>
             </div>
          </div>
          <div className="hidden md:flex flex-col items-end gap-1">
            <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">Official Portal Gateway</span>
            <div className="flex items-center gap-2">
               <div className={`w-1.5 h-1.5 rounded-full ${serverStatus.includes('ONLINE') ? 'bg-emerald-500 shadow-[0_0_10px_rgb(16,185,129,0.5)]' : 'bg-slate-300 animate-pulse'}`}></div>
               <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{serverStatus}</span>
            </div>
          </div>
        </nav>

        {/* Global Access Hub Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center flex-1 pb-20 relative z-10">
          
          <div className="space-y-12">
            <div className="inline-flex items-center gap-3 bg-white px-5 py-2.5 rounded-full border border-slate-100 shadow-xl shadow-blue-900/5 mb-2">
              <ShieldCheck className="w-5 h-5 text-blue-600" />
              <span className="text-blue-600 text-[10px] font-black uppercase tracking-[0.4em]">Operational Security Hub</span>
            </div>
            
            <div className="space-y-6">
              <h1 className="text-[6.5rem] font-black text-slate-950 tracking-tighter leading-[0.85] select-none">
                National <br /><span className="text-blue-600">Digital Gate.</span>
              </h1>
              <p className="text-slate-400 text-2xl font-bold tracking-tight max-w-xl leading-relaxed opacity-80 mt-10">
                Authorized entry required to traverse the <span className="text-slate-950">154,821-node administrative registry</span>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-10 pt-10">
               <div className="flex items-center gap-4">
                  <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl"><Database className="w-5 h-5 text-slate-400" /></div>
                  <div>
                    <p className="text-xl font-black text-slate-900 tracking-tighter leading-none">154k+</p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Valid Nodes</p>
                  </div>
               </div>
               <div className="flex items-center gap-4">
                  <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl"><Cpu className="w-5 h-5 text-slate-400" /></div>
                  <div>
                    <p className="text-xl font-black text-slate-900 tracking-tighter leading-none">0.02ms</p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Access Latency</p>
                  </div>
               </div>
            </div>
          </div>

          {/* Secure Administrative Auth Card */}
          <div className="bg-white border border-slate-100 p-16 rounded-[4.5rem] shadow-[0_40px_120px_rgba(37,99,235,0.06)] relative group overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-[8px] bg-gradient-to-r from-blue-600 via-indigo-500 to-blue-600"></div>
             
             <div className="text-center mb-12">
                <h3 className="text-4xl font-black text-slate-950 tracking-tighter mb-4">
                  {isLogin ? 'System Login' : 'Admin Enrollment'}
                </h3>
                <p className="text-slate-400 text-sm font-bold uppercase tracking-widest leading-none">Enter high-fidelity credentials</p>
             </div>

             <form onSubmit={handleSubmit} className="space-y-8">
               {error && (
                 <div className="p-6 bg-rose-50 border border-rose-100 rounded-[2rem] text-rose-600 text-[11px] font-black text-center flex items-center justify-center gap-4 leading-relaxed tracking-tight group">
                   <AlertTriangle className="w-6 h-6 shrink-0 group-hover:scale-110 transition-transform" />
                   {error}
                 </div>
               )}

               {!isLogin && (
                 <div className="space-y-2 translate-y-0 animate-in fade-in slide-in-from-top-4 duration-500">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Administrative Name</label>
                   <input 
                     type="text" 
                     placeholder="ENTER YOUR NAME"
                     required
                     className="w-full bg-slate-50 border border-slate-100 rounded-3xl px-8 py-5 text-lg font-bold outline-none focus:bg-white focus:ring-8 focus:ring-blue-500/5 transition-all text-slate-900 placeholder:text-slate-300"
                     value={formData.name}
                     onChange={(e) => setFormData({...formData, name: e.target.value})}
                   />
                 </div>
               )}

               <div className="space-y-2">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Administrative Email (@gmail.com)</label>
                 <input 
                   type="email" 
                   placeholder="ENTER YOUR EMAIL"
                   required
                   className="w-full bg-slate-50 border border-slate-100 rounded-3xl px-8 py-5 text-lg font-bold outline-none focus:bg-white focus:ring-8 focus:ring-blue-500/5 transition-all text-slate-900 placeholder:text-slate-300"
                   value={formData.email}
                   onChange={(e) => setFormData({...formData, email: e.target.value})}
                 />
               </div>

               <div className="space-y-2">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Registry Password</label>
                 <input 
                   type="password" 
                   placeholder="••••••••••••"
                   required
                   className="w-full bg-slate-50 border border-slate-100 rounded-3xl px-8 py-5 text-lg font-bold outline-none focus:bg-white focus:ring-8 focus:ring-blue-500/5 transition-all text-slate-900 placeholder:text-slate-300"
                   value={formData.password}
                   onChange={(e) => setFormData({...formData, password: e.target.value})}
                 />
               </div>

               <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 rounded-3xl font-black text-xl transition-all active:scale-95 shadow-2xl shadow-blue-600/30 flex items-center justify-center gap-4 group">
                 {isLogin ? 'Initialize System' : 'Complete Enrollment'}
                 <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
               </button>
             </form>

             <div className="mt-12 pt-10 border-t border-slate-50 flex flex-col items-center gap-6">
                <button 
                  type="button"
                  onClick={() => { setIsLogin(!isLogin); setError(''); }}
                  className="text-[11px] font-black text-slate-400 hover:text-blue-600 uppercase tracking-widest flex items-center gap-3 transition-colors underline underline-offset-8"
                >
                  {isLogin ? 'Request New Enrollment' : 'Access Credentials'}
                </button>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.4em]">99.9% Operational Integrity</span>
                </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Landing;
