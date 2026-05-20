import { useState } from 'react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import DashboardView from './components/DashboardView';
import ScannerView from './components/ScannerView';
import PCFTableView from './components/PCFTableView';
import ReimbursementView from './components/ReimbursementView';
import HistoryView from './components/HistoryView';
import SettingsView from './components/SettingsView';

import { PCFEntry, ReimbursementBatch, ReimbursementItem } from './types';
import { 
  INITIAL_ENTRIES, 
  INITIAL_BATCHES, 
  CATEGORIES, 
  ENTITIES 
} from './data';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, AlertTriangle, HelpCircle } from 'lucide-react';

export default function App() {
  const [activeView, setActiveView] = useState<string>('dashboard');
  const [allowance, setAllowance] = useState<number>(5000.00);
  const [ruleCeiling, setRuleCeiling] = useState<number>(1000.00);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Tables State
  const [entries, setEntries] = useState<PCFEntry[]>(INITIAL_ENTRIES);
  const [batches, setBatches] = useState<ReimbursementBatch[]>(INITIAL_BATCHES);

  // Dynamic remaining balance
  const approvedTotal = entries
    .filter(e => e.status === 'Approved')
    .reduce((sum, item) => sum + item.total, 0);
  const remainingBalance = Math.max(0, allowance - approvedTotal);

  // Notification center
  const [notifications, setNotifications] = useState([
    { id: 1, text: 'Batch BATCH-2024-001 has 1 flagged limit excess item.', unread: true },
    { id: 2, text: 'Petty cash fund balance has fallen below 60% capacity.', unread: true }
  ]);
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);

  // Core functions
  const handleAddEntry = (newEntry: Omit<PCFEntry, 'id'>) => {
    // Generate next sequential or unique ID
    const maxId = entries.reduce((max, item) => item.id > max ? item.id : max, 1000);
    const completedEntry: PCFEntry = {
      ...newEntry,
      id: maxId + 1
    };

    setEntries(prev => [completedEntry, ...prev]);

    // Push Notification
    setNotifications(prev => [
      { 
        id: Date.now(), 
        text: `New entry #${completedEntry.id} logged for ${completedEntry.supplier} (${completedEntry.category})`, 
        unread: true 
      },
      ...prev
    ]);

    // Navigate to PCF Table so user sees the addition
    setActiveView('table');
  };

  const handleDeleteEntry = (id: number) => {
    setEntries(prev => prev.filter(e => e.id !== id));
  };

  const handleUpdateEntry = (updated: PCFEntry) => {
    setEntries(prev => prev.map(e => e.id === updated.id ? updated : e));
  };

  const handleEditAllowance = (amount: number) => {
    setAllowance(amount);
  };

  // Create batch dynamically from selected table checkboxes
  const handleSubmitForReimbursement = (selectedIds: number[]) => {
    const selectedEntries = entries.filter(e => selectedIds.includes(e.id));
    if (selectedEntries.length === 0) return;

    // Create unique batch code
    const batchNo = batches.length + 1;
    const batchId = `BATCH-2024-00${batchNo}`;

    const items: ReimbursementItem[] = selectedEntries.map((entry, index) => {
      const isFlagged = entry.total >= ruleCeiling;
      return {
        id: `ITEM-${100 + index}`,
        date: entry.date,
        category: entry.category,
        supplier: entry.supplier,
        description: entry.description,
        vat: entry.vat,
        total: entry.total,
        flagged: isFlagged,
        flagReason: isFlagged ? 'Limit Exceeded' : undefined
      };
    });

    const totalAmount = items.reduce((sum, item) => sum + item.total, 0);
    const flaggedAmount = items.filter(i => i.flagged).reduce((sum, item) => sum + item.total, 0);
    const eligibleAmount = totalAmount - flaggedAmount;

    const newBatch: ReimbursementBatch = {
      id: batchId,
      date: new Date().toISOString().split('T')[0],
      status: 'Pending',
      itemsCount: items.length,
      totalAmount,
      submittedDate: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      items,
      eligibleCount: items.filter(i => !i.flagged).length,
      eligibleAmount,
      flaggedAmount
    };

    // Update entries inside state to denote pending processing
    setEntries(prev => prev.map(e => selectedIds.includes(e.id) ? { ...e, status: 'Processing' as const } : e));
    setBatches(prev => [newBatch, ...prev]);

    setNotifications(prev => [
      { id: Date.now(), text: `Reimbursement batch ${batchId} structured with ${items.length} items. Ready for audit approval!`, unread: true },
      ...prev
    ]);

    // Go to reimbursement layout automatically
    setActiveView('reimbursement');
  };

  const handleApproveBatch = (batchId: string, signature: string) => {
    setBatches(prev => prev.map(b => b.id === batchId ? { ...b, status: 'Approved' as const, signature } : b));
    
    // Find batch being approved
    const targetBatch = batches.find(b => b.id === batchId);
    if (targetBatch) {
      // Approve all linked PCF entries so Used and Remaining balances shift
      const supplierNames = targetBatch.items.map(item => item.supplier);
      setEntries(prev => prev.map(e => 
        supplierNames.includes(e.supplier) && e.status === 'Pending' || e.status === 'Processing'
          ? { ...e, status: 'Approved' as const } 
          : e
      ));
    }

    setNotifications(prev => [
      { id: Date.now(), text: `Batch ${batchId} approved and disbursed! Deducted from liquidity ledger.`, unread: true },
      ...prev
    ]);
  };

  const handleCreateEmptyBatch = () => {
    // Generate a default batch structured beautifully
    const batchNo = batches.length + 1;
    const batchId = `BATCH-2024-00${batchNo}`;

    const newBatch: ReimbursementBatch = {
      id: batchId,
      date: new Date().toISOString().split('T')[0],
      status: 'Pending',
      itemsCount: 1,
      totalAmount: 450.00,
      submittedDate: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      eligibleCount: 1,
      eligibleAmount: 450.00,
      flaggedAmount: 0.00,
      items: [
        {
          id: 'ITEM-111',
          date: 'Oct 24',
          category: 'Transportation',
          supplier: 'Grab Taxi',
          description: 'Document courier transfer branch files',
          vat: 0.00,
          total: 450.00,
          flagged: false
        }
      ]
    };

    setBatches(prev => [newBatch, ...prev]);
    setNotifications(prev => [
      { id: Date.now(), text: `Empty queue draft batch ${batchId} created. Please add items manually or bulk select above.`, unread: true },
      ...prev
    ]);
  };

  const handleNewRequestTrigger = () => {
    // Navigates directly to scanner tab
    setActiveView('scanner');
  };

  const unreadNotificationsCount = notifications.filter(n => n.unread).length;

  // View router with subtle entry movement
  const renderViewContent = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <DashboardView 
            entries={entries} 
            batches={batches} 
            allowance={allowance} 
            onViewChange={setActiveView} 
            onEditAllowance={handleEditAllowance} 
          />
        );
      case 'scanner':
        return (
          <ScannerView 
            onSaveEntry={handleAddEntry} 
          />
        );
      case 'table':
        return (
          <PCFTableView 
            entries={entries} 
            allowance={allowance} 
            onAddEntry={handleAddEntry} 
            onDeleteEntry={handleDeleteEntry} 
            onUpdateEntry={handleUpdateEntry} 
            onSubmitForReimbursement={handleSubmitForReimbursement} 
          />
        );
      case 'reimbursement':
        return (
          <ReimbursementView 
            batches={batches} 
            onApproveBatch={handleApproveBatch} 
            onCreateBatch={handleCreateEmptyBatch} 
          />
        );
      case 'history':
        return (
          <HistoryView 
            entries={entries} 
            batches={batches} 
          />
        );
      case 'settings':
        return (
          <SettingsView 
            allowance={allowance} 
            onUpdateAllowance={handleEditAllowance} 
            ruleCeiling={ruleCeiling} 
            onUpdateRuleCeiling={setRuleCeiling} 
          />
        );
      default:
        return (
          <DashboardView 
            entries={entries} 
            batches={batches} 
            allowance={allowance} 
            onViewChange={setActiveView} 
            onEditAllowance={handleEditAllowance} 
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#020205] text-white flex relative overflow-hidden">
      {/* Immersive Space Nebula Background Layer */}
      <div className="absolute inset-0 nebula-bg opacity-70 z-0"></div>
      
      {/* Additional space energy flares */}
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-gradient-to-tl from-cyan-500/10 to-transparent rounded-full blur-[100px] pointer-events-none z-0"></div>
      <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-gradient-to-br from-indigo-500/5 to-transparent rounded-full blur-[100px] pointer-events-none z-0"></div>

      {/* Permanent Fixed Nav Sidebar */}
      <Sidebar 
        activeView={activeView} 
        onViewChange={setActiveView} 
        onNewRequest={handleNewRequestTrigger} 
        userEmail="cfo_ledger@hq.com" 
      />

      {/* Main content body panel */}
      <div className="flex-1 pl-[220px] flex flex-col min-h-screen relative z-10">
        <TopBar 
          activeView={activeView} 
          totalBalance={allowance} 
          remainingBalance={remainingBalance} 
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onViewNotifications={() => setShowNotificationsDropdown(!showNotificationsDropdown)}
          unreadCount={unreadNotificationsCount}
        />

        {/* Dynamic sliding alert centers */}
        {showNotificationsDropdown && (
          <div className="absolute top-16 right-8 w-80 glass-panel p-4 z-50 font-sans text-xs flex flex-col gap-2">
            <div className="flex justify-between items-center border-b border-white/10 pb-2 mb-1">
              <span className="font-bold text-white uppercase tracking-wider">Notifications Hub</span>
              <button 
                onClick={() => {
                  setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
                  setShowNotificationsDropdown(false);
                }}
                className="text-[10px] text-cyan-400 hover:text-cyan-300 font-bold bg-transparent border-none cursor-pointer"
              >
                Mark all read
              </button>
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {notifications.map((n) => (
                <div key={n.id} className={`p-2 rounded text-left ${n.unread ? 'bg-cyan-500/10 border-l-2 border-cyan-400' : 'bg-white/5'}`}>
                  <p className="text-[11px] leading-relaxed text-white/80 font-sans">{n.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Dynamic content transition routing box with standard opacity slide animations */}
        <main className="flex-1 p-8 overflow-y-auto relative z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {renderViewContent()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
