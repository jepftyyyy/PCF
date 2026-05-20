import { Search, Bell, HelpCircle } from 'lucide-react';
import { formatCurrency } from '../data';

interface TopBarProps {
  activeView: string;
  totalBalance: number;
  remainingBalance: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onViewNotifications: () => void;
  unreadCount: number;
}

export default function TopBar({
  activeView,
  totalBalance,
  remainingBalance,
  searchQuery,
  onSearchChange,
  onViewNotifications,
  unreadCount
}: TopBarProps) {
  const getHeaderTitle = () => {
    switch (activeView) {
      case 'dashboard':
        return 'Liquidity Dashboard';
      case 'scanner':
        return 'Receipt Scanner';
      case 'table':
        return 'Petty Cash Table';
      case 'reimbursement':
        return 'Reimbursement Batches';
      case 'history':
        return 'Transaction History';
      case 'settings':
        return 'System Settings';
      default:
        return 'Liquidity Dashboard';
    }
  };

  return (
    <header className="bg-[#020205]/40 backdrop-blur-xl border-b border-white/5 h-16 flex items-center justify-between px-8 sticky top-0 z-40 shrink-0">
      <div className="flex items-center gap-6">
        <h2 className="font-sans text-sm font-bold tracking-widest uppercase text-white">{getHeaderTitle()}</h2>
        
        {/* Search input in header (where applicable, e.g. dashboard, table, or history) */}
        {['dashboard', 'table', 'history'].includes(activeView) && (
          <div className="hidden md:flex items-center bg-white/5 rounded-full px-3 py-1.5 border border-white/10 focus-within:border-[#00f2ff]/60 focus-within:ring-1 focus-within:ring-[#00f2ff]/30 transition-all w-64">
            <Search className="text-white/40 w-4 h-4 mr-2" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search entries, suppliers, categories..."
              className="bg-transparent border-none outline-none focus:ring-0 text-xs w-full placeholder:text-white/40 text-white py-0 font-sans"
              id="header-search-input"
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-6 font-sans">
        {/* Fund Balance Badge */}
        <div className="font-sans text-xs font-semibold text-white/70 bg-white/5 px-4 py-2 rounded-full border border-white/10">
          Remaining Balance: <span className="text-[#00f2ff] font-bold ml-1">{formatCurrency(remainingBalance)}</span>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-2">
          {/* Notification Button */}
          <button 
            onClick={onViewNotifications}
            className="p-2 text-white/60 hover:text-[#00f2ff] hover:bg-white/5 transition-colors rounded-full relative cursor-pointer active:opacity-80 flex items-center justify-center border-none"
            id="btn-notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-[#00f2ff] rounded-full border-2 border-[#020205] animate-pulse"></span>
            )}
          </button>
          
          <button className="p-2 text-white/60 hover:text-[#00f2ff] hover:bg-white/5 transition-colors rounded-full cursor-pointer active:opacity-80 flex items-center justify-center border-none">
            <HelpCircle className="w-5 h-5" />
          </button>
        </div>

        {/* Manager Avatar */}
        <div className="w-8 h-8 rounded-full bg-white/10 text-white border border-white/10 cursor-pointer overflow-hidden flex items-center justify-center font-bold text-xs select-none">
          <img 
            alt="Manager Avatar" 
            className="w-full h-full object-cover" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDlNCyM45Axw71zuYWd20CTyt1gi3-19NWwfCOh-_JuayMPdYOdgvcDSNdFyj34p1_Tp-3oc5GXQAWpTovv0H6DUv_XuwW_M_HIFPd7NXAZ6gkoLTZY5KZvYJSJntHPt34SEn5NZ7eoZV-mob-tH02nCSFvFAaQNsHqeI2cToZaDgyZoKWii3qscQb5r70SVXLhp1VCkGA7k-EHSGalAbDeEL6shRgSIC9T2fpdkeMScUU6_EkN88mc0unYmiiLpqJm5MPAnu0_Vf7_" 
          />
        </div>
      </div>
    </header>
  );
}
