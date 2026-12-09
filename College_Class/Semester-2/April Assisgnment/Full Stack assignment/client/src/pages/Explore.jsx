import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Search, MapPinned, ChevronLeft, ChevronRight, 
  Building2, Activity, Globe, Download
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Explore = () => {
  const [pincodes, setPincodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({
    state: '',
    district: '',
    taluk: ''
  });
  const [meta, setMeta] = useState({ page: 1, total: 0, limit: 20 });
  
  const [availableStates, setAvailableStates] = useState([]);
  const [availableDistricts, setAvailableDistricts] = useState([]);
  const [availableTaluks, setAvailableTaluks] = useState([]);

  const API_BASE = 'http://localhost:5000/api';

  const fetchStates = async () => {
    try {
      const res = await axios.get(`${API_BASE}/states`);
      setAvailableStates(res.data);
    } catch (err) {
      console.error('Error fetching states', err);
    }
  };

  const fetchDistricts = async () => {
    if (!filters.state) return;
    try {
      const res = await axios.get(`${API_BASE}/states/${filters.state}/districts`);
      setAvailableDistricts(res.data);
    } catch (err) {
      console.error('Error fetching districts', err);
    }
  };

  const fetchTaluks = async () => {
    if (!filters.state || !filters.district) return;
    try {
      const res = await axios.get(`${API_BASE}/states/${filters.state}/districts/${filters.district}/taluks`);
      setAvailableTaluks(res.data);
    } catch (err) {
      console.error('Error fetching taluks', err);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/pincodes`, {
        params: {
          page: meta.page,
          search,
          ...filters
        }
      });
      setPincodes(res.data.data || []);
      setMeta(prev => ({ 
        ...prev, 
        total: res.data.total || 0
      }));
    } catch (err) {
      console.error('Error fetching pincodes', err);
      setPincodes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStates();
  }, []);

  useEffect(() => {
    fetchDistricts();
  }, [filters.state]);

  useEffect(() => {
    fetchTaluks();
  }, [filters.district]);

  useEffect(() => {
    fetchData();
  }, [meta.page, search, filters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => {
      const newFilters = { ...prev, [name]: value };
      if (name === 'state') {
        newFilters.district = '';
        newFilters.taluk = '';
        setAvailableDistricts([]);
        setAvailableTaluks([]);
      } else if (name === 'district') {
        newFilters.taluk = '';
        setAvailableTaluks([]);
      }
      return newFilters;
    });
    setMeta(prev => ({ ...prev, page: 1 }));
  };

  const totalPages = Math.ceil(meta.total / meta.limit);

  return (
    <div className="space-y-12">
      {/* Search & Filter - Clean Professional */}
      <section className="bg-white rounded-[3.5rem] p-12 border border-slate-100 shadow-[0_20px_60px_rgb(0,0,0,0.03)] group overflow-hidden relative">
         <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full -mr-32 -mt-32 animate-pulse"></div>
         <div className="relative z-10 space-y-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
               <div>
                  <h2 className="text-4xl font-black text-slate-950 tracking-tighter flex items-center gap-4">
                    <div className="p-3 bg-blue-50 rounded-2xl">
                      <Globe className="w-8 h-8 text-blue-600" />
                    </div>
                    Data Explorer
                  </h2>
                  <p className="text-slate-400 font-bold uppercase tracking-[0.25em] text-[10px] mt-2 pl-1">Traversing 154,821 validated entries</p>
               </div>
               
               <button 
                  onClick={() => {
                    const url = `${API_BASE}/export${filters.state ? `?state=${filters.state}` : ''}`;
                    window.location.href = url;
                  }}
                  className="flex items-center gap-4 bg-slate-900 hover:bg-black text-white px-8 py-5 rounded-[2.5rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-slate-900/10 transition-all active:scale-95 group"
               >
                  <Download className="w-5 h-5 group-hover:-translate-y-1 transition-transform" />
                  Download Snapshot (CSV)
               </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="relative group/search">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within/search:text-blue-600 transition-colors" />
                <input
                  type="text"
                  placeholder="Lookup Local Office..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-slate-50 text-slate-950 rounded-2xl pl-16 pr-6 py-5 outline-none border border-slate-100 focus:bg-white focus:ring-8 focus:ring-blue-500/5 transition-all font-bold text-lg placeholder:text-slate-200 shadow-sm"
                />
              </div>

              <select name="state" value={filters.state} onChange={handleFilterChange}
                className="w-full bg-slate-50 text-slate-950 rounded-2xl px-6 py-5 outline-none border border-slate-100 focus:bg-white transition-all font-black uppercase text-[11px] tracking-widest cursor-pointer shadow-sm"
              >
                <option value="">All States</option>
                {availableStates.map(s => <option key={s} value={s}>{s}</option>)}
              </select>

              <select name="district" value={filters.district} onChange={handleFilterChange} disabled={!filters.state}
                className="w-full bg-slate-50 text-slate-950 rounded-2xl px-6 py-5 outline-none border border-slate-100 focus:bg-white transition-all font-black uppercase text-[11px] tracking-widest cursor-pointer disabled:opacity-30 shadow-sm"
              >
                <option value="">All Districts</option>
                {availableDistricts.map(d => <option key={d} value={d}>{d}</option>)}
              </select>

              <select name="taluk" value={filters.taluk} onChange={handleFilterChange} disabled={!filters.district}
                className="w-full bg-slate-50 text-slate-950 rounded-2xl px-6 py-5 outline-none border border-slate-100 focus:bg-white transition-all font-black uppercase text-[11px] tracking-widest cursor-pointer disabled:opacity-30 shadow-sm"
              >
                <option value="">All Taluks</option>
                {availableTaluks.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
         </div>
      </section>

      {/* Database View */}
      <div className="bg-white rounded-[3.5rem] border border-slate-100 shadow-[0_20px_60px_rgb(0,0,0,0.02)] overflow-hidden min-h-[600px]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#fcfdfe] border-b border-slate-100">
                <th className="px-10 py-8 text-[11px] font-black text-slate-400 uppercase tracking-widest">Post Office Location</th>
                <th className="px-10 py-8 text-[11px] font-black text-slate-400 uppercase tracking-widest">Pincode ID</th>
                <th className="px-10 py-8 text-[11px] font-black text-slate-400 uppercase tracking-widest">Territory</th>
                <th className="px-10 py-8 text-[11px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                <th className="px-10 py-8 text-[11px] font-black text-slate-400 uppercase tracking-widest">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan="5" className="px-10 py-12 bg-slate-100/10"></td>
                  </tr>
                ))
              ) : pincodes && pincodes.length > 0 ? (
                pincodes.map((pin) => (
                  <tr key={pin._id} className="hover:bg-blue-50/30 transition-colors group">
                    <td className="px-10 py-8">
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center group-hover:bg-white transition-all shadow-sm">
                             <Building2 className="w-5 h-5 text-slate-400 group-hover:text-blue-600" />
                          </div>
                          <div>
                             <p className="font-black text-slate-900 group-hover:text-blue-600 transition-colors">{pin.officeName}</p>
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{pin.taluk}</p>
                          </div>
                       </div>
                    </td>
                    <td className="px-10 py-8">
                      <span className="px-4 py-2 bg-slate-100 text-slate-950 rounded-xl font-black text-sm border border-slate-200 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-all">
                         {pin.pincode}
                      </span>
                    </td>
                    <td className="px-10 py-8">
                       <p className="text-sm font-black text-slate-900">{pin.districtName}</p>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{pin.stateName}</p>
                    </td>
                    <td className="px-10 py-8">
                       <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${pin.deliveryStatus === 'Delivery' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-50 text-slate-400 border border-slate-100'}`}>
                          {pin.deliveryStatus === 'Delivery' && <Activity className="w-3 h-3" />}
                          {pin.deliveryStatus}
                       </div>
                    </td>
                    <td className="px-10 py-8">
                      <Link to={`/pincode/${pin.pincode}`} className="p-3 bg-white border border-slate-100 rounded-xl shadow-sm text-slate-400 hover:text-blue-600 hover:shadow-xl transition-all inline-block">
                        <ChevronRight className="w-5 h-5" />
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-10 py-24 text-center">
                     <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No records found matching query</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Dynamic Pagination */}
        <div className="px-10 py-10 bg-[#fcfdfe] border-t border-slate-100 flex items-center justify-between">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              Total <span className="text-slate-900">{meta.total.toLocaleString()}</span> Registry Entries Indexed
           </p>
           
           <div className="flex items-center gap-2">
              <button onClick={() => setMeta(prev => ({ ...prev, page: prev.page - 1 }))}
                disabled={meta.page === 1}
                className="w-14 h-14 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 hover:text-blue-600 disabled:opacity-30 disabled:cursor-not-allowed shadow-sm transition-all"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              
              <div className="px-8 h-14 bg-white border border-slate-100 rounded-2xl flex items-center justify-center shadow-inner">
                 <span className="text-xs font-black text-slate-900">PAGE {meta.page} / {totalPages || 1}</span>
              </div>

              <button onClick={() => setMeta(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={meta.page >= totalPages}
                className="w-14 h-14 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-slate-300 hover:text-blue-600 disabled:opacity-30 disabled:cursor-not-allowed shadow-sm transition-all"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Explore;
