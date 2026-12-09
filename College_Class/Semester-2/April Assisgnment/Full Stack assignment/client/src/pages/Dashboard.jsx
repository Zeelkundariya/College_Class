import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';
import { 
  Mail, MapPinned, Truck, Building2, Search, Globe, Info, TrendingUp, ShieldCheck, 
  Map, ChevronRight, PieChart as PieChartIcon, BarChart2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const COLORS = ['#2563eb', '#3b82f6', '#60a5fa', '#94a3b8', '#1e3a8a'];

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [stateDist, setStateDist] = useState([]);
  const [deliveryDist, setDeliveryDist] = useState(null);
  const [quickSearch, setQuickSearch] = useState('');
  const API_BASE = 'http://localhost:5000/api';

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsRes = await axios.get(`${API_BASE}/stats`);
        setStats(statsRes.data);

        const stateRes = await axios.get(`${API_BASE}/stats/state-distribution`);
        setStateDist(stateRes.data.slice(0, 10)); // Top 10

        const deliveryRes = await axios.get(`${API_BASE}/stats/delivery-distribution`);
        setDeliveryDist([
          { name: 'Delivery Active', value: deliveryRes.data.delivery },
          { name: 'Non-Delivery', value: deliveryRes.data.nonDelivery }
        ]);
      } catch (err) {
        console.error('Error fetching dashboard stats', err);
      }
    };
    fetchData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (quickSearch) {
      navigate(`/explore?search=${quickSearch}`);
    }
  };

  const Card = ({ title, value, icon: Icon, color, detail }) => (
    <div className="bg-white border border-slate-100 p-10 rounded-[2.5rem] shadow-[0_4px_20px_rgb(0,0,0,0.02)] hover:shadow-[0_20px_50px_rgb(0,0,0,0.06)] transition-all duration-500 group border-b-4" style={{ borderBottomColor: color }}>
      <div className="flex items-start justify-between mb-8">
        <div className="p-4 rounded-3xl bg-slate-50 border border-slate-100 flex items-center justify-center">
          <Icon className="w-8 h-8" style={{ color: color }} />
        </div>
        <div className="flex items-center gap-1.5 bg-blue-50 px-3 py-1.5 rounded-full text-[10px] font-black text-blue-600 uppercase tracking-widest border border-blue-100">
           Official <ShieldCheck className="w-3 h-3" />
        </div>
      </div>
      <div>
        <p className="text-slate-400 text-[10px] font-black tracking-[0.25em] uppercase mb-1.5">{title}</p>
        <div className="flex items-baseline gap-2">
           <h4 className="text-5xl font-black text-slate-900 tracking-tighter leading-none mb-1">
             {value?.toLocaleString() || '0'}
           </h4>
        </div>
        <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between">
           <div className="flex items-center gap-2">
              <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">{detail}</span>
           </div>
           <TrendingUp className="w-4 h-4 text-blue-500" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-12">
      {/* Hero Control Console - Clean High-Fidelity */}
      <section className="relative bg-white rounded-[3.5rem] p-16 overflow-hidden border border-slate-100 shadow-[0_20px_60px_rgb(0,0,0,0.04)]">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-blue-50/50 blur-[120px] rounded-full -mr-64 -mt-64"></div>
        
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-10">
            <div className="flex items-center gap-6">
               <div className="w-20 h-20 rounded-[2rem] bg-white p-3.5 shadow-2xl shadow-blue-900/10 border border-slate-50 flex items-center justify-center">
                  <img src="/logo.png" alt="Logo" className="w-12 h-12 object-contain" />
               </div>
               <div className="space-y-1">
                  <h3 className="text-blue-600 font-black tracking-[0.3em] text-[11px] uppercase leading-none">India Post Hub</h3>
                  <p className="text-slate-400 text-xs font-bold tracking-tight">National Logistics Directory</p>
               </div>
            </div>

            <div className="space-y-4">
              <h1 className="text-7xl font-black text-slate-900 tracking-tighter leading-[0.9]">
                National <br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500">Data Grid.</span>
              </h1>
              <p className="text-slate-500 text-xl font-medium leading-relaxed max-w-md">
                Interfacing with 154,821 validated nodes across 35 administrative territories.
              </p>
            </div>
            
            <div className="flex items-center gap-5 pt-4">
               <div className="px-5 py-2.5 bg-blue-50 rounded-2xl text-blue-600 text-[11px] font-black uppercase tracking-widest border border-blue-100 shadow-sm">
                 Status: Active Registry
               </div>
               <div className="text-slate-300 font-bold text-xs uppercase tracking-widest">v2.4.0 Certified</div>
            </div>
          </div>

          <div className="bg-white p-12 rounded-[4rem] shadow-[0_20px_60px_rgb(0,0,0,0.05)] border border-slate-100">
            <div className="mb-10">
               <h3 className="text-slate-900 font-black text-3xl flex items-center gap-5 tracking-tighter">
                 <div className="p-3 bg-blue-50 rounded-2xl">
                   <Search className="w-7 h-7 text-blue-600" />
                 </div>
                 Regional Query
               </h3>
            </div>
            <form onSubmit={handleSearch} className="space-y-6">
              <div className="relative group">
                 <input 
                   type="text" 
                   placeholder="City, ZIP or Post Office..."
                   value={quickSearch}
                   onChange={(e) => setQuickSearch(e.target.value)}
                   className="w-full bg-slate-50 text-slate-950 rounded-[2.5rem] pl-10 pr-6 py-8 outline-none text-2xl font-black border border-slate-100 focus:bg-white focus:ring-8 focus:ring-blue-500/5 transition-all placeholder:text-slate-200"
                 />
              </div>
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-8 rounded-[2.5rem] font-black text-2xl transition-all active:scale-95 shadow-2xl shadow-blue-600/30 flex items-center justify-center gap-5 group">
                 Initialize Search
                 <ChevronRight className="w-7 h-7 group-hover:translate-x-1 transition-transform" />
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Stats Summary Elite Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <Card title="Postal Points" value={stats?.totalPincodes} icon={MapPinned} color="#2563eb" detail="Global Network" />
        <Card title="Territories" value={stats?.totalStates} icon={Map} color="#4f46e5" detail="Unified Map" />
        <Card title="Fleet Nodes" value={stats?.deliveryOffices} icon={Truck} color="#10b981" detail="Home Access" />
        <Card title="Support Hubs" value={stats?.nonDeliveryOffices} icon={Building2} color="#f43f5e" detail="Branch Network" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-12">
        <div className="xl:col-span-2 bg-white border border-slate-100 p-16 rounded-[4rem] shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between mb-12 px-4">
            <div>
              <h3 className="text-3xl font-black text-slate-900 flex items-center gap-6 tracking-tighter">
                <BarChart2 className="w-10 h-10 text-blue-600 bg-blue-50 p-2.5 rounded-2xl shadow-sm" />
                Network Density
              </h3>
              <p className="text-slate-400 text-sm mt-1 uppercase font-bold tracking-[0.25em] pl-[64px]">Volume by administrative territory</p>
            </div>
          </div>
          <div className="h-[450px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stateDist} margin={{ bottom: 80 }}>
                <CartesianGrid strokeDasharray="8 8" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="state" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 900}} 
                  interval={0}
                  angle={-45}
                  textAnchor="end"
                  height={100}
                />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #f1f5f9', borderRadius: '24px', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.05)' }}
                  itemStyle={{ color: '#2563eb', fontWeight: 900 }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[18, 18, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-100 p-12 rounded-[4rem] shadow-sm flex flex-col items-center">
          <div className="mb-10 text-center">
            <h3 className="text-3xl font-black text-slate-900 flex flex-col items-center gap-5 tracking-tighter text-center">
              <PieChartIcon className="w-10 h-10 text-blue-600 bg-blue-50 p-2.5 rounded-2xl shadow-sm mb-1" />
              Service Mix
            </h3>
            <p className="text-slate-400 text-[10px] mt-1 uppercase font-black tracking-[0.3em] text-center">Capability Analysis</p>
          </div>
          <div className="h-[400px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={deliveryDist || []}
                  cx="50%"
                  cy="50%"
                  innerRadius="62%"
                  outerRadius="82%"
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                  cornerRadius={10}
                  startAngle={90}
                  endAngle={450}
                  animationBegin={0}
                  animationDuration={1500}
                >
                  {deliveryDist?.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={index === 0 ? '#2563eb' : '#e2e8f0'} 
                      className="hover:opacity-80 transition-opacity cursor-pointer focus:outline-none"
                    />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ backgroundColor: '#fff', border: 'none', borderRadius: '16px', boxShadow: '0 10px 30px -5px rgb(0 0 0 / 0.1)' }}
                   itemStyle={{ fontWeight: '900', fontSize: '12px' }}
                />
                <Legend 
                  iconType="circle" 
                  layout="horizontal" 
                  align="center" 
                  verticalAlign="bottom" 
                  wrapperStyle={{ paddingTop: '40px', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em', color: '#64748b' }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
