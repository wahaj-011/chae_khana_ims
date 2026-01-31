
import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, subValue, icon, trend, trendValue }) => {
  return (
    <div className="bg-[#1f1b18] border border-[#2d2926] p-5 md:p-7 rounded-[28px] hover:border-[#d95e34]/40 transition-all duration-300 group shadow-lg shadow-black/10">
      <div className="flex justify-between items-start mb-6">
        <div className="p-3 bg-[#12100e] rounded-2xl group-hover:bg-[#d95e34]/10 transition-colors duration-300">
          <div className="flex items-center justify-center w-6 h-6">
            {icon}
          </div>
        </div>
        {trend && (
          <span className={`text-[10px] md:text-[11px] font-black px-3 py-1 rounded-full whitespace-nowrap tracking-wider uppercase ${
            trend === 'up' ? 'bg-[#d95e34]/10 text-[#d95e34]' : 
            trend === 'down' ? 'bg-rose-500/10 text-rose-500' : 
            'bg-slate-500/10 text-slate-500'
          }`}>
            {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '•'} {trendValue}
          </span>
        )}
      </div>
      <div className="overflow-hidden">
        <p className="text-[10px] md:text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-[0.15em]">{label}</p>
        <h3 className="text-xl md:text-2xl font-black text-[#f5f1ed] mb-1 truncate">{value}</h3>
        {subValue && <p className="text-[10px] md:text-xs font-medium text-slate-500/80 truncate">{subValue}</p>}
      </div>
    </div>
  );
};

export default StatCard;
