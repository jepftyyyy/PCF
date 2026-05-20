import React, { useState, useRef } from 'react';
import { 
  FileText, 
  Upload, 
  RefreshCw, 
  CheckCircle, 
  FileUp,
  AlertCircle
} from 'lucide-react';
import { CATEGORIES, ENTITIES } from '../data';
import { PCFEntry } from '../types';

interface ScannerViewProps {
  onSaveEntry: (entry: Omit<PCFEntry, 'id'>) => void;
}

export default function ScannerView({ onSaveEntry }: ScannerViewProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [supplierName, setSupplierName] = useState('');
  const [tinNumber, setTinNumber] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState('');
  const [address, setAddress] = useState('');
  const [vatAmount, setVatAmount] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [entity, setEntity] = useState('');
  const [remarks, setRemarks] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Trigger scanning simulation
  const handleStartScan = (fileSelected: boolean = false) => {
    setIsScanning(true);
    setSaveSuccess(false);

    // Simulated OCR Scanning
    setTimeout(() => {
      setIsScanning(false);
      // Populate Form inputs with mock OCR extracted receipt data
      setSupplierName('Office Depot Corp.');
      setTinNumber('420-993-219-000');
      setDate('2023-10-25');
      setCategory('Office Supplies');
      setAddress('345 Corporate Parkway, Tech District, City Center');
      setVatAmount('150.00');
      setTotalAmount('1500.00');
      setEntity('HQ');
      setRemarks('Replacement premium printing toner and legal bond paper');
    }, 2000);
  };

  const handleClear = (e: React.FormEvent) => {
    e.preventDefault();
    setSupplierName('');
    setTinNumber('');
    setDate('');
    setCategory('');
    setAddress('');
    setVatAmount('');
    setTotalAmount('');
    setEntity('');
    setRemarks('');
    setSaveSuccess(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierName || !totalAmount) {
      alert('Supplier Name and Total Amount are required to save.');
      return;
    }

    const newEntry: Omit<PCFEntry, 'id'> = {
      date: date || new Date().toISOString().split('T')[0],
      supplier: supplierName,
      tin: tinNumber || '000-000-000-000',
      category: category || 'Miscellaneous',
      entity: entity || 'HQ',
      vat: parseFloat(vatAmount) || 0,
      total: parseFloat(totalAmount) || 0,
      status: 'Pending',
      description: remarks || 'Scanned digital receipt entry'
    };

    onSaveEntry(newEntry);
    setSaveSuccess(true);
    
    // Auto clear success message after 3 seconds
    setTimeout(() => {
      setSaveSuccess(false);
    }, 4000);
  };

  const onFileSelectChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleStartScan(true);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full items-start">
      
      {/* Left Panel: Upload receipt / Camera visualizer */}
      <div 
        onClick={() => {
          if (!isScanning) {
            fileInputRef.current?.click();
          }
        }}
        className="w-full lg:w-[40%] glass-panel-interactive p-6 flex flex-col items-stretch relative min-h-[480px] shrink-0 cursor-pointer"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-bold text-white uppercase tracking-widest">Receipt Scanner Upload</h2>
          <FileUp className="w-5 h-5 text-white/50 group-hover:text-[#00f2ff] transition-colors" />
        </div>

        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*,.pdf" 
          onChange={onFileSelectChange}
        />

        <div className="flex-1 border-2 border-dashed border-white/10 rounded-lg flex flex-col items-center justify-center bg-white/5 hover:bg-white/10 transition-all relative overflow-hidden p-6 text-center select-none min-h-[350px]">
          
          {/* Default state */}
          {!isScanning && (
            <div className="flex flex-col items-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#00f2ff]/10 group-hover:bg-[#00f2ff]/20 flex items-center justify-center text-[#00f2ff] mb-2 transition-all">
                <Upload className="w-8 h-8 text-[#00f2ff] shadow-[0_0_10px_rgba(0,242,255,0.4)]" />
              </div>
              <div>
                <p className="text-sm font-bold text-white leading-snug mb-1">Upload Receipt or Take Photo</p>
                <p className="text-xs text-white/50 font-medium">Drag and drop, or tap to choose file</p>
              </div>
              <button className="px-5 py-2.5 bg-white/5 border border-white/10 rounded-lg shadow-sm text-xs text-white font-bold hover:bg-white/10 flex items-center gap-2 mt-4 cursor-pointer tracking-wider uppercase">
                Browse Files
              </button>
            </div>
          )}

          {/* Scanning Animation overlay */}
          {isScanning && (
            <div className="absolute inset-0 bg-[#020205]/95 backdrop-blur-xl flex flex-col items-center justify-center z-10 p-6">
              
              {/* Simulated Receipt Preview */}
              <div className="relative w-48 h-64 bg-white/5 border border-white/10 shadow-2xl rounded p-4 flex flex-col overflow-hidden text-left">
                {/* Moving cyan scan light */}
                <div className="absolute left-0 right-0 h-1 bg-cyan-400 opacity-85 shadow-[0_0_12px_3px_rgba(34,211,238,0.7)] animate-bounce" style={{ top: '40%' }}></div>
                
                {/* Simulated receipt text lines */}
                <div className="space-y-3 opacity-25">
                  <div className="h-4 bg-[#00f2ff]/40 rounded w-2/3 mx-auto"></div>
                  <div className="h-2 bg-white/40 rounded w-1/2 mx-auto"></div>
                  <div className="h-2 bg-white/40 rounded w-full mt-4"></div>
                  <div className="h-2 bg-white/40 rounded w-4/5"></div>
                  <div className="h-2 bg-white/40 rounded w-11/12"></div>
                  <div className="h-2.5 bg-[#00f2ff]/40 rounded w-1/3 ml-auto mt-6"></div>
                </div>
              </div>

              {/* Progress feedback */}
              <div className="mt-6 flex flex-col items-center gap-2">
                <div className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 text-[#00f2ff] animate-spin" />
                  <p className="text-xs font-bold text-[#00f2ff] tracking-wider uppercase">Scanning receipt ledger...</p>
                </div>
                <p className="text-[10px] text-white/40 font-mono">Extracting VAT, TIN, and Category keys...</p>
              </div>

            </div>
          )}
        </div>
      </div>

      {/* Right Panel: Extracted details form */}
      <div className="w-full lg:w-[65%] glass-panel p-6 flex flex-col">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
          <h2 className="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#00f2ff]" />
            Extracted Metadata
          </h2>
          <span className="bg-white/5 text-cyan-400 px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest border border-white/10">
            Node processing
          </span>
        </div>

        {saveSuccess && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-lg flex items-center gap-2 mb-6 text-xs font-semibold tracking-wide">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Success! Scanned receipt has been recorded. Added to Petty Cash table.</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4 font-sans">
          
          {/* Supplier Name & TIN */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-white/50 mb-1.5 uppercase tracking-widest">Supplier Name</label>
              <input 
                type="text" 
                value={supplierName}
                onChange={(e) => setSupplierName(e.target.value)}
                placeholder="e.g. Office Depot Corp"
                className={`block w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-[#00f2ff] focus:ring-1 focus:ring-[#00f2ff]/30 focus:outline-none transition-all ${isScanning ? 'animate-pulse bg-white/10' : ''}`}
                disabled={isScanning}
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-white/50 mb-1.5 uppercase tracking-widest">TIN Number</label>
              <input 
                type="text" 
                value={tinNumber}
                onChange={(e) => setTinNumber(e.target.value)}
                placeholder="XXX-XXX-XXX"
                className={`block w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-[#00f2ff] focus:ring-1 focus:ring-[#00f2ff]/30 focus:outline-none transition-all ${isScanning ? 'animate-pulse bg-white/10' : ''}`}
                disabled={isScanning}
              />
            </div>
          </div>

          {/* Date & Category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-white/50 mb-1.5 uppercase tracking-widest">Transaction Date</label>
              <input 
                type="date" 
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`block w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-[#00f2ff] focus:ring-1 focus:ring-[#00f2ff]/30 focus:outline-none transition-all ${isScanning ? 'animate-pulse bg-white/10' : ''}`}
                disabled={isScanning}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-white/50 mb-1.5 uppercase tracking-widest">Category</label>
              <select 
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={`block w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-[#00f2ff] focus:ring-1 focus:ring-[#00f2ff]/30 focus:outline-none [&>option]:bg-[#020205] [&>option]:text-white transition-all ${isScanning ? 'animate-pulse bg-white/10' : ''}`}
                disabled={isScanning}
              >
                <option value="">Select Category</option>
                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-[10px] font-bold text-white/50 mb-1.5 uppercase tracking-widest">Store Address</label>
            <textarea 
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Store branch address location..."
              rows={2}
              className={`block w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-[#00f2ff] focus:ring-1 focus:ring-[#00f2ff]/30 focus:outline-none resize-none transition-all ${isScanning ? 'animate-pulse bg-white/10' : ''}`}
              disabled={isScanning}
            />
          </div>

          {/* VAT & Total */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white/5 p-4 rounded-lg border border-white/10">
              <label className="block text-[10px] font-bold text-white/50 mb-1 uppercase tracking-widest">VAT Amount</label>
              <div className="relative mt-1">
                <span className="absolute left-3 top-2 text-[#00f2ff] font-bold text-sm">₱</span>
                <input 
                  type="number" 
                  step="0.01"
                  value={vatAmount}
                  onChange={(e) => setVatAmount(e.target.value)}
                  placeholder="0.00"
                  className="block w-full rounded-md border-none bg-transparent pl-7 pr-3 py-1.5 text-base font-extrabold text-[#00f2ff] text-right focus:ring-0 focus:outline-none"
                  disabled={isScanning}
                />
              </div>
            </div>

            <div className="bg-[#00f2ff]/10 p-4 rounded-lg border border-[#00f2ff]/20 shadow-[inset_0_0_15px_rgba(0,242,255,0.05)]">
              <label className="block text-[10px] font-bold text-[#00f2ff] mb-1 uppercase tracking-widest">Total Amount</label>
              <div className="relative mt-1">
                <span className="absolute left-3 top-2 text-[#00f2ff] font-bold text-sm">₱</span>
                <input 
                  type="number" 
                  step="0.01"
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                  placeholder="0.00"
                  className="block w-full rounded-md border-none bg-transparent pl-7 pr-3 py-1.5 text-lg font-black text-[#00f2ff] text-right focus:ring-0 focus:outline-none"
                  disabled={isScanning}
                  required
                />
              </div>
            </div>
          </div>

          {/* Row 5: Entity and Remarks */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-white/50 mb-1.5 uppercase tracking-widest">Company Entity</label>
              <select 
                value={entity}
                onChange={(e) => setEntity(e.target.value)}
                className={`block w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-[#00f2ff] focus:ring-1 focus:ring-[#00f2ff]/30 focus:outline-none [&>option]:bg-[#020205] [&>option]:text-white transition-all ${isScanning ? 'animate-pulse bg-white/10' : ''}`}
                disabled={isScanning}
              >
                <option value="">Select Entity</option>
                {ENTITIES.map(ent => <option key={ent} value={ent}>{ent}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-white/50 mb-1.5 uppercase tracking-widest">Description / Remarks</label>
              <input 
                type="text" 
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Brief note on expense..."
                className={`block w-full rounded-md border border-[#ffffff]/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-[#00f2ff] focus:ring-1 focus:ring-[#00f2ff]/30 focus:outline-none transition-all ${isScanning ? 'animate-pulse bg-white/10' : ''}`}
                disabled={isScanning}
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="mt-6 pt-4 border-t border-white/5 flex gap-3 justify-end">
            <button 
              onClick={handleClear}
              className="px-5 py-2.5 rounded-lg border border-white/10 text-[11px] uppercase tracking-widest text-[#00f2ff] font-bold hover:bg-white/5 transition-colors flex items-center gap-2 cursor-pointer border-solid bg-transparent"
              disabled={isScanning}
            >
              <RefreshCw className="w-4 h-4 text-[#00f2ff]" />
              Clear fields
            </button>
            <button 
              type="submit"
              className="px-6 py-2.5 rounded-lg bg-[#00f2ff] hover:bg-[#00f2ff]/90 text-[11px] text-black font-extrabold uppercase tracking-widest transition-all shadow-[0_0_15px_rgba(0,242,255,0.25)] hover:shadow-[0_0_25px_rgba(0,242,255,0.5)] flex items-center gap-2 cursor-pointer border-none"
              disabled={isScanning}
            >
              <CheckCircle className="w-4 h-4 text-black" />
              Save to PCF Table
            </button>
          </div>

        </form>
      </div>

    </div>
  );
}
