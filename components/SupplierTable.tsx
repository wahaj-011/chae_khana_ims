
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Supplier } from '../types';

interface SupplierTableProps {
  suppliers: Supplier[];
  onAdd: (s: Supplier) => void;
  onUpdate: (s: Supplier) => void;
  onDelete: (id: string) => void;
}

const SupplierTable: React.FC<SupplierTableProps> = ({ suppliers, onAdd, onUpdate, onDelete }) => {
  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState<Supplier>({
    id: '', name: '', contactPerson: '', phone: '', location: 'Lahore', paymentTerms: 'Cash', balance: 0
  });

  const filtered = useMemo(() => {
    return suppliers.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [suppliers, searchTerm]);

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
      <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center bg-[#1f1b18] p-4 rounded-3xl border border-[#2d2926]">
        <div className="relative flex-1">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input 
            type="text" 
            placeholder="Search vendors..." 
            className="w-full pl-12 pr-5 py-3.5 bg-[#12100e] border border-[#2d2926] rounded-2xl text-sm font-medium text-[#f5f1ed] focus:ring-2 focus:ring-[#d95e34]/30 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button 
          onClick={() => { setFormData({ id: '', name: '', contactPerson: '', phone: '', location: 'Lahore', paymentTerms: 'Cash', balance: 0 }); setModalMode('add'); }} 
          className="px-8 py-3.5 bg-[#d95e34] hover:bg-[#c1532d] text-white rounded-2xl transition-all font-black text-xs uppercase tracking-widest shadow-lg shadow-[#d95e34]/20"
        >
          Add Vendor
        </button>
      </div>

      {/* Desktop Table */}
      <div className="hidden sm:block overflow-hidden rounded-3xl border border-[#2d2926] bg-[#1f1b18]/60 shadow-xl">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-[#1f1b18] text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">
              <th className="px-8 py-6">Vendor Details</th>
              <th className="px-8 py-6">Point of Contact</th>
              <th className="px-8 py-6">Outstanding Balance</th>
              <th className="px-8 py-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2d2926]">
            {filtered.map(s => (
              <tr key={s.id} className="hover:bg-[#12100e]/50 transition-colors group">
                <td className="px-8 py-5">
                  <div className="flex flex-col">
                    <span className="font-black text-[#f5f1ed] text-sm tracking-tight">{s.name}</span>
                    <span className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">{s.location}</span>
                  </div>
                </td>
                <td className="px-8 py-5">
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-[#f5f1ed]/80">{s.contactPerson}</span>
                    <span className="text-[10px] text-slate-600 font-bold tracking-wider">{s.phone}</span>
                  </div>
                </td>
                <td className="px-8 py-5 text-sm font-black text-[#d95e34]">Rs. {s.balance.toLocaleString()}</td>
                <td className="px-8 py-5 text-right relative">
                  <button onClick={() => setActiveMenuId(activeMenuId === s.id ? null : s.id)} className="p-2 text-slate-600 hover:text-[#d95e34] transition-colors">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" strokeWidth={2.5} strokeLinecap="round" /></svg>
                  </button>
                  {activeMenuId === s.id && (
                    <div ref={menuRef} className="absolute right-8 top-12 w-40 bg-[#1f1b18] border border-[#2d2926] rounded-2xl shadow-2xl z-20 py-1.5 animate-in fade-in zoom-in-95 duration-200">
                      <button onClick={() => { setFormData(s); setModalMode('edit'); setActiveMenuId(null); }} className="w-full px-5 py-3 text-left text-xs font-bold text-slate-300 hover:bg-[#12100e] hover:text-[#d95e34] transition-colors">Edit Vendor</button>
                      <button onClick={() => { if(window.confirm('Remove vendor?')) onDelete(s.id); }} className="w-full px-5 py-3 text-left text-xs font-bold text-rose-500 hover:bg-rose-500/10 transition-colors">Delete Vendor</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card Layout */}
      <div className="sm:hidden space-y-4">
        {filtered.map(s => (
          <div key={s.id} className="bg-[#1f1b18] border border-[#2d2926] p-5 rounded-[28px] relative shadow-lg">
            <div className="flex justify-between items-start mb-5">
              <div className="flex flex-col">
                <h4 className="font-black text-[#f5f1ed] text-base leading-tight mb-1">{s.name}</h4>
                <p className="text-[10px] text-slate-600 font-bold uppercase tracking-[0.2em]">{s.location}</p>
              </div>
              <button onClick={() => setActiveMenuId(activeMenuId === s.id ? null : s.id)} className="p-2 text-slate-600">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" strokeWidth={2.5} strokeLinecap="round" /></svg>
              </button>
              {activeMenuId === s.id && (
                <div ref={menuRef} className="absolute right-12 top-12 w-40 bg-[#1f1b18] border border-[#2d2926] rounded-2xl shadow-2xl z-20 py-1.5">
                   <button onClick={() => { setFormData(s); setModalMode('edit'); setActiveMenuId(null); }} className="w-full px-5 py-3 text-left text-xs font-bold text-slate-300 border-b border-[#2d2926]">Edit Vendor</button>
                   <button onClick={() => { if(window.confirm('Delete vendor?')) onDelete(s.id); setActiveMenuId(null); }} className="w-full px-5 py-3 text-left text-xs font-bold text-rose-500">Delete Vendor</button>
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-6 pt-5 border-t border-[#2d2926]">
              <div className="space-y-1">
                <p className="text-[9px] text-slate-600 uppercase font-black tracking-widest mb-1">Contact Person</p>
                <p className="text-xs font-bold text-slate-200">{s.contactPerson}</p>
                <a href={`tel:${s.phone}`} className="text-[10px] text-[#d95e34] font-black block mt-1 tracking-wider">{s.phone}</a>
              </div>
              <div className="space-y-1 text-right">
                <p className="text-[9px] text-slate-600 uppercase font-black tracking-widest mb-1">Payable Balance</p>
                <p className="text-sm font-black text-[#d95e34]">Rs. {s.balance.toLocaleString()}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalMode && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-lg" onClick={() => setModalMode(null)} />
          <div className="relative bg-[#1f1b18] border border-[#2d2926] w-full sm:max-w-2xl rounded-t-[40px] sm:rounded-[40px] shadow-2xl p-8 sm:p-10 animate-in slide-in-from-bottom-10 duration-500">
            <h2 className="text-2xl font-black text-[#f5f1ed] tracking-tight mb-8">{modalMode === 'edit' ? 'Update Vendor Contract' : 'Register New Vendor'}</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Vendor Name</label>
                <input required placeholder="Full Registered Name" className="w-full px-5 py-4 bg-[#12100e] border border-[#2d2926] rounded-2xl focus:ring-2 focus:ring-[#d95e34]/30 outline-none text-[#f5f1ed] font-medium" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Contact Person</label>
                  <input required className="w-full px-5 py-4 bg-[#12100e] border border-[#2d2926] rounded-2xl focus:ring-2 focus:ring-[#d95e34]/30 outline-none text-[#f5f1ed]" value={formData.contactPerson} onChange={e => setFormData({...formData, contactPerson: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Phone Number</label>
                  <input required className="w-full px-5 py-4 bg-[#12100e] border border-[#2d2926] rounded-2xl focus:ring-2 focus:ring-[#d95e34]/30 outline-none text-[#f5f1ed]" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Location</label>
                  <input required className="w-full px-5 py-4 bg-[#12100e] border border-[#2d2926] rounded-2xl focus:ring-2 focus:ring-[#d95e34]/30 outline-none text-[#f5f1ed]" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Current Balance (PKR)</label>
                  <input required type="number" className="w-full px-5 py-4 bg-[#12100e] border border-[#2d2926] rounded-2xl focus:ring-2 focus:ring-[#d95e34]/30 outline-none text-[#f5f1ed]" value={formData.balance} onChange={e => setFormData({...formData, balance: Number(e.target.value)})} />
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setModalMode(null)} className="flex-1 py-4 bg-[#2d2926] text-slate-400 rounded-2xl font-bold hover:text-white transition-all">Cancel</button>
                <button type="submit" className="flex-1 py-4 bg-[#d95e34] text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-[#d95e34]/20">Save Vendor</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupplierTable;
