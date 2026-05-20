import React, { useState } from 'react';
import { 
  Settings, 
  HelpCircle, 
  CheckCircle, 
  ShieldCheck, 
  Sliders, 
  Sparkles 
} from 'lucide-react';
import { formatCurrency } from '../data';

interface SettingsViewProps {
  allowance: number;
  onUpdateAllowance: (amount: number) => void;
  ruleCeiling: number;
  onUpdateRuleCeiling: (amount: number) => void;
}

export default function SettingsView({
  allowance,
  onUpdateAllowance,
  ruleCeiling,
  onUpdateRuleCeiling
}: SettingsViewProps) {
  const [tempAllowance, setTempAllowance] = useState(allowance.toString());
  const [tempCeiling, setTempCeiling] = useState(ruleCeiling.toString());
  const [isSaved, setIsSaved] = useState(false);

  const [notificationToggle, setNotificationToggle] = useState(true);
  const [autoOcrToggle, setAutoOcrToggle] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const appAllowance = parseFloat(tempAllowance);
    const appCeiling = parseFloat(tempCeiling);

    if (!isNaN(appAllowance) && appAllowance > 0) {
      onUpdateAllowance(appAllowance);
    }
    if (!isNaN(appCeiling) && appCeiling > 0) {
      onUpdateRuleCeiling(appCeiling);
    }

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto glass-panel p-6 font-sans">
      <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/5">
        <Settings className="w-5 h-5 text-[#00f2ff] drop-shadow-[0_0_5px_#00f2ff]" />
        <h2 className="text-sm font-extrabold text-white m-0 uppercase tracking-widest">System Configurations & Rules</h2>
      </div>

      {isSaved && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-lg flex items-center gap-2 mb-6 text-xs">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Success! Petty Cash limits and policies updated successfully.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6 text-xs text-white/90">
         
         {/* Section 1: Fund Settings */}
        <div className="space-y-4">
          <h3 className="text-xs font-black text-[#00f2ff] flex items-center gap-1.5 uppercase tracking-widest">
            <Sliders className="w-3.5 h-3.5" />
            Global Petty Cash caps
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-white/50 mb-1.5 uppercase tracking-widest">Total Fund Allowance Ceiling (₱)</label>
              <input 
                type="number" 
                value={tempAllowance}
                onChange={(e) => setTempAllowance(e.target.value)}
                placeholder="5000"
                className="block w-full rounded border border-white/10 bg-white/5 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00f2ff] focus:ring-1 focus:ring-[#00f2ff]/30 transition-all"
              />
              <p className="text-[10px] text-white/40 mt-1.5">Default initial allowance allocation per branch liquidity cycle.</p>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-white/50 mb-1.5 uppercase tracking-widest">Flagging Threshold limit (₱)</label>
              <input 
                type="number" 
                value={tempCeiling}
                onChange={(e) => setTempCeiling(e.target.value)}
                placeholder="1000"
                className="block w-full rounded border border-white/10 bg-white/5 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00f2ff] focus:ring-1 focus:ring-[#00f2ff]/30 transition-all"
              />
              <p className="text-[10px] text-white/40 mt-1.5">Spends above this limit will trigger an audit alert in reimbursement queue logs.</p>
            </div>
          </div>
        </div>

        {/* Section 2: Scanners Rule settings */}
        <div className="space-y-4 pt-4 border-t border-white/5">
          <h3 className="text-xs font-black text-[#00f2ff] flex items-center gap-1.5 uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            OCR Scanning Integrations
          </h3>

          <div className="space-y-3">
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input 
                type="checkbox" 
                checked={autoOcrToggle}
                onChange={(e) => setAutoOcrToggle(e.target.checked)}
                className="rounded border-white/10 text-cyan-400 focus:ring-cyan-400 h-4 w-4 bg-white/5 cursor-pointer mt-0.5"
              />
              <div>
                <span className="text-xs font-bold text-white block">Enable AI Auto-Categorization</span>
                <span className="text-[10px] text-white/40">Classify scanned invoices immediately based on supplier keywords.</span>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input 
                type="checkbox" 
                checked={notificationToggle}
                onChange={(e) => setNotificationToggle(e.target.checked)}
                className="rounded border-white/10 text-cyan-400 focus:ring-cyan-400 h-4 w-4 bg-white/5 cursor-pointer mt-0.5"
              />
              <div>
                <span className="text-xs font-bold text-white block">Automated Auditor Alerts</span>
                <span className="text-[10px] text-white/40">Pop notification banner if limit threshold cap gets surpassed.</span>
              </div>
            </label>
          </div>
        </div>

        {/* Section 3: User details */}
        <div className="space-y-3 pt-4 border-t border-white/5">
          <h3 className="text-xs font-black text-[#00f2ff] flex items-center gap-1.5 uppercase tracking-widest mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            Security & Authentication
          </h3>
          <div className="p-3 bg-white/[0.01] border border-white/5 rounded-lg space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-white/45 uppercase tracking-wider text-[10px]">Audit Authority role:</span>
              <span className="font-extrabold text-white">Chief Financial Officer (CFO)</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-white/45 uppercase tracking-wider text-[10px]">Active digital footprint:</span>
              <span className="font-mono text-white/80">SHA-256 Ledger Signed</span>
            </div>
          </div>
        </div>

        {/* Form buttons */}
        <div className="pt-4 border-t border-white/5 flex justify-end">
          <button 
            type="submit"
            className="px-6 py-2.5 bg-[#00f2ff] hover:bg-[#00f2ff]/90 text-black font-extrabold uppercase tracking-widest rounded-lg text-xs shadow-[0_0_15px_rgba(0,242,255,0.25)] hover:shadow-[0_0_25px_rgba(0,242,255,0.4)] transition-all border-none cursor-pointer font-sans"
          >
            Apply Configurations
          </button>
        </div>

      </form>
    </div>
  );
}
