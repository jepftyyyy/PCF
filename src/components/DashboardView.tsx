import { useState } from 'react';
import { 
  Pencil, 
  TrendingDown, 
  Receipt, 
  Clock, 
  ArrowRight, 
  Layers
} from 'lucide-react';
import { PCFEntry, ReimbursementBatch } from '../types';
import { formatCurrency } from '../data';
import { motion } from 'motion/react';

interface DashboardViewProps {
  entries: PCFEntry[];
  batches: ReimbursementBatch[];
  allowance: number;
  onViewChange: (view: string) => void;
  onEditAllowance: (amount: number) => void;
}

export default function DashboardView({
  entries,
  batches,
  allowance,
  onViewChange,
  onEditAllowance
}: DashboardViewProps) {
  const [isEditingAllowanceBtn, setIsEditingAllowanceBtn] = useState(false);
  const [tempAllowance, setTempAllowance] = useState(allowance.toString());
  const [hoveredTrendMonth, setHoveredTrendMonth] = useState<string | null>(null);

  // Dynamic calculations:
  const approvedTotal = entries
    .filter(e => e.status === 'Approved')
    .reduce((sum, item) => sum + item.total, 0);

  const pendingBatchesCount = batches.filter(b => b.status === 'Pending').length;
  const totalTransactionsCount = entries.length;

  // Group by categories (for approved entries)
  const categoriesToSum = ['Meals', 'Office Supplies', 'Gas', 'Pantry'];
  const categorySums = categoriesToSum.reduce((acc, cat) => {
    let sum = 0;
    if (cat === 'Meals') {
      sum = entries.filter(e => e.status === 'Approved' && e.category.toLowerCase().includes('meal')).reduce((s, i) => s + i.total, 0);
    } else if (cat === 'Office Supplies') {
      sum = entries.filter(e => e.status === 'Approved' && (e.category.toLowerCase().includes('supplies') || e.category.toLowerCase().includes('office'))).reduce((s, i) => s + i.total, 0);
    } else if (cat === 'Gas') {
      sum = entries.filter(e => e.status === 'Approved' && (e.category.toLowerCase().includes('gas') || e.category.toLowerCase().includes('transpo'))).reduce((s, i) => s + i.total, 0);
    } else {
      sum = entries.filter(e => e.status === 'Approved' && e.category.toLowerCase().includes(cat.toLowerCase())).reduce((s, i) => s + i.total, 0);
    }
    acc[cat] = sum;
    return acc;
  }, {} as Record<string, number>);

  // Default values from images to fallback/complement if empty
  const mealTotal = categorySums['Meals'] || 1200;
  const officeTotal = categorySums['Office Supplies'] || 780;
  const gasTotal = categorySums['Gas'] || 620;
  const pantryTotal = categorySums['Pantry'] || 450;
  const sumAllCategories = mealTotal + officeTotal + gasTotal + pantryTotal;

  // Monthly trends (mock Heights matching image 2 visual ratios)
  const trends = [
    { month: 'Jan', amount: 800, height: '30%' },
    { month: 'Feb', amount: 1200, height: '50%' },
    { month: 'Mar', amount: 960, height: '40%' },
    { month: 'Apr', amount: 1680, height: '70%' },
    { month: 'May', amount: 1440, height: '60%' },
    { month: 'Jun', amount: 1920, height: '80%' },
    { month: 'Jul', amount: 960, height: '40%' },
    { month: 'Aug', amount: 1200, height: '50%' },
    { month: 'Sep', amount: 2160, height: '90%' },
    { month: 'Oct', amount: 1440, height: '60%' },
    { month: 'Nov', amount: 2450, height: '100%', highlight: true },
    { month: 'Dec', amount: 240, height: '10%' }
  ];

  // Handle allowance adjustment modal
  const handleSaveAllowance = () => {
    const val = parseFloat(tempAllowance);
    if (!isNaN(val) && val > 0) {
      onEditAllowance(val);
      setIsEditingAllowanceBtn(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* KPI 1: Allowance */}
        <div className="glass-panel-interactive p-6 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">Allowance Cap</p>
              <h2 className="text-xl font-extrabold text-white mt-1">{formatCurrency(allowance)}</h2>
            </div>
            <button 
              onClick={() => {
                setIsEditingAllowanceBtn(!isEditingAllowanceBtn);
                setTempAllowance(allowance.toString());
              }}
              className="p-1.5 text-white/60 hover:text-[#00f2ff] hover:bg-white/5 transition-colors rounded-full cursor-pointer border-none"
              title="Edit Allowance"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>

          {isEditingAllowanceBtn ? (
            <div className="flex gap-2 mb-2">
              <input 
                type="number" 
                value={tempAllowance}
                onChange={(e) => setTempAllowance(e.target.value)}
                className="w-full text-xs bg-white/5 border border-white/10 px-2 py-1 rounded focus:outline-none focus:border-[#00f2ff] text-white"
              />
              <button 
                onClick={handleSaveAllowance}
                className="bg-[#00f2ff] text-black font-bold text-[10px] px-2 py-1 rounded cursor-pointer"
              >
                Save
              </button>
            </div>
          ) : (
            <div>
              <div className="flex justify-between text-[11px] text-white/50 mb-1">
                <span>Used: {formatCurrency(approvedTotal)}</span>
                <span>Remaining: {formatCurrency(Math.max(0, allowance - approvedTotal))}</span>
              </div>
              <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden flex">
                <div 
                  className="h-full bg-indigo-500 rounded-l transition-all duration-500" 
                  style={{ width: `${Math.min(100, (approvedTotal / allowance) * 100)}%` }}
                ></div>
                <div 
                  className="h-full bg-[#00f2ff] transition-all duration-500 shadow-[0_0_8px_rgba(0,242,255,0.4)]" 
                  style={{ width: `${Math.max(0, 100 - (approvedTotal / allowance) * 100)}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>

        {/* KPI 2: Reimbursement Pending */}
        <div className="glass-panel-interactive p-6 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">Reimbursements</p>
              <h2 className="text-xl font-extrabold text-yellow-400 mt-1">
                {pendingBatchesCount} {pendingBatchesCount === 1 ? 'Batch' : 'Batches'}
              </h2>
            </div>
            <div className="bg-yellow-400/10 p-2 rounded-full flex items-center justify-center">
              <Clock className="w-5 h-5 text-yellow-400" />
            </div>
          </div>
          <button 
            onClick={() => onViewChange('reimbursement')}
            className="text-xs text-[#00f2ff] hover:underline flex items-center gap-1 font-bold mt-2 text-left bg-transparent border-none cursor-pointer tracking-wide"
          >
            TRANSIT DETAILS <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* KPI 3: Total Expenses */}
        <div className="glass-panel-interactive p-6 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">Disbursed Outflow</p>
              <h2 className="text-xl font-extrabold text-white mt-1">{formatCurrency(approvedTotal)}</h2>
            </div>
            <div className="bg-red-500/10 p-2 rounded-full flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-red-400" />
            </div>
          </div>
          <p className="text-[11px] text-white/50">
            System Status: <span className="text-[#00f2ff] font-bold">Active Protocol</span>
          </p>
        </div>

        {/* KPI 4: Total Transactions */}
        <div className="glass-panel-interactive p-6 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">Ledger Logs</p>
              <h2 className="text-xl font-extrabold text-white mt-1">{totalTransactionsCount}</h2>
            </div>
            <div className="bg-cyan-400/10 p-2 rounded-full flex items-center justify-center">
              <Receipt className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
          <p className="text-[11px] text-white/50">Across company enterprise nodes</p>
        </div>
      </div>

      {/* Middle Grid: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Receipt Summary Category List */}
        <div className="glass-panel p-6">
          <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-6">Spend Allocation by Category</h3>
          <div className="space-y-4 font-sans">
            {/* Meals */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-white/70">Meat & Entertainment</span> 
                <span className="font-bold text-[#00f2ff]">{formatCurrency(mealTotal)}</span>
              </div>
              <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-cyan-500 to-[#00f2ff] rounded-full transition-all shadow-[0_0_8px_rgba(0,242,255,0.4)]" 
                  style={{ width: `${Math.min(100, (mealTotal / (sumAllCategories || 1)) * 100)}%` }}
                ></div>
              </div>
            </div>

            {/* Office Supplies */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-white/70">Office Supplies & Equipment</span> 
                <span className="font-bold text-indigo-400">{formatCurrency(officeTotal)}</span>
              </div>
              <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all" 
                  style={{ width: `${Math.min(100, (officeTotal / (sumAllCategories || 1)) * 100)}%` }}
                ></div>
              </div>
            </div>

            {/* Gas */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-white/70">Gas, Tolls & Delivery</span> 
                <span className="font-bold text-teal-400">{formatCurrency(gasTotal)}</span>
              </div>
              <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 rounded-full transition-all" 
                  style={{ width: `${Math.min(100, (gasTotal / (sumAllCategories || 1)) * 100)}%` }}
                ></div>
              </div>
            </div>

            {/* Pantry */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-white/70">Pantry Supplies & Sundries</span> 
                <span className="font-bold text-yellow-400">{formatCurrency(pantryTotal)}</span>
              </div>
              <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-yellow-500 to-amber-500 rounded-full transition-all" 
                  style={{ width: `${Math.min(100, (pantryTotal / (sumAllCategories || 1)) * 100)}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Chart 2: Monthly trend bar visualizer */}
        <div className="glass-panel p-6 flex flex-col">
          <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-6">System Load Velocity Trend</h3>
          <div className="flex-1 flex items-end justify-between gap-1.5 h-48 mt-auto pb-4 border-b border-white/5">
            {trends.map((t) => {
              const isNov = t.month === 'Nov';
              const isHovered = hoveredTrendMonth === t.month;
              return (
                <div 
                  key={t.month}
                  className="flex-1 flex flex-col items-center group relative h-full justify-end cursor-pointer"
                  onMouseEnter={() => setHoveredTrendMonth(t.month)}
                  onMouseLeave={() => setHoveredTrendMonth(null)}
                >
                  {/* Tooltip */}
                  <div className={`absolute -top-10 left-1/2 -translate-x-1/2 z-20 text-[10px] font-mono font-bold bg-[#020205] border border-white/10 text-white px-2 py-1 rounded transition-opacity pointer-events-none shadow-xl ${
                    isHovered ? 'opacity-100' : 'opacity-0'
                  }`}>
                    {formatCurrency(t.amount)}
                  </div>

                  <div 
                    className={`w-full rounded-t transition-all duration-300 ${
                      isNov 
                        ? 'bg-[#00f2ff] shadow-[0_0_15px_rgba(0,242,255,0.4)] hover:bg-[#00f2ff]/90' 
                        : isHovered 
                          ? 'bg-white/40 shadow-[0_0_8px_rgba(255,255,255,0.2)]' 
                          : 'bg-white/15 hover:bg-white/30'
                    }`}
                    style={{ height: t.height }}
                  ></div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-between text-[9px] text-white/50 font-semibold uppercase mt-2.5">
            {trends.map(t => <span key={t.month} className="w-full text-center tracking-wider">{t.month}</span>)}
          </div>
        </div>

      </div>

      {/* Grid 3: Activity Feed and Split donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Recent Activity Table */}
        <div className="lg:col-span-8 glass-panel p-6 overflow-hidden flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-widest">Live Activity Feed</h3>
              <button 
                onClick={() => onViewChange('table')}
                className="text-xs text-[#00f2ff] font-bold hover:underline bg-transparent border-none cursor-pointer tracking-wider uppercase"
              >
                VIEW FULL SYSTEM
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-sans">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] font-bold text-white/50 uppercase tracking-widest">
                    <th className="py-2.5 px-4 font-bold">Date</th>
                    <th className="py-2.5 px-4 font-bold">Supplier</th>
                    <th className="py-2.5 px-4 font-bold">Category</th>
                    <th className="py-2.5 px-4 font-bold text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {entries.slice(0, 3).map((entry) => (
                    <tr 
                      key={entry.id} 
                      className="border-b border-white/5 hover:bg-white/5 transition-colors duration-150"
                    >
                      <td className="py-2.5 px-4 text-xs font-mono text-white/40">{entry.date}</td>
                      <td className="py-2.5 px-4 font-bold text-white">{entry.supplier}</td>
                      <td className="py-2.5 px-4">
                        <span className="bg-[#00f2ff]/10 text-[#00f2ff] text-[10px] font-bold px-2.5 py-0.5 rounded-full inline-block tracking-wider uppercase">
                          {entry.category}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-right font-extrabold text-[#00f2ff]">{formatCurrency(entry.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Entity Split visual donut */}
        <div className="lg:col-span-4 glass-panel p-6 flex flex-col items-center justify-center">
          <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-6 w-full text-left">Expense Node Split</h3>
          
          {/* Custom SVG Donut Component to replicate conic graphic nicely */}
          <div className="relative w-40 h-40 mb-6 flex items-center justify-center select-none font-sans">
            <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
              {/* Backing */}
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="rgba(255, 255, 255, 0.04)" strokeWidth="4" />
              {/* HQ 35% */}
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#00f2ff" strokeWidth="4" 
                strokeDasharray="35 65" strokeDashoffset="0" />
              {/* Branch A 25% */}
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#818cf8" strokeWidth="4" 
                strokeDasharray="25 75" strokeDashoffset="-35" />
              {/* Branch B 20% */}
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" strokeWidth="4" 
                strokeDasharray="20 80" strokeDashoffset="-60" />
              {/* Subsidiary X 15% */}
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#fbbf24" strokeWidth="4" 
                strokeDasharray="15 85" strokeDashoffset="-80" />
              {/* Others 5% */}
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="4" 
                strokeDasharray="5 95" strokeDashoffset="-95" />
            </svg>
            <div className="absolute w-24 h-24 bg-black/60 backdrop-blur rounded-full flex flex-col items-center justify-center text-center border border-white/5">
              <span className="text-[9px] text-white/50 tracking-widest uppercase">Nodes</span>
              <span className="text-xl font-extrabold text-[#00f2ff] mt-0.5">5</span>
            </div>
          </div>

          <div className="w-full grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] font-semibold text-white/70">
            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-[#00f2ff] shrink-0 shadow-[0_0_5px_#00f2ff]"></div><span className="truncate">HQ (35%)</span></div>
            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-[#818cf8] shrink-0"></div><span className="truncate">Branch A (25%)</span></div>
            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-[#10b981] shrink-0"></div><span className="truncate">Branch B (20%)</span></div>
            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-[#fbbf24] shrink-0"></div><span className="truncate">Subsidiary (15%)</span></div>
            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-white/20 shrink-0"></div><span className="truncate">Others (5%)</span></div>
          </div>
        </div>

      </div>
    </div>
  );
}
