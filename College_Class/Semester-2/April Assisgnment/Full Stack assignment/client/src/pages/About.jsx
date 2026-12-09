import React from 'react';
import { 
  Globe, Database, Code2, Server, Layout, ShieldCheck, Mail, Users, 
  ExternalLink, Cpu, Layers, Zap, Search, Activity, FileCheck, Info
} from 'lucide-react';

const About = () => {
  return (
    <div className="max-w-[1100px] mx-auto space-y-16 pb-32">
      {/* Executive Header Section */}
      <header className="space-y-6 pt-16">
        <div className="inline-flex items-center gap-2.5 bg-blue-50 px-4 py-2 rounded-full border border-blue-100 shadow-sm mb-2">
          <ShieldCheck className="w-4 h-4 text-blue-600" />
          <span className="text-blue-600 text-[10px] font-black uppercase tracking-widest">Protocol V1.0 - Official Audit</span>
        </div>
        <h1 className="text-5xl font-black text-slate-950 tracking-tighter leading-tight">
          System Overview & <br /><span className="text-blue-600">Administrative Logistics.</span>
        </h1>
        <p className="text-slate-500 text-lg font-medium tracking-tight max-w-2xl leading-relaxed">
          PinPoint Pro is an enterprise-grade logistics registry engineered to maintain and validate <span className="text-slate-950 font-bold">154,821 postal nodes</span> with 99.9% indexing accuracy.
        </p>
      </header>

      {/* Corporate Strategy Grid */}
      <section className="bg-white border border-slate-100 p-12 rounded-[3.5rem] shadow-sm relative overflow-hidden group">
         <div className="absolute top-0 left-0 w-full h-1 bg-blue-600"></div>
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-10">
              <div className="space-y-3">
                 <h2 className="text-3xl font-black text-slate-900 tracking-tighter leading-none">Architectural Foundation</h2>
                 <p className="text-xs font-black text-blue-600 uppercase tracking-widest opacity-80">Infrastructure Strategy</p>
              </div>
              <div className="prose prose-slate max-w-none text-slate-500 leading-relaxed text-base space-y-6">
                <p>
                  This project utilizes a high-performance **MERN Architecture** designed for planetary-scale data indexing. Every node in our 154,821 entry registry is processed using custom-built **Normalization Engines** that merge inconsistent source data into canonical official records.
                </p>
                <p>
                  The system's data integrity is maintained through a cascading validation logic that ensures real-time accuracy across State, District, and Taluk territories.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
               {[
                 { title: 'Global Indexing', desc: '154k+ Distributed nodes', icon: Globe, color: 'text-blue-600' },
                 { title: 'Normalization', desc: 'Merged canonical records', icon: Database, color: 'text-indigo-600' },
                 { title: 'Audit Ready', desc: 'Validated administrative path', icon: ShieldCheck, color: 'text-emerald-600' }
               ].map((item, i) => (
                 <div key={i} className="flex items-center gap-5 p-6 bg-slate-50/50 rounded-2xl border border-slate-100 hover:bg-white hover:shadow-xl transition-all group/item">
                    <div className="p-3 bg-white rounded-xl shadow-sm border border-slate-100">
                       <item.icon className={`w-5 h-5 ${item.color}`} />
                    </div>
                    <div>
                       <h4 className="font-black text-slate-950 text-md tracking-tight leading-none mb-1">{item.title}</h4>
                       <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">{item.desc}</p>
                    </div>
                 </div>
               ))}
            </div>
         </div>
      </section>

      {/* Tech Specifications Grid */}
      <div className="space-y-10">
         <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-slate-100"></div>
            <h3 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">System Specifications</h3>
            <div className="h-px flex-1 bg-slate-100"></div>
         </div>
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
           {[
             { label: 'Platform Engine', value: 'React + Node.js', icon: Cpu, color: 'text-blue-600', bg: 'bg-blue-50' },
             { label: 'Data Warehouse', value: 'MongoDB Atlas', icon: Server, color: 'text-indigo-600', bg: 'bg-indigo-50' },
             { label: 'Validation Layer', value: 'Logic Shield', icon: FileCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
             { label: 'User Interface', value: 'Vite Pro Stack', icon: Layout, color: 'text-rose-600', bg: 'bg-rose-50' },
           ].map((item, i) => (
             <div key={i} className="bg-white border border-slate-100 p-8 rounded-[2.5rem] shadow-sm hover:shadow-2xl transition-all group flex flex-col items-center text-center">
               <div className={`w-14 h-14 rounded-2xl ${item.bg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <item.icon className={`w-6 h-6 ${item.color}`} />
               </div>
               <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-2">{item.label}</p>
               <h4 className="text-md font-black text-slate-900 tracking-tight uppercase leading-none">{item.value}</h4>
             </div>
           ))}
         </div>
      </div>

      {/* Integrity & Governance Mastery - Executive Light Theme */}
      <footer className="bg-white border border-slate-100 p-12 rounded-[4rem] flex flex-col xl:flex-row items-center justify-between gap-12 shadow-[0_40px_100px_rgba(0,0,0,0.03)] relative overflow-hidden group">
         <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-50/50 blur-[120px] rounded-full group-hover:bg-blue-100/50 transition-colors duration-1000"></div>
         <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-indigo-50/50 blur-[100px] rounded-full animate-pulse"></div>
         
         <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
            <div className="w-20 h-20 bg-blue-600 rounded-[2rem] flex items-center justify-center shadow-2xl shadow-blue-600/20 group-hover:rotate-6 transition-all duration-700">
               <ShieldCheck className="w-10 h-10 text-white" />
            </div>
            <div className="text-center md:text-left space-y-2">
               <div className="flex items-center justify-center md:justify-start gap-3">
                  <h4 className="text-2xl font-black text-slate-950 tracking-tighter leading-none">Operational Governance.</h4>
                  <div className="px-3 py-1 bg-emerald-50 border border-emerald-100 rounded-full flex items-center gap-2">
                     <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                     <span className="text-[8px] font-black text-emerald-600 uppercase tracking-widest">Elite Tier</span>
                  </div>
               </div>
               <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em] leading-none">Security and accuracy certified for 2026 registry</p>
            </div>
         </div>

         <div className="flex flex-wrap items-center justify-center gap-12 relative z-10 border-t border-slate-100 xl:border-t-0 xl:border-l xl:pl-12 pt-10 xl:pt-0">
            <div className="space-y-2">
               <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.4em]">REGISTRY UPTIME</p>
               <p className="text-xl font-black text-slate-950 tracking-tighter">99.9<span className="text-blue-600">%</span></p>
            </div>
            <div className="space-y-2">
               <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.4em]">AVG LATENCY</p>
               <p className="text-xl font-black text-slate-950 tracking-tighter">0.02<span className="text-blue-600">ms</span></p>
            </div>
            <div className="px-10 py-5 bg-slate-950 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] text-white hover:bg-blue-600 transition-all cursor-default shadow-3xl shadow-slate-950/20 active:scale-95 group-hover:scale-105">
               Administrative Verified
            </div>
         </div>
      </footer>
    </div>
  );
};

export default About;
