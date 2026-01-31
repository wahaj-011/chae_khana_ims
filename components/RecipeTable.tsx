
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { MenuItem, Ingredient } from '../types';

interface RecipeTableProps {
  recipes: MenuItem[];
  inventory: Ingredient[];
  onAdd: (r: MenuItem) => void;
  onUpdate: (r: MenuItem) => void;
  onDelete: (id: string) => void;
}

const RecipeTable: React.FC<RecipeTableProps> = ({ recipes, inventory, onAdd, onUpdate, onDelete }) => {
  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState<MenuItem>({
    id: '', name: '', category: 'Main Course', price: 0, ingredients: []
  });

  const getRecipeCost = (recipe: MenuItem) => {
    return recipe.ingredients.reduce((acc, curr) => {
      const ing = inventory.find(i => i.id === curr.ingredientId);
      return acc + (ing ? ing.unitCost * curr.quantity : 0);
    }, 0);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setActiveMenuId(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (modalMode === 'edit') onUpdate(formData);
    else onAdd({ ...formData, id: Math.random().toString(36).substr(2, 9) });
    setModalMode(null);
  };

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex justify-between items-center bg-[#1f1b18] p-4 rounded-3xl border border-[#2d2926]">
        <h2 className="hidden sm:block text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Recipe Master Catalog</h2>
        <button 
          onClick={() => { setFormData({ id: '', name: '', category: 'Main Course', price: 0, ingredients: [] }); setModalMode('add'); }} 
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 bg-[#d95e34] hover:bg-[#c1532d] text-white rounded-2xl transition-all font-black text-xs uppercase tracking-widest shadow-lg shadow-[#d95e34]/20"
        >
          Create New Recipe
        </button>
      </div>

      {/* Desktop Table */}
      <div className="hidden sm:block overflow-hidden rounded-3xl border border-[#2d2926] bg-[#1f1b18]/60 shadow-xl">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-[#1f1b18] text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">
              <th className="px-8 py-6">Dish Specification</th>
              <th className="px-8 py-6">Costing Analysis</th>
              <th className="px-8 py-6">Profit Margin</th>
              <th className="px-8 py-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2d2926]">
            {recipes.map(r => {
              const cost = getRecipeCost(r);
              const margin = r.price > 0 ? ((r.price - cost) / r.price) * 100 : 0;
              return (
                <tr key={r.id} className="hover:bg-[#12100e]/50 transition-colors">
                  <td className="px-8 py-5">
                    <div className="flex flex-col">
                       <span className="font-black text-[#f5f1ed] text-sm tracking-tight">{r.name}</span>
                       <span className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">{r.category}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col text-xs font-bold">
                      <span className="text-amber-500/80 mb-0.5 uppercase tracking-wide">Cost: Rs. {cost.toLocaleString()}</span>
                      <span className="text-[#d95e34] uppercase tracking-wide">Sale: Rs. {r.price.toLocaleString()}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className={`text-sm font-black px-3 py-1 rounded-full uppercase tracking-tighter ${margin > 40 ? 'text-emerald-500 bg-emerald-500/10' : 'text-amber-500 bg-amber-500/10'}`}>
                      {margin.toFixed(0)}% Margin
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right relative">
                    <button onClick={() => setActiveMenuId(activeMenuId === r.id ? null : r.id)} className="p-2 text-slate-600 hover:text-[#d95e34] transition-colors"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" strokeWidth={2.5} strokeLinecap="round" /></svg></button>
                    {activeMenuId === r.id && (
                      <div ref={menuRef} className="absolute right-8 top-12 w-40 bg-[#1f1b18] border border-[#2d2926] rounded-2xl shadow-2xl z-20 py-1.5 animate-in fade-in zoom-in-95 duration-200">
                        <button onClick={() => { setFormData(r); setModalMode('edit'); setActiveMenuId(null); }} className="w-full px-5 py-3 text-left text-xs font-bold text-slate-300 hover:bg-[#12100e] hover:text-[#d95e34] transition-colors">Edit Recipe</button>
                        <button onClick={() => { if(window.confirm('Delete recipe?')) onDelete(r.id); }} className="w-full px-5 py-3 text-left text-xs font-bold text-rose-500 hover:bg-rose-500/10 transition-colors">Delete Recipe</button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card Layout */}
      <div className="sm:hidden space-y-4">
        {recipes.map(r => {
          const cost = getRecipeCost(r);
          const margin = r.price > 0 ? ((r.price - cost) / r.price) * 100 : 0;
          return (
            <div key={r.id} className="bg-[#1f1b18] border border-[#2d2926] p-5 rounded-[28px] relative shadow-lg">
              <div className="flex justify-between items-start mb-4">
                <div className="flex flex-col">
                   <h4 className="font-black text-[#f5f1ed] text-base leading-tight mb-1">{r.name}</h4>
                   <p className="text-[10px] text-slate-600 font-bold uppercase tracking-[0.2em]">{r.category}</p>
                </div>
                <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${margin > 40 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                   {margin.toFixed(0)}% G.P.
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6 border-t border-[#2d2926] pt-5">
                <div className="space-y-1">
                   <p className="text-[9px] text-slate-600 uppercase font-black tracking-widest">Prod. Cost</p>
                   <p className="text-sm font-black text-amber-500/80">Rs. {cost.toLocaleString()}</p>
                </div>
                <div className="space-y-1 text-right">
                   <p className="text-[9px] text-slate-600 uppercase font-black tracking-widest">Menu Price</p>
                   <p className="text-sm font-black text-[#d95e34]">Rs. {r.price.toLocaleString()}</p>
                </div>
              </div>
              <div className="mt-5 flex gap-3">
                <button onClick={() => { setFormData(r); setModalMode('edit'); }} className="flex-1 py-3.5 bg-[#12100e] border border-[#2d2926] rounded-2xl text-xs font-black uppercase tracking-widest text-slate-300">Edit</button>
                <button onClick={() => { if(window.confirm('Delete?')) onDelete(r.id); }} className="px-4 py-3.5 bg-rose-500/10 rounded-2xl text-rose-500 transition-all active:scale-95">
                   <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeWidth={2.5} strokeLinecap="round" /></svg>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {modalMode && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-lg" onClick={() => setModalMode(null)} />
          <div className="relative bg-[#1f1b18] border border-[#2d2926] w-full sm:max-w-3xl rounded-t-[40px] sm:rounded-[40px] shadow-2xl p-8 sm:p-10 max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom-10 duration-500">
            <h2 className="text-2xl font-black text-[#f5f1ed] tracking-tight mb-8">Recipe Specification Sheet</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Dish Name</label>
                <input required placeholder="e.g. Peshawari Karahi" className="w-full px-5 py-4 bg-[#12100e] border border-[#2d2926] rounded-2xl focus:ring-2 focus:ring-[#d95e34]/30 outline-none text-[#f5f1ed] font-medium" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Menu Category</label>
                  <input required className="w-full px-5 py-4 bg-[#12100e] border border-[#2d2926] rounded-2xl outline-none text-[#f5f1ed]" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Selling Price (PKR)</label>
                  <input required type="number" className="w-full px-5 py-4 bg-[#12100e] border border-[#2d2926] rounded-2xl outline-none text-[#f5f1ed]" value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} />
                </div>
              </div>
              
              <div className="space-y-4 pt-4">
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-[#2d2926] pb-2">Ingredients Matrix</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {inventory.map(ing => {
                    const currentLink = formData.ingredients.find(i => i.ingredientId === ing.id);
                    return (
                      <div key={ing.id} className="flex items-center gap-4 bg-[#12100e] p-3 rounded-2xl border border-[#2d2926] hover:border-[#d95e34]/20 transition-all">
                        <div className="flex-1">
                           <p className="text-xs font-black text-slate-200 uppercase tracking-tight">{ing.name}</p>
                           <p className="text-[9px] text-slate-600 font-bold uppercase">per {ing.unit}</p>
                        </div>
                        <input 
                          type="number" step="0.001" placeholder="0.00" 
                          className="w-20 px-3 py-2 bg-[#1f1b18] border border-[#2d2926] rounded-xl text-xs font-black text-[#d95e34] outline-none focus:border-[#d95e34]/50"
                          value={currentLink?.quantity || ''}
                          onChange={e => {
                            const val = Number(e.target.value);
                            if (val <= 0) {
                              setFormData({...formData, ingredients: formData.ingredients.filter(i => i.ingredientId !== ing.id)});
                            } else {
                              const exists = formData.ingredients.find(i => i.ingredientId === ing.id);
                              if (exists) {
                                setFormData({...formData, ingredients: formData.ingredients.map(i => i.ingredientId === ing.id ? {...i, quantity: val} : i)});
                              } else {
                                setFormData({...formData, ingredients: [...formData.ingredients, { ingredientId: ing.id, quantity: val }]});
                              }
                            }
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-4 pt-6">
                <button type="button" onClick={() => setModalMode(null)} className="flex-1 py-4 bg-[#2d2926] text-slate-400 rounded-2xl font-bold uppercase tracking-widest">Discard</button>
                <button type="submit" className="flex-1 py-4 bg-[#d95e34] text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-[#d95e34]/20">Finalize & Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecipeTable;
