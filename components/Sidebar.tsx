
import React from 'react';
import { ICONS } from '../constants';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

const Logo = () => (
  <div className="flex items-center gap-4 group cursor-pointer">
    <div className="flex flex-col items-start select-none">
      <h1 className="text-[26px] leading-none tracking-tight text-white flex items-center drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
        <span className="font-light">chaayé</span>
        <span className="font-bold ml-1.5">khana</span>
      </h1>
      <div className="flex items-center gap-2 mt-1">
        <div className="h-[1px] w-4 bg-[#d95e34]/60" />
        <span className="text-[9px] text-[#d95e34] font-black uppercase tracking-[0.3em] opacity-80 group-hover:opacity-100 transition-opacity">ERP System</span>
      </div>
    </div>
    
    <div className="relative shrink-0">
      <div className="absolute inset-0 bg-[#d95e34] opacity-20 blur-xl group-hover:opacity-40 transition-all duration-700 rounded-full" />
      <svg 
        width="52" 
        height="40" 
        viewBox="0 0 120 90" 
        className="relative drop-shadow-[0_0_8px_rgba(217,94,52,0.5)] group-hover:drop-shadow-[0_0_15px_rgba(217,94,52,0.8)] transition-all duration-500"
      >
        <g stroke="#d95e34" strokeWidth="2.5" fill="none" strokeLinecap="round">
          <path d="M75,15 Q80,5 75,0" />
          <path d="M85,18 Q90,8 85,3" />
        </g>
        <path 
          d="M40,30 L100,30 Q115,30 115,45 Q115,60 100,60 L95,60 Q90,75 60,75 Q30,75 25,45 Q25,30 40,30 Z" 
          fill="none" 
          stroke="#d95e34" 
          strokeWidth="3.5" 
          strokeLinejoin="round" 
        />
        <path d="M20,65 Q60,85 120,65" fill="none" stroke="#d95e34" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M45,42 Q70,35 95,42" fill="none" stroke="#d95e34" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
      </svg>
    </div>
  </div>
);

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isOpen, onClose }) => {
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: ICONS.Dashboard },
    { id: 'inventory', name: 'Stock Management', icon: ICONS.Inventory },
    { id: 'recipes', name: 'Recipe Costing', icon: ICONS.Recipes },
    { id: 'suppliers', name: 'Supplier Portal', icon: ICONS.Suppliers },
    { id: 'compliance', name: 'FBR & Tax', icon: ICONS.Compliance },
  ];

  const handleTabClick = (id: string) => {
    setActiveTab(id);
    if (window.innerWidth < 1024) onClose();
  };

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/80 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      <aside className={`fixed top-0 left-0 z-50 h-screen w-72 bg-[#12100e] border-r border-[#2d2926] flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-8 pb-10 flex items-center justify-between">
          <Logo />
          <button onClick={onClose} className="lg:hidden p-2 text-slate-400 hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <nav className="flex-1 px-5 py-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabClick(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 group ${
                  isActive ? 'bg-[#d95e34]/10 text-[#d95e34] border border-[#d95e34]/20' : 'text-slate-500 hover:bg-[#1f1b18] hover:text-[#f5f1ed]'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-[#d95e34]' : 'text-slate-500 group-hover:text-[#f5f1ed]'}`} />
                <span className="font-semibold text-sm">{item.name}</span>
                {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#d95e34] shadow-[0_0_10px_rgba(217,94,52,0.8)]" />}
              </button>
            );
          })}
        </nav>
        <div className="p-6 border-t border-[#2d2926]">
          <div className="bg-[#1f1b18] p-4 rounded-2xl border border-[#2d2926] shadow-inner">
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1.5">POS Connection</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              <span className="text-[11px] font-bold text-emerald-500 uppercase tracking-widest">FBR Active</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
