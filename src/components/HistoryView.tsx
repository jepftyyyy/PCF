import { useState } from 'react';
import { 
  Search, 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  FileText, 
  Filter, 
  RefreshCw,
  FolderOpen,
  FileCheck2,
  ListFilter
} from 'lucide-react';
import { PCFEntry, ReimbursementBatch } from '../types';
import { formatCurrency, CATEGORIES } from '../data';

interface HistoryViewProps {
  entries: PCFEntry[];
  batches: ReimbursementBatch[];
}

interface CombinedRecord {
  id: string; // e.g., "PCF-1042" or "BAT-089"
  date: string;
  type: 'Entry' | 'Batch';
  title: string;
  subtitle: string;
  category: string;
  amount: number;
  status: 'Reimbursed' | 'Processing' | 'Approved' | 'Rejected' | 'Pending';
}

export default function HistoryView({ entries, batches }: HistoryViewProps) {
  // We combine entries and batches for a unified history search log
  const combinedData: CombinedRecord[] = [
    // Approved entries
    ...entries.map(e => ({
      id: `PCF-${e.id}`,
      date: e.date,
      type: 'Entry' as const,
      title: e.supplier,
      subtitle: e.description,
      category: e.category,
      amount: e.total,
      status: (e.status === 'Approved' ? 'Reimbursed' : e.status) as any
    })),
    // Approved batches
    ...batches.map(b => ({
      id: b.id.replace('BATCH-', 'BAT-'),
      date: b.date,
      type: 'Batch' as const,
      title: b.id,
      subtitle: `Multiple Suppliers (${b.itemsCount} entries)`,
      category: 'Mixed',
      amount: b.totalAmount,
      status: (b.status === 'Approved' ? 'Reimbursed' : b.status) as any
    }))
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Filter conditions
  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState('');
  const [recordType, setRecordType] = useState('all');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState('Newest');

  const handleClearFilters = () => {
    setSearch('');
    setDateRange('');
    setRecordType('all');
    setCategory('');
    setStatus('');
  };

  const filteredRecords = combinedData.filter((rec) => {
    const matchesSearch = 
      rec.title.toLowerCase().includes(search.toLowerCase()) ||
      rec.subtitle.toLowerCase().includes(search.toLowerCase()) ||
      rec.id.toLowerCase().includes(search.toLowerCase());
    
    const matchesType = recordType === 'all' ? true : rec.type.toLowerCase() === recordType;
    const matchesCategory = category ? rec.category === category : true;
    const matchesStatus = status ? rec.status.toLowerCase() === status : true;
    const matchesDate = dateRange ? rec.date.includes(dateRange) : true;

    return matchesSearch && matchesType && matchesCategory && matchesStatus && matchesDate;
  });

  // Sort
  const sortedRecords = [...filteredRecords].sort((a, b) => {
    if (sortBy === 'Newest') {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    } else if (sortBy === 'Oldest') {
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    } else if (sortBy === 'High') {
      return b.amount - a.amount;
    }
    return 0;
  });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  const totalPages = Math.ceil(sortedRecords.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedRecords = sortedRecords.slice(startIndex, startIndex + itemsPerPage);

  const handleExportCSV = () => {
    alert('Preparing Microsoft Excel CSV export sheet for download... completed!');
  };

  const handleExportPDF = () => {
    alert('Generating high-resolution ledger balance PDF summary document... completed!');
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto font-sans">
      
      {/* Header section with exporting */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h3 className="text-base font-extrabold text-white uppercase tracking-wider mb-1">Audit Ledger & Transaction History</h3>
          <p className="text-xs text-white/50">View and examine past approved petty cash receipts and reimbursement batches.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleExportCSV}
            className="flex items-center px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-xs font-bold hover:bg-white/10 transition-all cursor-pointer uppercase tracking-widest shrink-0"
          >
            <Download className="w-4 h-4 mr-2 text-white/75" />
            Export CSV
          </button>
          <button 
            onClick={handleExportPDF}
            className="flex items-center px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-xs font-bold hover:bg-white/10 transition-all cursor-pointer uppercase tracking-widest shrink-0"
          >
            <FileText className="w-4 h-4 mr-2 text-white/75" />
            Export PDF Summary
          </button>
        </div>
      </div>

      {/* Robust Filter Bar */}
      <div className="glass-panel p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          
          {/* Search */}
          <div className="col-span-1 lg:col-span-2">
            <label className="block text-[9px] font-bold text-white/50 mb-1.5 uppercase tracking-widest">Search Records</label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
              <input 
                type="text"
                placeholder="Supplier, TIN, Batch Code..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-[#00f2ff] focus:ring-1 focus:ring-[#00f2ff]/30 text-white outline-none transition-all"
              />
            </div>
          </div>

          {/* Date range */}
          <div>
            <label className="block text-[9px] font-bold text-white/50 mb-1.5 uppercase tracking-widest">Month</label>
            <div className="relative">
              <Calendar className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
              <input 
                type="text" 
                placeholder="e.g. 2023-10"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-[#00f2ff] focus:ring-1 focus:ring-[#00f2ff]/30 text-white outline-none transition-all"
              />
            </div>
          </div>

          {/* Record type */}
          <div>
            <label className="block text-[9px] font-bold text-white/50 mb-1.5 uppercase tracking-widest">Record Type</label>
            <select
              value={recordType}
              onChange={(e) => setRecordType(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#00f2ff] text-white outline-none cursor-pointer [&>option]:bg-[#020205] [&>option]:text-white"
            >
              <option value="all">All Types</option>
              <option value="entry">Single Entry</option>
              <option value="batch">Reimbursement Batch</option>
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="block text-[9px] font-bold text-white/50 mb-1.5 uppercase tracking-widest">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#00f2ff] text-white outline-none cursor-pointer [&>option]:bg-[#020205] [&>option]:text-white"
            >
              <option value="">All Statuses</option>
              <option value="reimbursed">Reimbursed</option>
              <option value="processing">Processing</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

        </div>

        {/* Action triggers */}
        <div className="flex justify-end gap-3 mt-2 border-t border-white/5 pt-4">
          <button 
            onClick={handleClearFilters}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Unified Table view */}
      <div className="glass-panel flex flex-col overflow-hidden">
        
        <div className="px-5 py-4 border-b border-white/5 flex justify-between items-center bg-white/[0.01] shrink-0">
          <div className="text-[10px] font-bold text-white/50 uppercase tracking-widest">
            Showing {sortedRecords.length} unified records
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-white/45 font-sans font-semibold">Sort by:</span>
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent border-none text-[#00f2ff] font-extrabold focus:ring-0 cursor-pointer p-0 pr-4 outline-none [&>option]:bg-[#020205] [&>option]:text-white text-xs"
            >
              <option value="Newest">Date (Newest First)</option>
              <option value="Oldest">Date (Oldest First)</option>
              <option value="High">Amount (High to Low)</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead className="bg-white/5 border-b border-white/10 text-[10px] font-bold text-white/50 uppercase tracking-widest">
              <tr>
                <th className="px-5 py-3 font-bold">Date</th>
                <th className="px-5 py-3 font-bold">Type</th>
                <th className="px-5 py-3 font-bold">ID / Batch Reference</th>
                <th className="px-5 py-3 font-bold">Description & Supplier</th>
                <th className="px-5 py-3 font-bold">Category</th>
                <th className="px-5 py-3 font-bold text-right">Amount</th>
                <th className="px-5 py-3 font-bold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-white/95">
              {paginatedRecords.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-white/40">
                    No matching audit logs or historic entries found. Try resetting the filters.
                  </td>
                </tr>
              ) : (
                paginatedRecords.map((rec) => (
                  <tr 
                    key={rec.id}
                    className="hover:bg-white/5 transition-all duration-150"
                  >
                    <td className="px-5 py-4 font-mono text-white/50 font-semibold text-[11px]">{rec.date}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest transition-colors ${
                        rec.type === 'Batch' 
                          ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' 
                          : 'bg-white/5 text-white/80 border border-white/10'
                      }`}>
                        {rec.type === 'Batch' ? (
                          <FolderOpen className="w-3.5 h-3.5" />
                        ) : (
                          <FileCheck2 className="w-3.5 h-3.5" />
                        )}
                        {rec.type}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono text-[11px] font-bold text-white/40">{rec.id}</td>
                    <td className="px-5 py-4">
                      <div className="font-extrabold text-white text-xs">{rec.title}</div>
                      <div className="text-[11px] text-white/50 mt-0.5 max-w-sm truncate">{rec.subtitle}</div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="bg-white/5 border border-white/10 text-white/80 text-[10px] font-semibold tracking-wider px-2 py-0.5 rounded-full inline-block uppercase">
                        {rec.category}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right font-black text-[#00f2ff]">{formatCurrency(rec.amount)}</td>
                    <td className="px-5 py-4 text-center select-none">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest border ${
                        rec.status === 'Reimbursed' || rec.status === 'Approved'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : rec.status === 'Processing' || rec.status === 'Pending'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                      }`}>
                        {rec.status === 'Reimbursed' ? 'Approved & Disbursed' : rec.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination logs */}
        <div className="p-4 border-t border-white/5 bg-white/[0.02] flex items-center justify-between shrink-0">
          <span className="text-xs text-white/40">
            Showing {paginatedRecords.length === 0 ? 0 : startIndex + 1} to {Math.min(startIndex + itemsPerPage, sortedRecords.length)} of {sortedRecords.length} records
          </span>
          <div className="flex items-center gap-1 font-sans">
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

    </div>
  );
}
