
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Ingredient, StockStatus } from '../types';

interface InventoryTableProps {
  items: Ingredient[];
  onAddItem: (newItem: Ingredient) => void;
  onDeleteItem: (id: string) => void;
  onUpdateItem: (updatedItem: Ingredient) => void;
}

const InventoryTable: React.FC<InventoryTableProps> = ({ items, onAddItem, onDeleteItem, onUpdateItem }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    id: '', name: '', category: '', currentStock: '', unit: 'kg', minStockLevel: '', unitCost: '', expiryDate: '', supplierId: 's1'
  });

  const categories = useMemo(() => ['All', ...new Set(items.map(i => i.category))], [items]);

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = filterCategory === 'All' || item.category === filterCategory;
      return matchesSearch && matchesCategory;
    });
  }, [items, searchTerm, filterCategory]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setActiveMenuId(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getStatus = (item: Ingredient): { label: StockStatus; color: string; dot: string } => {
    const now = new Date();
    const expiry = new Date(item.expiryDate);
    if (expiry < now) return { label: StockStatus.EXPIRED, color: 'text-rose-500 bg-rose-500/10', dot: 'bg-rose-500' };
    if (item.currentStock === 0) return { label: StockStatus.OUT_OF_STOCK, color: 'text-rose-400 bg-rose-400/10', dot: 'bg-rose-400' };
    if (item.currentStock <= item.minStockLevel) return { label: StockStatus.LOW_STOCK, color: 'text-amber-500 bg-amber-500/10', dot: 'bg-amber-500' };
    return { label: StockStatus.IN_STOCK, color: 'text-emerald-500 bg-emerald-500/10', dot: 'bg-emerald-500' };
  };

  const handleOpenEdit = (item: Ingredient) => {
    setFormData({
      id: item.id, name: item.name, category: item.category, currentStock: item.currentStock.toString(),
      unit: item.unit, minStockLevel: item.minStockLevel.toString(), unitCost: item.unitCost.toString(),
      expiryDate: item.expiryDate, supplierId: item.supplierId
    });
    setModalMode('edit');
    setActiveMenuId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ingredientData: Ingredient = {
      id: modalMode === 'edit' ? formData.id : Math.random().toString(36).substr(2, 9),
      name: formData.name, category: formData.category, currentStock: Number(formData.currentStock),
      unit: formData.unit, minStockLevel: Number(formData.minStockLevel), unitCost: Number(formData.unitCost),
      expiryDate: formData.expiryDate, supplierId: formData.supplierId, lastRestocked: new Date().toISOString().split('T')[0]
    };
    modalMode === 'edit' ? onUpdateItem(ingredientData) : onAddItem(ingredientData);
    setModalMode(null);
  };

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center bg-[#1f1b18] p-4 rounded-3xl border border-[#2d2926]">
        <div className="relative flex-1">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input 
            type="text" 
            placeholder="Quick search in inventory..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-5 py-3.5 bg-[#12100e] border border-[#2d2926] rounded-2xl focus:ring-2 focus:ring-[#d95e34]/30 outline-none text-sm font-medium text-[#f5f1ed] transition-all"
          />
        </div>
        <div className="flex gap-3">
          <select 
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="flex-1 md:flex-none bg-[#12100e] border border-[#2d2926] rounded-2xl px-5 py-3 text-xs font-bold text-slate-400 focus:ring-2 focus:ring-[#d95e34]/30 outline-none uppercase tracking-widest"
          >
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button 
            onClick={() => setModalMode('add')}
            className="flex items-center justify-center gap-2 px-8 py-3.5 bg-[#d95e34] hover:bg-[#c1532d] text-white rounded-2xl transition-all font-black text-xs uppercase tracking-widest shadow-lg shadow-[#d95e34]/20"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 4v16m8-8H4" strokeWidth={2.5} strokeLinecap="round" /></svg>
            Add Item
          </button>
        </div>
      </div>

      {/* Desktop View Table */}
      <div className="hidden sm:block relative bg-[#1f1b18]/60 rounded-3xl border border-[#2d2926] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-[#1f1b18] text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">
                <th className="px-8 py-6">Item Specification</th>
                <th className="px-8 py-6">Stock Analytics</th>
                <th className="px-8 py-6">Financial Value</th>
                <th className="px-8 py-6">Operational Status</th>
                <th className="px-8 py-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2d2926]">
              {filteredItems.map((item) => {
                const status = getStatus(item);
                const isMenuOpen = activeMenuId === item.id;
                return (
                  <tr key={item.id} className="hover:bg-[#12100e]/50 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-2xl bg-[#12100e] flex items-center justify-center text-[#d95e34] font-black text-sm shrink-0 border border-[#2d2926]">
                          {item.name.charAt(0)}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-black text-[#f5f1ed] text-sm tracking-tight">{item.name}</span>
                          <span className="text-[10px] text-slate-600 uppercase font-bold tracking-widest">{item.category}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className={`text-sm font-black ${item.currentStock <= item.minStockLevel ? 'text-rose-400' : 'text-emerald-400'}`}>
                          {item.currentStock} {item.unit}
                        </span>
                        <span className="text-[10px] text-slate-600 font-bold">MIN REQ: {item.minStockLevel}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className="text-sm font-black text-[#f5f1ed]">Rs. {(item.unitCost * item.currentStock).toLocaleString()}</span>
                        <span className="text-[10px] text-slate-600 font-bold">@ Rs. {item.unitCost}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.1em] ${status.color}`}>
                        {status.label}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right relative">
                      <button onClick={() => setActiveMenuId(isMenuOpen ? null : item.id)} className="p-2 text-slate-600 hover:text-[#d95e34] transition-colors">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" strokeWidth={2.5} strokeLinecap="round" /></svg>
                      </button>
                      {isMenuOpen && (
                        <div ref={menuRef} className="absolute right-8 top-12 w-40 bg-[#1f1b18] border border-[#2d2926] rounded-2xl shadow-2xl z-20 py-1.5 animate-in fade-in zoom-in-95 duration-200">
                          <button onClick={() => handleOpenEdit(item)} className="w-full px-5 py-3 text-left text-xs font-bold text-slate-300 hover:bg-[#12100e] hover:text-[#d95e34] transition-colors">Edit Item</button>
                          <button onClick={() => { if(window.confirm('Delete this record?')) onDeleteItem(item.id); }} className="w-full px-5 py-3 text-left text-xs font-bold text-rose-500 hover:bg-rose-500/10 transition-colors">Delete Item</button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile View Cards */}
      <div className="sm:hidden space-y-4">
        {filteredItems.map((item) => {
          const status = getStatus(item);
          const isMenuOpen = activeMenuId === item.id;
          return (
            <div key={item.id} className="bg-[#1f1b18] border border-[#2d2926] p-5 rounded-[28px] relative shadow-lg">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#12100e] border border-[#2d2926] flex items-center justify-center text-[#d95e34] font-black text-lg">
                    {item.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-black text-[#f5f1ed] text-base leading-tight mb-1">{item.name}</h4>
                    <p className="text-[10px] text-slate-600 uppercase tracking-[0.2em] font-bold">{item.category}</p>
                  </div>
                </div>
                <button onClick={() => setActiveMenuId(isMenuOpen ? null : item.id)} className="p-2 text-slate-600">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" strokeWidth={2.5} strokeLinecap="round" /></svg>
                </button>
              </div>

              {isMenuOpen && (
                <div ref={menuRef} className="absolute right-12 top-14 w-40 bg-[#1f1b18] border border-[#2d2926] rounded-2xl shadow-2xl z-20 py-1.5">
                   <button onClick={() => handleOpenEdit(item)} className="w-full px-5 py-3 text-left text-xs font-bold text-slate-300 border-b border-[#2d2926]">Edit Record</button>
                   <button onClick={() => { if(window.confirm('Confirm Deletion?')) onDeleteItem(item.id); setActiveMenuId(null); }} className="w-full px-5 py-3 text-left text-xs font-bold text-rose-500">Delete Record</button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-6 pt-5 border-t border-[#2d2926]">
                <div className="space-y-1">
                  <p className="text-[9px] text-slate-600 uppercase font-black tracking-widest">Available Stock</p>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${status.dot}`} />
                    <span className="text-sm font-black text-[#f5f1ed]">{item.currentStock} {item.unit}</span>
                  </div>
                </div>
                <div className="space-y-1 text-right">
                  <p className="text-[9px] text-slate-600 uppercase font-black tracking-widest">Asset Valuation</p>
                  <p className="text-sm font-black text-[#d95e34]">Rs. {(item.unitCost * item.currentStock).toLocaleString()}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Responsive Modal */}
      {modalMode !== null && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-lg" onClick={() => setModalMode(null)} />
          <div className="relative bg-[#1f1b18] border border-[#2d2926] w-full sm:max-w-2xl rounded-t-[40px] sm:rounded-[40px] shadow-2xl animate-in slide-in-from-bottom-10 duration-500 overflow-hidden">
            <div className="px-8 py-6 border-b border-[#2d2926] flex justify-between items-center bg-[#12100e]">
              <h2 className="text-xl font-black text-[#f5f1ed] tracking-tight">{modalMode === 'edit' ? 'Update Stock Item' : 'New Master Entry'}</h2>
              <button onClick={() => setModalMode(null)} className="p-2 text-slate-500 hover:text-white transition-colors"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M6 18L18 6M6 6l12 12" strokeWidth={2.5} strokeLinecap="round" /></svg></button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[75vh] overflow-y-auto">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Item Specification</label>
                <input required className="w-full px-5 py-4 bg-[#12100e] border border-[#2d2926] rounded-2xl focus:ring-2 focus:ring-[#d95e34]/30 outline-none text-[#f5f1ed] font-medium" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Category</label>
                  <input required className="w-full px-5 py-4 bg-[#12100e] border border-[#2d2926] rounded-2xl outline-none text-[#f5f1ed]" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Unit of Measure</label>
                  <select className="w-full px-5 py-4 bg-[#12100e] border border-[#2d2926] rounded-2xl outline-none text-[#f5f1ed]" value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})}>
                    <option value="kg">kilograms (kg)</option><option value="liters">liters (L)</option><option value="grams">grams (g)</option><option value="units">units (qty)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Current Stock</label>
                  <input type="number" required className="w-full px-5 py-4 bg-[#12100e] border border-[#2d2926] rounded-2xl outline-none text-[#f5f1ed]" value={formData.currentStock} onChange={e => setFormData({...formData, currentStock: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Cost Price (PKR)</label>
                  <input type="number" required className="w-full px-5 py-4 bg-[#12100e] border border-[#2d2926] rounded-2xl outline-none text-[#f5f1ed]" value={formData.unitCost} onChange={e => setFormData({...formData, unitCost: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Expiration</label>
                  <input type="date" required className="w-full px-5 py-4 bg-[#12100e] border border-[#2d2926] rounded-2xl [color-scheme:dark] text-[#f5f1ed]" value={formData.expiryDate} onChange={e => setFormData({...formData, expiryDate: e.target.value})} />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Reorder Point</label>
                   <input type="number" required className="w-full px-5 py-4 bg-[#12100e] border border-[#2d2926] rounded-2xl outline-none text-[#f5f1ed]" value={formData.minStockLevel} onChange={e => setFormData({...formData, minStockLevel: e.target.value})} />
                </div>
              </div>
              <div className="flex gap-4 pt-6 pb-2">
                <button type="button" onClick={() => setModalMode(null)} className="flex-1 py-4 bg-[#2d2926] text-slate-400 rounded-2xl font-bold hover:text-white transition-all">Dismiss</button>
                <button type="submit" className="flex-1 py-4 bg-[#d95e34] text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-[#d95e34]/20 hover:scale-[1.02] active:scale-95 transition-all">Submit Entry</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryTable;
