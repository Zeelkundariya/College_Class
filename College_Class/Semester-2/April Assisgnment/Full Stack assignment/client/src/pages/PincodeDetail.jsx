import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  ArrowLeft, MapPin, Building, Activity, Send, Globe, Map, 
  MapPinned, Truck, Building2, ChevronRight, ShieldCheck,
  Database, Layout, Info, Server, Cpu, Search
} from 'lucide-react';

const PincodeDetail = () => {
  const { pincode } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const API_BASE = 'http://localhost:5000/api';

  useEffect(() => {
    axios.get(`${API_BASE}/pincode/${pincode}`)
      .then(res => {
        setData(res.data);
        setLoading(false);
      })
      .catch(err => {
        setLoading(false);
      });
  }, [pincode]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-screen bg-white">
      <div className="relative">
         <div className="w-24 h-24 border-4 border-blue-100 rounded-full"></div>
         <div className="w-24 h-24 border-4 border-blue-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
      </div>
      <p className="mt-10 text-slate-400 font-black uppercase tracking-[0.4em] text-[10px]">Synchronizing Registry...</p>
    </div>
  );

  if (!data) return (
     <div className="flex flex-col items-center justify-center h-screen space-y-12 bg-white">
      <div className="w-32 h-32 bg-slate-50 rounded-[3rem] flex items-center justify-center border border-slate-100 shadow-inner">
         <Info className="w-12 h-12 text-slate-300" />
      </div>
      <div className="text-center group px-8">
         <h3 className="text-4xl font-black text-slate-950 tracking-tighter mb-4">Node Not Indexed</h3>
         <p className="text-slate-400 font-bold uppercase tracking-widest text-xs opacity-60">System could not locate ID: {pincode}</p>
      </div>
      <button 
        onClick={() => navigate('/explore')}
        className="px-12 py-6 bg-slate-950 rounded-[2.5rem] hover:bg-blue-600 text-white font-black transition-all shadow-2xl hover:shadow-blue-600/30 flex items-center gap-5 group"
      >
        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-2 transition-transform" />
        RE-ENTER EXPLORER
      </button>
    </div>
  );

  const InfoRow = ({ label, value, icon: Icon, color, bg }) => (
    <div className="bg-white border border-slate-100 p-10 rounded-[3.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.02)] hover:shadow-[0_30px_70px_rgb(0,0,0,0.08)] transition-all duration-700 group relative overflow-hidden">
      <div className={`absolute top-0 right-0 w-40 h-40 ${bg} opacity-[0.03] rounded-full -mr-20 -mt-20 group-hover:scale-150 transition-transform duration-1000`}></div>
      <div className="flex items-start justify-between mb-10 relative z-10">
        <div className={`p-5 rounded-[2rem] ${bg} shadow-2xl shadow-slate-900/10 flex items-center justify-center group-hover:rotate-6 transition-transform duration-500`}>
          <Icon className="w-10 h-10 text-white" />
        </div>
        <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest rounded-full border border-slate-100 group-hover:bg-blue-50 group-hover:text-blue-600 group-hover:border-blue-100 transition-all">
           TIER-1 NODE <ShieldCheck className="w-3 h-3" />
        </div>
      </div>
      <div className="relative z-10">
        <p className="text-slate-300 text-[10px] font-black tracking-[0.35em] uppercase mb-3 leading-none">{label}</p>
        <h4 className="text-4xl font-black text-slate-950 tracking-tighter leading-tight group-hover:text-blue-600 transition-colors">
          {value || 'NULL'}
        </h4>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 max-w-[1100px] mx-auto pb-40 px-8">
      {/* Top Professional Header Bar */}
      <div className="flex items-center justify-between py-4 mt-2">
        <div className="flex items-center gap-3">
           <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]"></div>
           <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.25em]">Registry Status: Online</span>
        </div>
        <div className="relative group min-w-[280px]">
           <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-300 group-focus-within:text-blue-600 transition-colors" />
           <input 
             type="text" 
             placeholder="Global system lookup..."
             className="w-full bg-slate-50/50 border border-slate-100 rounded-full pl-12 pr-6 py-2.5 text-[11px] font-bold outline-none focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all"
             onKeyDown={(e) => {
                if (e.key === 'Enter') navigate(`/explore?search=${e.target.value}`);
             }}
           />
        </div>
      </div>

      {/* The Master Control Card */}
      <header className="bg-white rounded-[3rem] p-12 border border-slate-100 shadow-[0_20px_50px_-10px_rgb(0,0,0,0.03)] relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-[700px] h-[700px] bg-blue-50/30 blur-[150px] rounded-full -mr-80 -mt-80"></div>
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div className="space-y-8">
             <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-600/30 relative group-hover:scale-105 transition-transform duration-700">
                   <div className="absolute inset-0 bg-white/10 rounded-2xl"></div>
                   <Activity className="w-8 h-8 text-white relative z-10" />
                </div>
                <div className="space-y-1">
                   <h3 className="text-blue-600 font-black text-[10px] tracking-[0.3em] uppercase leading-none">Authenticated Node</h3>
                   <p className="text-slate-400 text-[10px] font-bold tracking-tight uppercase opacity-40 leading-none">National Postal Registry System</p>
                </div>
             </div>
             
             <div className="space-y-2">
                <h1 className="text-7xl font-black text-slate-950 tracking-tighter leading-none mb-2">
                  {data.pincode}
                </h1>
                <div className="flex items-center gap-5">
                   <div className="h-8 w-1.5 bg-blue-600 rounded-full shadow-md shadow-blue-600/20"></div>
                   <p className="text-3xl font-black text-slate-900 tracking-tighter leading-none">
                     {data.officeName}
                   </p>
                </div>
             </div>

             <div className="flex items-center gap-3 pt-2">
                <Link to="/explore" className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-slate-300 hover:text-blue-600 transition-colors">
                   Registry <ChevronRight className="w-2.5 h-2.5" /> Node
                </Link>
             </div>
          </div>

          <div className="bg-slate-50/50 p-10 rounded-[3.5rem] border border-slate-100/50 backdrop-blur-md self-stretch lg:self-center min-w-[340px] flex flex-col items-center justify-center text-center space-y-8 group-hover:bg-white transition-all duration-700 shadow-inner">
             <div className={`px-8 py-4 rounded-full border-2 flex items-center gap-3 transition-all duration-500 ${data.deliveryStatus === 'Delivery' ? 'border-emerald-100 bg-white text-emerald-600 shadow-lg shadow-emerald-500/5' : 'border-slate-100 bg-white text-slate-400 shadow-sm'}`}>
                <div className={`w-3 h-3 rounded-full ${data.deliveryStatus === 'Delivery' ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.8)] animate-pulse' : 'bg-slate-200'}`}></div>
                <span className="text-[11px] font-black uppercase tracking-[0.25em]">
                   {data.deliveryStatus} Integrated
                </span>
             </div>
             <div className="space-y-3 opacity-70">
                <p className="text-slate-400 text-[9px] font-black uppercase tracking-[0.3em]">Operational Status: Certified</p>
                <div className="flex gap-1.5 justify-center">
                   {[1,2,3,4,5].map(i => <div key={i} className="w-6 h-1.5 bg-blue-600 rounded-full opacity-20"></div>)}
                </div>
             </div>
          </div>
        </div>
      </header>

      {/* Grid Architecture */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <InfoRow label="Regional State" value={data.stateName} icon={Globe} color="text-blue-600" bg="bg-blue-600" />
        <InfoRow label="District Registry" value={data.districtName} icon={Map} color="text-blue-600" bg="bg-blue-600" />
        <InfoRow label="Taluk Node" value={data.taluk} icon={MapPinned} color="text-blue-600" bg="bg-blue-600" />
        <InfoRow label="Office Architecture" value={data.officeType} icon={Layout} color="text-blue-600" bg="bg-blue-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
         {/* System Parameters Panel */}
         <div className="lg:col-span-8 bg-white border border-slate-100 p-10 rounded-[3rem] shadow-[0_15px_40px_-10px_rgb(0,0,0,0.02)] relative group">
            <div className="absolute top-0 left-0 w-2 h-full bg-blue-600 rounded-s-full"></div>
            <div className="flex items-center justify-between mb-12">
               <div className="flex items-center gap-5">
                  <div className="p-3.5 bg-slate-950 rounded-[1.2rem] shadow-lg">
                     <Database className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-950 tracking-tighter">System Administrative Parameters</h3>
                    <p className="text-slate-400 text-[9px] font-bold uppercase tracking-widest opacity-60">Directory Backbone Verification</p>
                  </div>
               </div>
               <div className="hidden sm:flex gap-3">
                  <div className="w-10 h-10 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-center translate-y-2 group-hover:translate-y-0 transition-all duration-500"><Server className="w-4 h-4 text-slate-300" /></div>
                  <div className="w-10 h-10 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-center transition-all duration-700 shadow-sm"><Cpu className="w-4 h-4 text-slate-300" /></div>
               </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
               <div className="space-y-3">
                  <p className="text-slate-300 text-[10px] font-black uppercase tracking-[0.35em]">Division Path</p>
                  <p className="text-xl font-black text-slate-950 tracking-tighter uppercase leading-tight">{data.divisionName}</p>
               </div>
               <div className="space-y-3 border-x border-slate-50 px-8">
                  <p className="text-slate-300 text-[10px] font-black uppercase tracking-[0.35em]">Regional Center</p>
                  <p className="text-xl font-black text-slate-950 tracking-tighter uppercase leading-tight">{data.regionName}</p>
               </div>
               <div className="space-y-3 pl-8">
                  <p className="text-slate-300 text-[10px] font-black uppercase tracking-[0.35em]">Service Circle</p>
                  <p className="text-xl font-black text-slate-950 tracking-tighter uppercase leading-tight">{data.circleName}</p>
               </div>
            </div>
         </div>

         {/* Logistic Capabilities Side Card */}
         <div className="lg:col-span-4 bg-blue-600 rounded-[4rem] p-14 text-white shadow-[0_40px_80px_-20px_rgba(37,99,235,0.3)] flex flex-col justify-between group relative overflow-hidden h-full min-h-[440px]">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800"></div>
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-3xl rounded-full -mr-32 -mt-32"></div>
            
            <div className="relative z-10 space-y-10">
               <div className="bg-white/10 w-20 h-20 rounded-[1.8rem] flex items-center justify-center group-hover:scale-110 transition-transform duration-700 border border-white/5 backdrop-blur-sm">
                  <Truck className="w-10 h-10 text-white" />
               </div>
               <div className="space-y-6">
                  <h3 className="text-4xl font-black tracking-tighter leading-none">Logistics<br />Capabilities</h3>
                  <p className="text-blue-100 font-bold leading-relaxed text-sm opacity-60">Authenticated as a premium node within the National Integrated System Network. Physical delivery validation: ACTIVE.</p>
               </div>
            </div>
            
            <div className="relative z-10 pt-10 border-t border-white/10">
               <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-200 opacity-60">Node Verification</p>
                    <p className="font-black text-white text-lg tracking-widest">#PN-{data.pincode}</p>
                  </div>
                  <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center border border-white/10">
                    <ShieldCheck className="w-6 h-6 text-white" />
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default PincodeDetail;
