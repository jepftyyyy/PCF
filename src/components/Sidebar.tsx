import { 
  LayoutDashboard, 
  QrCode, 
  TableProperties, 
  Layers, 
  History, 
  Settings, 
  LogOut, 
  Plus, 
  Wallet
} from 'lucide-react';

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  onNewRequest: () => void;
  userEmail?: string;
}

export default function Sidebar({ activeView, onViewChange, onNewRequest, userEmail }: SidebarProps) {
  const navItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'scanner', name: 'Scanner', icon: QrCode },
    { id: 'table', name: 'PCF Table', icon: TableProperties },
    { id: 'reimbursement', name: 'Reimbursement', icon: Layers },
    { id: 'history', name: 'History', icon: History },
  ];

  return (
    <nav className="fixed left-0 top-0 h-full w-[220px] bg-[#020205]/40 backdrop-blur-xl border-r border-white/5 text-white flex flex-col py-6 px-4 z-50">
      {/* Brand Header */}
      <div className="flex items-center gap-3 mb-8 px-2">
        <div className="w-8 h-8 rounded-full accent-glow flex items-center justify-center outline-none">
          <Wallet className="w-4 h-4 text-black font-bold" />
        </div>
        <div>
          <h1 className="font-sans font-bold text-xs tracking-widest uppercase text-white">Aether PCF</h1>
          <p className="text-[8px] text-cyan-400 font-mono tracking-widest uppercase mt-0.5 font-bold">NODE.09</p>
        </div>
      </div>

      {/* New Request Button */}
      <button 
        onClick={onNewRequest}
        className="w-full bg-[#00f2ff] hover:bg-[#00f2ff]/90 text-black font-sans font-bold text-[11px] uppercase tracking-widest rounded-xl py-3 px-4 mb-6 flex items-center justify-center gap-2 transition-all duration-300 shadow-[0_0_15px_rgba(0,242,255,0.25)] hover:shadow-[0_0_25px_rgba(0,242,255,0.5)] cursor-pointer"
        id="btn-new-request"
      >
        <Plus className="w-4 h-4 text-black stroke-[3px]" />
        New Request
      </button>

      {/* Main Navigation */}
      <ul className="flex-1 flex flex-col gap-1.5 list-none p-0 m-0">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = activeView === item.id;
          return (
            <li key={item.id}>
              <button
                onClick={() => onViewChange(item.id)}
                className={`w-full flex items-center gap-3 py-2.5 px-3 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-300 cursor-pointer text-left ${
                  isActive 
                    ? 'bg-white/10 border-l-2 border-[#00f2ff] text-[#00f2ff] font-bold shadow-[inset_0_0_10px_rgba(0,242,255,0.05)]' 
                    : 'text-white/60 hover:text-[#00f2ff] hover:bg-white/5'
                }`}
                id={`nav-link-${item.id}`}
              >
                <IconComponent className={`w-4 h-4 ${isActive ? 'text-[#00f2ff]' : 'text-white/60 group-hover:text-[#00f2ff]'}`} />
                <span>{item.name}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Footer Navigation */}
      <div className="mt-auto flex flex-col gap-1.5 pt-4 border-t border-white/5">
        <button
          onClick={() => onViewChange('settings')}
          className={`w-full flex items-center gap-3 py-2.5 px-3 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-300 cursor-pointer text-left ${
            activeView === 'settings' 
              ? 'bg-white/10 border-l-2 border-[#00f2ff] text-[#00f2ff]' 
              : 'text-white/60 hover:text-[#00f2ff] hover:bg-white/5'
          }`}
          id="nav-link-settings"
        >
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </button>
        <button
          onClick={() => onViewChange('logout')}
          className="w-full flex items-center gap-3 py-2.5 px-3 rounded-lg text-xs font-semibold uppercase tracking-wider text-white/40 hover:text-white hover:bg-white/5 transition-all duration-300 cursor-pointer text-left"
          id="nav-link-logout"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>

      {/* Mini Profile Info */}
      {userEmail && (
        <div className="mt-4 pt-4 border-t border-white/5 px-1 text-[9px] text-white/40 font-mono tracking-wider truncate">
          {userEmail}
        </div>
      )}
    </nav>
  );
}
