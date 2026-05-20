import React, { useState, FormEvent } from 'react';
import { 
  Search, 
  Plus, 
  Trash2, 
  Edit, 
  Eye, 
  ChevronLeft, 
  ChevronRight, 
  AlertTriangle,
  X,
  PlusCircle,
  PiggyBank,
  Wallet,
  Receipt,
  FileSpreadsheet,
  Clock
} from 'lucide-react';
import { PCFEntry } from '../types';
import { formatCurrency, CATEGORIES, ENTITIES } from '../data';

interface PCFTableViewProps {
  entries: PCFEntry[];
  allowance: number;
  onAddEntry: (entry: Omit<PCFEntry, 'id'>) => void;
  onDeleteEntry: (id: number) => void;
  onUpdateEntry: (entry: PCFEntry) => void;
  onSubmitForReimbursement: (selectedIds: number[]) => void;
}

export default function PCFTableView({
  entries,
  allowance,
  onAddEntry,
  onDeleteEntry,
  onUpdateEntry,
  onSubmitForReimbursement
}: PCFTableViewProps) {
  // Filtering states
  const [search, setSearch] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedEntity, setSelectedEntity] = useState('');

  // Bulk selections
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Modals state
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [viewingReceipt, setViewingReceipt] = useState<PCFEntry | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // New manual entry form states
  const [manualSupplier, setManualSupplier] = useState('');
  const [manualDate, setManualDate] = useState('');
  const [manualCategory, setManualCategory] = useState('');
  const [manualEntity, setManualEntity] = useState('');
  const [manualTin, setManualTin] = useState('');
  const [manualVat, setManualVat] = useState('');
  const [manualTotal, setManualTotal] = useState('');
  const [manualDesc, setManualDesc] = useState('');

  // Computations
  const approvedTotal = entries
    .filter(e => e.status === 'Approved')
    .reduce((sum, item) => sum + item.total, 0);

  const pendingCount = entries.filter(e => e.status === 'Pending').length;

  // Filter logic
  const filteredEntries = entries.filter((entry) => {
    const matchesSearch = 
      entry.supplier.toLowerCase().includes(search.toLowerCase()) ||
      entry.description.toLowerCase().includes(search.toLowerCase()) ||
      entry.id.toString().includes(search);
    const matchesDate = selectedDate ? entry.date === selectedDate : true;
    const matchesCategory = selectedCategory ? entry.category === selectedCategory : true;
    const matchesEntity = selectedEntity ? entry.entity === selectedEntity : true;
    return matchesSearch && matchesDate && matchesCategory && matchesEntity;
  });

  // Paginated items
  const totalPages = Math.ceil(filteredEntries.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedEntries = filteredEntries.slice(startIndex, startIndex + itemsPerPage);

  // Handlers
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(paginatedEntries.map((e) => e.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => [...prev, id]);
    } else {
      setSelectedIds((prev) => prev.filter((item) => item !== id));
    }
  };

  const handleBulkSubmit = () => {
    if (selectedIds.length === 0) return;
    onSubmitForReimbursement(selectedIds);
    setSelectedIds([]);
  };

  const handleSaveManualEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualSupplier || !manualTotal) return;

    onAddEntry({
      supplier: manualSupplier,
      date: manualDate || new Date().toISOString().split('T')[0],
      category: manualCategory || 'Miscellaneous',
      entity: manualEntity || 'HQ',
      tin: manualTin || '000-000-000-000',
      vat: parseFloat(manualVat) || 0,
      total: parseFloat(manualTotal) || 0,
      description: manualDesc || 'Manual Entry',
      status: 'Pending'
    });

    // Reset Form
    setManualSupplier('');
    setManualDate('');
    setManualCategory('');
    setManualEntity('');
    setManualTin('');
    setManualVat('');
    setManualTotal('');
    setManualDesc('');
    setIsManualModalOpen(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Top bentos */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 font-sans">
        <div className="glass-panel-interactive p-6 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-[10px] font-bold text-white/50 uppercase tracking-widest">Allowance Cap</h3>
            <Wallet className="w-4 h-4 text-[#00f2ff]" />
          </div>
          <span className="text-xl font-extrabold text-white">{formatCurrency(allowance)}</span>
        </div>

        <div className="glass-panel-interactive p-6 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-[10px] font-bold text-white/50 uppercase tracking-widest">Disbursed</h3>
            <Receipt className="w-4 h-4 text-indigo-400" />
          </div>
          <span className="text-xl font-extrabold text-white">{formatCurrency(approvedTotal)}</span>
        </div>

        <div className="glass-panel-interactive p-6 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-[10px] font-bold text-white/50 uppercase tracking-widest">Remaining</h3>
            <PiggyBank className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="text-xl font-extrabold text-emerald-400">{formatCurrency(Math.max(0, allowance - approvedTotal))}</span>
        </div>

        <div className="glass-panel-interactive p-6 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-amber-500/5 rounded-full blur-xl"></div>
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-[10px] font-bold text-white/50 uppercase tracking-widest">Pending Logs</h3>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-extrabold text-amber-400">{pendingCount}</span>
            <span className="text-[11px] font-sans text-white/50">entries</span>
          </div>
        </div>
      </div>

      {/* Filter Bar & manual addition tools */}
      <div className="glass-panel p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 font-sans">
          
          <div className="flex flex-wrap items-center gap-3 flex-1">
            {/* Search */}
            <div className="relative min-w-[200px] flex-1 max-w-sm">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
              <input 
                type="text"
                placeholder="Search entries..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-xs focus:outline-none focus:border-[#00f2ff] focus:ring-1 focus:ring-[#00f2ff]/30 transition-all text-white"
              />
            </div>

            {/* Date filter */}
            <input 
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-xs focus:outline-none focus:border-[#00f2ff] text-white"
            />

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-xs focus:outline-none focus:border-[#00f2ff] text-white [&>option]:bg-[#020205] [&>option]:text-white cursor-pointer"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>

            {/* Entity Filter */}
            <select
              value={selectedEntity}
              onChange={(e) => setSelectedEntity(e.target.value)}
              className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-xs focus:outline-none focus:border-[#00f2ff] text-white [&>option]:bg-[#020205] [&>option]:text-white cursor-pointer"
            >
              <option value="">All Entities</option>
              {ENTITIES.map(ent => <option key={ent} value={ent}>{ent}</option>)}
            </select>
          </div>

          <button 
            onClick={() => setIsManualModalOpen(true)}
            className="bg-[#00f2ff] hover:bg-[#00f2ff]/90 text-black font-sans text-xs font-bold py-2.5 px-4 rounded-lg flex items-center gap-2 transition-all border-none cursor-pointer tracking-wider uppercase shadow-[0_0_15px_rgba(0,242,255,0.25)] hover:shadow-[0_0_25px_rgba(0,242,255,0.4)]"
          >
            <Plus className="w-4 h-4" />
            Add Entry Manually
          </button>
        </div>

        {/* Bulk Action indicator */}
        {selectedIds.length > 0 && (
          <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-lg flex items-center justify-between transition-all duration-200">
            <span className="text-xs text-amber-300 font-sans tracking-wide">
              <span className="font-bold">{selectedIds.length}</span> items selected for PCF clearance reimbursement.
            </span>
            <button 
              onClick={handleBulkSubmit}
              className="bg-[#00f2ff] text-black text-[10px] font-black py-2 px-5 rounded-lg shadow-sm hover:bg-[#00f2ff]/90 transition-all border-none cursor-pointer tracking-wider uppercase"
            >
              Submit Selected for Reimbursement
            </button>
          </div>
        )}
      </div>

      {/* Main PCF Data Table */}
      <div className="glass-panel overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse whitespace-nowrap font-sans">
            <thead className="bg-white/5 border-b border-white/10 text-[10px] font-bold text-white/50 uppercase tracking-widest">
              <tr>
                <th className="p-4 w-12 text-center select-none">
                  <input 
                    type="checkbox" 
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    checked={paginatedEntries.length > 0 && selectedIds.length === paginatedEntries.length}
                    className="rounded border-white/10 text-cyan-400 focus:ring-cyan-400 h-4 w-4 cursor-pointer bg-white/5"
                  />
                </th>
                <th className="p-4 font-bold"># ID</th>
                <th className="p-4 font-bold">Date</th>
                <th className="p-4 font-bold max-w-sm truncate">Supplier</th>
                <th className="p-4 font-bold">TIN</th>
                <th className="p-4 font-bold">Category</th>
                <th className="p-4 font-bold">Entity</th>
                <th className="p-4 font-bold text-right">VAT</th>
                <th className="p-4 font-bold text-right">Total</th>
                <th className="p-4 font-bold text-center">Status</th>
                <th className="p-4 font-bold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-white/95">
              {paginatedEntries.length === 0 ? (
                <tr>
                  <td colSpan={11} className="p-8 text-center text-white/50 font-sans">
                    No matching Petty Cash transactions found. Try adjusting filters or select add entry manually.
                  </td>
                </tr>
              ) : (
                paginatedEntries.map((entry) => {
                  const isChecked = selectedIds.includes(entry.id);
                  return (
                    <tr 
                      key={entry.id}
                      className={`hover:bg-white/5 transition-colors duration-150 group ${isChecked ? 'bg-[#00f2ff]/10' : ''}`}
                    >
                      <td className="p-4 text-center">
                        <input 
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => handleSelectRow(entry.id, e.target.checked)}
                          className="rounded border-white/10 text-cyan-400 focus:ring-cyan-400 h-4 w-4 cursor-pointer bg-white/5"
                        />
                      </td>
                      <td className="p-4 font-mono text-[11px] font-bold text-white/40">#{entry.id}</td>
                      <td className="p-4 whitespace-nowrap text-[11px] font-semibold text-white/50">{entry.date}</td>
                      <td className="p-4 font-bold text-white max-w-sm truncate">{entry.supplier}</td>
                      <td className="p-4 text-xs font-mono text-white/40">{entry.tin}</td>
                      <td className="p-4">
                        <span className="bg-white/5 border border-white/10 text-white/80 text-[10px] font-semibold px-2.5 py-0.5 rounded-full inline-block uppercase tracking-wider">
                          {entry.category}
                        </span>
                      </td>
                      <td className="p-4 font-semibold text-white/60">{entry.entity}</td>
                      <td className="p-4 text-right font-medium text-white/50">{formatCurrency(entry.vat)}</td>
                      <td className="p-4 text-right font-black text-[#00f2ff]">{formatCurrency(entry.total)}</td>
                      <td className="p-4 text-center select-none">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest border ${
                          entry.status === 'Approved' 
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                            : entry.status === 'Rejected' 
                              ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                              : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        }`}>
                          {entry.status}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => setViewingReceipt(entry)}
                            className="p-1 text-white/60 hover:text-[#00f2ff] transition-colors border-none bg-transparent cursor-pointer" 
                            title="View Receipt Summary"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => onDeleteEntry(entry.id)}
                            className="p-1 text-white/60 hover:text-rose-400 transition-colors border-none bg-transparent cursor-pointer" 
                            title="Delete Entry"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Simple Page Selection */}
        <div className="p-4 border-t border-white/5 flex items-center justify-between bg-white/[0.02] font-sans">
          <span className="text-xs text-white/40">
            Showing {filteredEntries.length === 0 ? 0 : startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredEntries.length)} of {filteredEntries.length} entries
          </span>
          <div className="flex items-center gap-1">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="p-1 border border-white/10 bg-white/5 text-white rounded hover:bg-white/10 disabled:opacity-30 w-8 h-8 flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
              <button
                key={pg}
                onClick={() => setCurrentPage(pg)}
                className={`px-3 py-1 border rounded text-xs font-semibold w-8 h-8 flex items-center justify-center cursor-pointer ${
                  currentPage === pg 
                    ? 'border-[#00f2ff] bg-[#00f2ff] text-black font-extrabold shadow-[0_0_10px_rgba(0,242,255,0.3)]' 
                    : 'border-white/10 bg-white/5 text-white hover:bg-white/10'
                }`}
              >
                {pg}
              </button>
            ))}
            <button 
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="p-1 border border-white/10 bg-white/5 text-white rounded hover:bg-white/10 disabled:opacity-30 w-8 h-8 flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* MODAL 1: ADD MANUAL ENTRY OVERLAY */}
      {isManualModalOpen && (
        <div className="fixed inset-0 bg-[#020205]/75 backdrop-blur-md flex items-center justify-center z-[100] p-4 font-sans">
          <div className="glass-panel w-full max-w-lg overflow-hidden flex flex-col">
            
            <div className="p-5 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
              <div className="flex items-center gap-2">
                <PlusCircle className="text-[#00f2ff] w-5 h-5 shadow-[0_0_5px_#00f2ff]" />
                <h3 className="text-sm font-bold text-white uppercase tracking-widest">Add Entry Manually</h3>
              </div>
              <button 
                onClick={() => setIsManualModalOpen(false)}
                className="text-white hover:bg-white/10 p-1.5 rounded-full cursor-pointer border-none bg-transparent"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveManualEntry} className="p-5 space-y-4 text-xs font-sans">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-white/50 mb-1 uppercase tracking-widest">Supplier Name</label>
                  <input 
                    type="text" 
                    value={manualSupplier} 
                    onChange={(e) => setManualSupplier(e.target.value)}
                    placeholder="e.g. Jollibee Foods Corp"
                    className="block w-full rounded border border-white/10 bg-white/5 px-3 py-2 text-xs text-white focus:ring-1 focus:ring-[#00f2ff]/30 focus:border-[#00f2ff] outline-none transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-white/50 mb-1 uppercase tracking-widest">TIN Number</label>
                  <input 
                    type="text" 
                    value={manualTin} 
                    onChange={(e) => setManualTin(e.target.value)}
                    placeholder="e.g. 000-000-000-000"
                    className="block w-full rounded border border-white/10 bg-white/5 px-3 py-2 text-xs text-white focus:ring-1 focus:ring-[#00f2ff]/30 focus:border-[#00f2ff] outline-none transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-white/50 mb-1 uppercase tracking-widest">Transaction Date</label>
                  <input 
                    type="date" 
                    value={manualDate} 
                    onChange={(e) => setManualDate(e.target.value)}
                    className="block w-full rounded border border-white/10 bg-white/5 px-3 py-2 text-xs text-white focus:ring-1 focus:ring-[#00f2ff]/30 focus:border-[#00f2ff] outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-white/50 mb-1 uppercase tracking-widest">Category</label>
                  <select 
                    value={manualCategory} 
                    onChange={(e) => setManualCategory(e.target.value)}
                    className="block w-full rounded border border-white/10 bg-white/5 px-3 py-2 text-xs text-white [&>option]:bg-[#020205] [&>option]:text-white focus:ring-1 focus:ring-[#00f2ff]/30 focus:border-[#00f2ff] outline-none cursor-pointer"
                  >
                    <option value="">Select Category</option>
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-white/50 mb-1 uppercase tracking-widest">Company Entity</label>
                  <select 
                    value={manualEntity} 
                    onChange={(e) => setManualEntity(e.target.value)}
                    className="block w-full rounded border border-white/10 bg-white/5 px-3 py-2 text-xs text-white [&>option]:bg-[#020205] [&>option]:text-white focus:ring-1 focus:ring-[#00f2ff]/30 focus:border-[#00f2ff] outline-none cursor-pointer"
                  >
                    <option value="">Select Entity</option>
                    {ENTITIES.map(ent => <option key={ent} value={ent}>{ent}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-white/50 mb-1 uppercase tracking-widest">VAT Amount (₱)</label>
                  <input 
                    type="number" 
                    step="0.01" 
                    value={manualVat} 
                    onChange={(e) => setManualVat(e.target.value)}
                    placeholder="0.00"
                    className="block w-full rounded border border-white/10 bg-white/5 px-3 py-2 text-xs text-white focus:ring-1 focus:ring-[#00f2ff]/30 focus:border-[#00f2ff] outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#00f2ff] mb-1 uppercase tracking-widest">Total Amount (₱)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  value={manualTotal} 
                  onChange={(e) => setManualTotal(e.target.value)}
                  placeholder="0.00"
                  className="block w-full rounded border border-white/10 bg-white/5 px-3 py-2 text-sm font-bold text-[#00f2ff] focus:ring-1 focus:ring-[#00f2ff]/30 focus:border-[#00f2ff] outline-none transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-white/50 mb-1 uppercase tracking-widest">Description / Remarks</label>
                <input 
                  type="text" 
                  value={manualDesc} 
                  onChange={(e) => setManualDesc(e.target.value)}
                  placeholder="Brief note or purchase details..."
                  className="block w-full rounded border border-white/10 bg-white/5 px-3 py-2 text-xs text-white focus:ring-1 focus:ring-[#00f2ff]/30 focus:border-[#00f2ff] outline-none transition-all"
                />
              </div>

              <div className="flex gap-2 justify-end pt-4 border-t border-white/5">
                <button 
                  type="button" 
                  onClick={() => setIsManualModalOpen(false)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded text-xs text-white border border-white/10 font-bold uppercase tracking-wider cursor-pointer font-sans"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2 bg-[#00f2ff] hover:bg-[#00f2ff]/90 text-black rounded text-xs font-extrabold uppercase tracking-widest shadow-sm cursor-pointer border-none font-sans"
                >
                  Save Transaction
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: VIEW RECEIPT MODAL */}
      {viewingReceipt && (
        <div className="fixed inset-0 bg-[#020205]/75 backdrop-blur-md flex items-center justify-center z-[100] p-4 font-sans">
          <div className="glass-panel w-full max-w-sm overflow-hidden flex flex-col font-mono relative">
            {/* Ticket border top */}
            <div className="bg-[#00f2ff]/25 px-5 py-4 text-center border-b-4 border-dashed border-white/20">
              <h4 className="font-extrabold tracking-widest text-sm uppercase text-white">Petty Cash Voucher</h4>
              <p className="text-[9px] font-bold tracking-widest text-[#00f2ff] mt-0.5 uppercase">Reference ID: PCF-{viewingReceipt.id}</p>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="text-center font-black text-sm text-white uppercase border-b border-dashed border-white/10 pb-2 leading-none">
                {viewingReceipt.supplier}
              </div>

              <div className="space-y-1.5 text-[11px] text-white/80">
                <div className="flex justify-between">
                  <span className="text-white/45 uppercase tracking-wider text-[10px]">TIN Number:</span>
                  <span className="font-semibold text-white">{viewingReceipt.tin}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/45 uppercase tracking-wider text-[10px]">Date:</span>
                  <span className="font-semibold text-white">{viewingReceipt.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/45 uppercase tracking-wider text-[10px]">Category:</span>
                  <span className="font-semibold text-white">{viewingReceipt.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/45 uppercase tracking-wider text-[10px]">Entity:</span>
                  <span className="font-semibold text-white">{viewingReceipt.entity}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/45 uppercase tracking-wider text-[10px]">Status:</span>
                  <span className="font-black uppercase text-[10px] text-[#00f2ff]">{viewingReceipt.status}</span>
                </div>
              </div>

              <div className="border-t border-b border-dashed border-white/10 py-2 bg-white/5 px-2 rounded">
                <div className="text-[9px] text-white/40 uppercase font-bold mb-1 tracking-wider">Remarks</div>
                <p className="text-[11px] font-sans italic text-white/90 break-words leading-relaxed">{viewingReceipt.description}</p>
              </div>

              <div className="space-y-1 text-right bg-white/[0.02] p-2.5 rounded border border-white/5">
                <div className="flex justify-between text-[11px] text-white/70">
                  <span className="text-white/40 uppercase tracking-wider text-[10px]">VAT portion:</span>
                  <span className="font-semibold">{formatCurrency(viewingReceipt.vat)}</span>
                </div>
                <div className="flex justify-between text-xs font-bold pt-1 border-t border-white/10 mt-1">
                  <span className="text-white uppercase tracking-widest text-[10px]">Total Amount:</span>
                  <span className="text-[#00f2ff] font-sans text-sm font-black">{formatCurrency(viewingReceipt.total)}</span>
                </div>
              </div>

              <button 
                onClick={() => setViewingReceipt(null)}
                className="w-full bg-white/5 hover:bg-white/10 text-white font-bold rounded-lg text-xs py-2.5 mt-4 cursor-pointer border border-white/10 uppercase tracking-widest"
              >
                Close Receipt View
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
