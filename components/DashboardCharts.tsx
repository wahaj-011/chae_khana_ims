
import React from 'react';
import { Ingredient, MenuItem } from '../types';

interface ChartProps {
  inventory: Ingredient[];
  recipes: MenuItem[];
}

export const DashboardCharts: React.FC<ChartProps> = ({ inventory, recipes }) => {
  const categoryTotals = inventory.reduce((acc: Record<string, number>, item: Ingredient) => {
    const itemValue = item.unitCost * item.currentStock;
    acc[item.category] = (acc[item.category] || 0) + itemValue;
    return acc;
  }, {} as Record<string, number>);

  const donutData = Object.entries(categoryTotals)
    .map(([label, value]) => ({ label, value: value as number }))
    .sort((a, b) => b.value - a.value);

  const topItems = [...inventory]
    .sort((a, b) => (b.unitCost * b.currentStock) - (a.unitCost * a.currentStock))
    .slice(0, 5);

  const totalValue: number = Object.values(categoryTotals).reduce((a: number, b: number) => a + b, 0) || 1;

  // New Brand Palette
  const chartColors = ['#d95e34', '#3b82f6', '#8b5cf6', '#d97706', '#be123c'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
      {/* Category Distribution Donut */}
      <div className="bg-[#1f1b18] border border-[#2d2926] rounded-[32px] p-6 md:p-8 shadow-xl">
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-lg font-black text-[#f5f1ed] tracking-tight">Stock by Category</h3>
          <span className="text-[10px] text-slate-600 font-black uppercase tracking-[0.2em]">Asset Spread</span>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-10 md:gap-12">
          <div className="relative w-44 h-44 md:w-56 md:h-56 shrink-0">
            <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90 filter drop-shadow-xl">
              <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#12100e" strokeWidth="3" />
              {(() => {
                let offset = 0;
                return donutData.map((d, i) => {
                  const percentage: number = (d.value / totalValue) * 100;
                  const strokeDash = `${percentage} ${100 - (percentage as number)}`;
                  const currentOffset = offset;
                  offset += percentage;
                  return (
                    <circle
                      key={d.label}
                      cx="18"
                      cy="18"
                      r="15.915"
                      fill="transparent"
                      stroke={chartColors[i % chartColors.length]}
                      strokeWidth="3.8"
                      strokeDasharray={strokeDash}
                      strokeDashoffset={-currentOffset}
                      className="transition-all duration-1000 ease-out"
                    />
                  );
                });
              })()}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black text-[#f5f1ed]">100%</span>
              <span className="text-[9px] text-slate-600 uppercase font-black tracking-widest">Audited</span>
            </div>
          </div>
          <div className="flex-1 space-y-4 w-full">
            {donutData.map((d, i) => {
              return (
                <div key={d.label} className="flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: chartColors[i % chartColors.length] }} />
                    <span className="text-xs font-bold text-slate-400 group-hover:text-[#f5f1ed] transition-colors truncate max-w-[140px] uppercase tracking-wider">{d.label}</span>
                  </div>
                  <span className="text-xs font-black text-[#f5f1ed]/80">
                    {((d.value / totalValue) * 100).toFixed(1)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* High Value Items */}
      <div className="bg-[#1f1b18] border border-[#2d2926] rounded-[32px] p-6 md:p-8 shadow-xl">
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-lg font-black text-[#f5f1ed] tracking-tight">Prime Assets</h3>
          <span className="text-[10px] text-slate-600 font-black uppercase tracking-[0.2em]">Top 5 Valuations</span>
        </div>
        <div className="space-y-6">
          {topItems.map((item) => {
            const itemValue = item.unitCost * item.currentStock;
            const maxVal: number = topItems.length > 0 ? (topItems[0].unitCost * topItems[0].currentStock) : 1;
            const width = (itemValue / ((maxVal || 1) as number)) * 100;
            return (
              <div key={item.id} className="space-y-2">
                <div className="flex justify-between text-[11px] font-bold">
                  <span className="text-slate-400 uppercase tracking-widest truncate pr-6">{item.name}</span>
                  <span className="text-[#d95e34] font-black shrink-0">PKR {itemValue.toLocaleString()}</span>
                </div>
                <div className="h-2 w-full bg-[#12100e] rounded-full overflow-hidden border border-[#2d2926]">
                  <div 
                    className="h-full bg-gradient-to-r from-[#d95e34] to-[#f59e0b] rounded-full transition-all duration-1000 ease-out shadow-lg shadow-[#d95e34]/20"
                    style={{ width: `${width}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Profit Margins */}
      <div className="lg:col-span-2 bg-[#1f1b18] border border-[#2d2926] rounded-[32px] p-6 md:p-8 shadow-xl mb-4 md:mb-0">
        <h3 className="text-xl font-black text-[#f5f1ed] tracking-tight mb-2">Recipe Profitability</h3>
        <p className="text-[10px] text-slate-600 mb-8 uppercase font-bold tracking-[0.2em]">Cost analysis vs current menu pricing</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {recipes.slice(0, 3).map(recipe => {
            const cost = recipe.ingredients.reduce((acc: number, curr) => {
              const ing = inventory.find(i => i.id === curr.ingredientId);
              return acc + (ing ? ing.unitCost * curr.quantity : 0);
            }, 0);
            const sellingPrice = recipe.price || 1;
            const margin = ((sellingPrice - cost) / sellingPrice) * 100;
            return (
              <div key={recipe.id} className="p-5 bg-[#12100e] border border-[#2d2926] rounded-3xl hover:border-[#d95e34]/40 transition-all group cursor-default">
                <h4 className="text-sm font-black text-[#f5f1ed] mb-5 truncate uppercase tracking-wider">{recipe.name}</h4>
                <div className="flex items-end gap-4">
                  <div className="flex-1 flex flex-col gap-2">
                    <div className="h-20 md:h-24 bg-[#1f1b18] rounded-2xl relative overflow-hidden flex items-end p-0.5">
                       <div className="w-1/2 bg-rose-500/30 border-t border-rose-500/20" style={{ height: `${(cost/sellingPrice)*100}%` }} />
                       <div className="w-1/2 bg-[#d95e34]/40 border-t border-[#d95e34]/30" style={{ height: '100%' }} />
                    </div>
                    <div className="flex justify-between text-[9px] uppercase font-black text-slate-600 tracking-widest px-1">
                      <span>Exp</span>
                      <span>Sale</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <span className="text-2xl md:text-3xl font-black text-[#d95e34]">{margin.toFixed(0)}%</span>
                    <span className="text-[10px] text-slate-600 uppercase font-black tracking-widest">G.P.M.</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
