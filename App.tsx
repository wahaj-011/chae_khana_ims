
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import StatCard from './components/StatCard';
import InventoryTable from './components/InventoryTable';
import SupplierTable from './components/SupplierTable';
import RecipeTable from './components/RecipeTable';
import { DashboardCharts } from './components/DashboardCharts';
import { Ingredient, Supplier, MenuItem, QuickStats } from './types';

const MOCK_INVENTORY: Ingredient[] = [
  { id: '1', name: 'Basmati Rice', category: 'Dry Goods', currentStock: 45, unit: 'kg', minStockLevel: 20, unitCost: 450, expiryDate: '2025-12-01', supplierId: 's1', lastRestocked: '2024-03-01' },
  { id: '2', name: 'Pure Ghee', category: 'Dairy', currentStock: 5, unit: 'kg', minStockLevel: 10, unitCost: 1800, expiryDate: '2024-05-15', supplierId: 's2', lastRestocked: '2024-02-15' },
  { id: '3', name: 'Chicken Breast', category: 'Meat', currentStock: 25, unit: 'kg', minStockLevel: 15, unitCost: 850, expiryDate: '2024-03-20', supplierId: 's3', lastRestocked: '2024-03-18' },
  { id: '4', name: 'Cooking Oil', category: 'Fats', currentStock: 120, unit: 'liters', minStockLevel: 40, unitCost: 520, expiryDate: '2025-01-10', supplierId: 's1', lastRestocked: '2024-03-05' },
];

const MOCK_SUPPLIERS: Supplier[] = [
  { id: 's1', name: 'Al-Barakah Foods', contactPerson: 'Ahmed Khan', phone: '0300-1234567', location: 'Lahore', paymentTerms: 'Net 30', balance: 45000 },
  { id: 's2', name: 'Punjab Dairy Solutions', contactPerson: 'Sara Ali', phone: '0321-7654321', location: 'Faisalabad', paymentTerms: 'Cash', balance: 12000 },
  { id: 's3', name: 'Metro Meat Wholesalers', contactPerson: 'Zubair Shah', phone: '0345-9876543', location: 'Karachi', paymentTerms: 'Net 15', balance: 8500 },
];

const MOCK_RECIPES: MenuItem[] = [
  { id: 'r1', name: 'Chicken Biryani', category: 'Main Course', price: 1200, ingredients: [{ ingredientId: '1', quantity: 0.5 }, { ingredientId: '3', quantity: 0.25 }] },
  { id: 'r2', name: 'Pure Ghee Roti', category: 'Bread', price: 150, ingredients: [{ ingredientId: '2', quantity: 0.05 }] },
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [inventory, setInventory] = useState<Ingredient[]>(() => {
    const saved = localStorage.getItem('p_inventory');
    return saved ? JSON.parse(saved) : MOCK_INVENTORY;
  });
  
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const saved = localStorage.getItem('p_suppliers');
    return saved ? JSON.parse(saved) : MOCK_SUPPLIERS;
  });

  const [recipes, setRecipes] = useState<MenuItem[]>(() => {
    const saved = localStorage.getItem('p_recipes');
    return saved ? JSON.parse(saved) : MOCK_RECIPES;
  });

  const [stats, setStats] = useState<QuickStats>({ 
    totalInventoryValue: 0, 
    lowStockItems: 0, 
    expiringSoon: 0, 
    pendingPayables: 0 
  });

  useEffect(() => {
    localStorage.setItem('p_inventory', JSON.stringify(inventory));
    localStorage.setItem('p_suppliers', JSON.stringify(suppliers));
    localStorage.setItem('p_recipes', JSON.stringify(recipes));
    
    const totalVal = inventory.reduce((acc, curr) => acc + (curr.unitCost * curr.currentStock), 0);
    const lowStock = inventory.filter(i => i.currentStock <= i.minStockLevel).length;
    const expiring = inventory.filter(i => {
      const diff = new Date(i.expiryDate).getTime() - new Date().getTime();
      return diff > 0 && diff < (7 * 24 * 60 * 60 * 1000);
    }).length;
    const payables = suppliers.reduce((acc, curr) => acc + curr.balance, 0);

    setStats({
      totalInventoryValue: totalVal,
      lowStockItems: lowStock,
      expiringSoon: expiring,
      pendingPayables: payables
    });
  }, [inventory, suppliers, recipes]);

  const handleExportCSV = (data: any[], fileName: string) => {
    if (data.length === 0) return;
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(obj => Object.values(obj).join(',')).join('\n');
    const csvContent = `data:text/csv;charset=utf-8,${headers}\n${rows}`;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${fileName}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="p-4 md:p-8 space-y-8 animate-fade pb-20">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <h1 className="text-3xl md:text-4xl font-black text-[#f5f1ed] mb-1 tracking-tight">Operations Overview</h1>
                <p className="text-slate-500 text-sm font-bold uppercase tracking-widest">Global Asset & Menu Analytics</p>
              </div>
              <button 
                onClick={() => handleExportCSV(inventory, 'PakResto_Inventory_Summary')}
                className="w-full md:w-auto bg-[#1f1b18] text-[#f5f1ed] px-8 py-3.5 rounded-2xl text-xs font-black uppercase tracking-widest border border-[#2d2926] hover:border-[#d95e34] hover:bg-[#2d2926] transition-all flex items-center justify-center gap-3 shadow-xl"
              >
                <svg className="w-5 h-5 text-[#d95e34]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                Export Master Summary
              </button>
            </header>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              <StatCard label="Inventory Value" value={`Rs. ${stats.totalInventoryValue.toLocaleString()}`} trend="up" trendValue="12%" icon={<svg className="w-6 h-6 text-[#d95e34]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
              <StatCard label="Low Stock" value={stats.lowStockItems} subValue="Alerts active" trend={stats.lowStockItems > 0 ? "up" : "neutral"} trendValue={stats.lowStockItems.toString()} icon={<svg className="w-6 h-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>} />
              <StatCard label="Expiring" value={stats.expiringSoon} subValue="Next 7 days" icon={<svg className="w-6 h-6 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
              <StatCard label="Vendor Payables" value={`Rs. ${stats.pendingPayables.toLocaleString()}`} icon={<svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>} />
            </div>
            <DashboardCharts inventory={inventory} recipes={recipes} />
          </div>
        );
      case 'inventory':
        return (
          <div className="p-4 md:p-8 space-y-8 animate-slide">
            <header>
              <h1 className="text-3xl font-black text-[#f5f1ed] mb-1 tracking-tight">Stock Management</h1>
              <p className="text-slate-500 text-sm font-bold uppercase tracking-widest">Real-time levels & FIFO batch tracking.</p>
            </header>
            <InventoryTable 
              items={inventory} 
              onAddItem={(n) => setInventory([n, ...inventory])}
              onUpdateItem={(u) => setInventory(inventory.map(i => i.id === u.id ? u : i))}
              onDeleteItem={(id) => setInventory(inventory.filter(i => i.id !== id))}
            />
          </div>
        );
      case 'suppliers':
        return (
          <div className="p-4 md:p-8 space-y-8 animate-slide">
            <header>
              <h1 className="text-3xl font-black text-[#f5f1ed] mb-1 tracking-tight">Supplier Portal</h1>
              <p className="text-slate-500 text-sm font-bold uppercase tracking-widest">Manage vendor contracts and regional procurement.</p>
            </header>
            <SupplierTable 
              suppliers={suppliers}
              onAdd={(n) => setSuppliers([n, ...suppliers])}
              onUpdate={(u) => setSuppliers(suppliers.map(s => s.id === u.id ? u : s))}
              onDelete={(id) => setSuppliers(suppliers.filter(s => s.id !== id))}
            />
          </div>
        );
      case 'recipes':
        return (
          <div className="p-4 md:p-8 space-y-8 animate-slide">
            <header>
              <h1 className="text-3xl font-black text-[#f5f1ed] mb-1 tracking-tight">Recipe Costing</h1>
              <p className="text-slate-500 text-sm font-bold uppercase tracking-widest">Automated menu margin analysis.</p>
            </header>
            <RecipeTable 
              recipes={recipes}
              inventory={inventory}
              onAdd={(n) => setRecipes([n, ...recipes])}
              onUpdate={(u) => setRecipes(recipes.map(r => r.id === u.id ? u : r))}
              onDelete={(id) => setRecipes(recipes.filter(r => r.id !== id))}
            />
          </div>
        );
      case 'compliance':
        return (
          <div className="p-4 md:p-8 space-y-8 animate-fade">
            <div className="flex flex-col items-center justify-center py-16 md:py-28 bg-[#1f1b18] border border-[#2d2926] rounded-[48px] text-center px-8 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <svg className="w-48 h-48 text-[#d95e34]" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" /></svg>
              </div>
              <div className="w-24 h-24 bg-[#d95e34]/10 text-[#d95e34] rounded-full flex items-center justify-center mb-10 shadow-2xl shadow-[#d95e34]/10 group-hover:scale-110 transition-transform duration-500">
                <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
              </div>
              <h2 className="text-4xl font-black text-[#f5f1ed] mb-4 tracking-tighter">FBR POS Integration</h2>
              <p className="text-slate-500 mb-14 max-w-lg font-bold uppercase tracking-[0.1em] leading-relaxed">Authorized Live sync with PRA (Punjab) & FBR for Tier-1 transactions.</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-5xl">
                <div className="bg-[#12100e] p-8 rounded-[32px] border border-[#2d2926] hover:border-[#d95e34]/40 transition-all shadow-xl">
                  <p className="text-[11px] text-slate-600 uppercase font-black mb-2 tracking-[0.2em]">Daily Gross Sales</p>
                  <p className="text-2xl font-black text-[#f5f1ed]">Rs. 142,500</p>
                </div>
                <div className="bg-[#12100e] p-8 rounded-[32px] border border-[#2d2926] hover:border-[#d95e34]/40 transition-all shadow-xl">
                  <p className="text-[11px] text-slate-600 uppercase font-black mb-2 tracking-[0.2em]">Total Tax Liability</p>
                  <p className="text-2xl font-black text-[#f5f1ed]">Rs. 22,800</p>
                </div>
                <div className="bg-[#12100e] p-8 rounded-[32px] border border-[#2d2926] transition-all shadow-xl">
                  <p className="text-[11px] text-slate-600 uppercase font-black mb-2 tracking-[0.2em]">Bridge Status</p>
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <p className="text-2xl font-black text-emerald-500 uppercase">ONLINE</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#12100e] text-slate-300">
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-[#12100e]/95 backdrop-blur-2xl border-b border-[#2d2926] flex items-center justify-between px-6 z-40">
        <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-slate-500 hover:text-[#d95e34] transition-colors">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
        <div className="flex items-center gap-3">
          <span className="font-black tracking-tight text-[#f5f1ed] text-sm uppercase">chaayé khana</span>
          <svg width="32" height="24" viewBox="0 0 120 90" className="drop-shadow-[0_0_5px_rgba(217,94,52,0.6)]">
            <g stroke="#d95e34" strokeWidth="4" fill="none" strokeLinecap="round"><path d="M75,15 Q80,5 75,0" /></g>
            <path d="M40,30 L100,30 Q115,30 115,45 Q115,60 100,60 L95,60 Q90,75 60,75 Q30,75 25,45 Q25,30 40,30 Z" fill="none" stroke="#d95e34" strokeWidth="6" strokeLinejoin="round" />
            <path d="M20,65 Q60,85 120,65" fill="none" stroke="#d95e34" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </div>
        <div className="w-10" /> 
      </div>
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <main className="flex-1 lg:ml-72 min-h-screen pt-16 lg:pt-0">
        <div className="max-w-[1600px] mx-auto overflow-x-hidden">{renderContent()}</div>
      </main>
    </div>
  );
};

export default App;
