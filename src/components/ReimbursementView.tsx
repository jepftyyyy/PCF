import React, { useState, useRef, useEffect } from 'react';
import { 
  Plus, 
  Clock, 
  CheckCircle, 
  Download, 
  Calendar, 
  FileText,
  AlertTriangle,
  Layers,
  Signature,
  FileDown
} from 'lucide-react';
import { ReimbursementBatch, ReimbursementItem } from '../types';
import { formatCurrency } from '../data';

interface ReimbursementViewProps {
  batches: ReimbursementBatch[];
  onApproveBatch: (batchId: string, signature: string) => void;
  onCreateBatch: () => void;
}

export default function ReimbursementView({
  batches,
  onApproveBatch,
  onCreateBatch
}: ReimbursementViewProps) {
  const [selectedBatchId, setSelectedBatchId] = useState<string>(
    batches.length > 0 ? batches[0].id : ''
  );

  const selectedBatch = batches.find(b => b.id === selectedBatchId);

  // Signature Draw State Handles
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);

  // Clear signature canvas
  const handleClearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Draw backing dashed reference line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(10, canvas.height - 15);
    ctx.lineTo(canvas.width - 10, canvas.height - 15);
    ctx.stroke();
    setHasSignature(false);
  };

  // Redraw dashboard reference lines on canvas load
  useEffect(() => {
    handleClearSignature();
  }, [selectedBatchId]);

  // Mouse Draw Canvas triggers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = '#00f2ff'; // Cyan neon signature ink
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.setLineDash([]); // clear reference dashed line format

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasSignature(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const handleApprove = () => {
    if (!selectedBatch) return;
    if (selectedBatch.status !== 'Pending') {
      alert('This batch has already been approved.');
      return;
    }
    if (!hasSignature) {
      alert('Approval signature is required. Please draw your signature in the designated pad first.');
      return;
    }

    const canvas = canvasRef.current;
    const signatureData = canvas ? canvas.toDataURL() : 'SIGNED_MANUALLY';
    onApproveBatch(selectedBatch.id, signatureData);
    alert(`Success! ${selectedBatch.id} has been fully approved for reimbursement clearance.`);
  };

  const handleDownloadPDF = () => {
    if (!selectedBatch) return;
    alert(`Generating & downloading PDF Summary for ${selectedBatch.id}... completed!`);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full items-start">
      
      {/* Left panel: Submission Queue (35%) */}
      <div className="w-full lg:w-[35%] glass-panel flex flex-col h-[calc(100vh-140px)] sticky top-6">
        
        {/* Queue Header */}
        <div className="p-4 border-b border-white/5 flex justify-between items-center bg-white/[0.02] rounded-t-xl shrink-0 font-sans">
          <h3 className="text-xs font-bold text-white uppercase tracking-widest">Submission Queue</h3>
          <button 
            onClick={onCreateBatch}
            className="bg-[#00f2ff] hover:bg-[#00f2ff]/90 text-black px-3 py-1.5 rounded-lg font-sans text-[10px] font-black flex items-center gap-1 transition-all border-none cursor-pointer uppercase tracking-wider shadow-[0_0_10px_rgba(0,242,255,0.2)]"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Batch
          </button>
        </div>

        {/* Batch Queue list scrolling selection */}
        <div className="flex-1 overflow-y-auto p-2 space-y-2 shrink-0">
          {batches.map((batch) => {
            const isSelected = batch.id === selectedBatchId;
            return (
              <div 
                key={batch.id}
                onClick={() => setSelectedBatchId(batch.id)}
                className={`p-4 rounded-lg border cursor-pointer select-none transition-all duration-200 ${
                  isSelected 
                    ? 'shadow-[inset_0_0_15px_rgba(0,242,255,0.06)] bg-[#00f2ff]/10 border-[#00f2ff] border-l-4' 
                    : 'bg-transparent border-white/5 hover:bg-white/[0.03]'
                }`}
              >
                <div className="flex justify-between items-start mb-2 font-sans">
                  <div>
                    <span className="text-sm font-extrabold text-white block">{batch.id}</span>
                    <span className="text-[9px] text-white/40 block mt-0.5 font-mono">{batch.submittedDate}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest border ${
                    batch.status === 'Approved' 
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}>
                    {batch.status}
                  </span>
                </div>
                <div className="flex justify-between items-end mt-3 font-sans">
                  <span className="text-xs text-white/50">{batch.itemsCount} Items</span>
                  <span className={`text-base font-black ${batch.status === 'Approved' ? 'text-[#00f2ff]' : 'text-amber-400'}`}>
                    {formatCurrency(batch.totalAmount)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* Right panel: Selected Batch Detailed Approval Form (65%) */}
      {selectedBatch ? (
        <div className="w-full lg:w-[65%] glass-panel flex flex-col overflow-hidden">
          
          {/* Detailed Header */}
          <div className="p-6 border-b border-white/10 bg-white/[0.01]">
            <div className="flex justify-between items-start font-sans">
              <div>
                <div className="flex items-center gap-3 mb-1.5">
                  <h2 className="text-base font-extrabold text-white uppercase tracking-wider m-0">{selectedBatch.id}</h2>
                  <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest border ${
                    selectedBatch.status === 'Approved' 
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}>
                    {selectedBatch.status === 'Approved' ? 'Approved & Disbursed' : 'Pending Approval'}
                  </span>
                </div>
                <p className="text-xs text-white/45 flex items-center gap-1.5 font-sans">
                  <Calendar className="w-3.5 h-3.5" />
                  Submitted: {selectedBatch.submittedDate}
                </p>
              </div>

              <div className="text-right">
                <p className="text-[10px] font-bold text-white/50 uppercase tracking-widest mb-0.5">Total Reimbursement</p>
                <p className="text-xl font-black text-[#00f2ff]">{formatCurrency(selectedBatch.totalAmount)}</p>
              </div>
            </div>
          </div>

          {/* Itemized list table */}
          <div className="flex-1 overflow-x-auto p-4 shrink-0">
            <table className="w-full text-left border-collapse whitespace-nowrap font-sans">
              <thead>
                <tr className="border-b border-white/10 text-[10px] font-bold text-white/50 uppercase tracking-widest">
                  <th className="py-2.5 px-4 font-bold">Date</th>
                  <th className="py-2.5 px-4 font-bold">Category</th>
                  <th className="py-2.5 px-4 font-bold">Supplier</th>
                  <th className="py-2.5 px-4 font-bold max-w-xs truncate">Description</th>
                  <th className="py-2.5 px-4 font-bold text-right">VAT</th>
                  <th className="py-2.5 px-4 font-bold text-right">Total</th>
                </tr>
              </thead>
              <tbody className="text-xs text-white/95">
                {selectedBatch.items.map((item) => {
                  const isViolation = item.flagged || item.total >= 1000;
                  return (
                    <tr 
                      key={item.id}
                      className={`border-b border-white/5 hover:bg-white/5 transition-colors ${
                        isViolation ? 'bg-rose-500/5' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4 font-mono text-[11px] text-white/40">{item.date}</td>
                      <td className="py-3.5 px-4">
                        <span className="bg-white/5 text-white/80 border border-white/10 text-[10px] font-semibold tracking-wider px-2 py-0.5 rounded">
                          {item.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-white">{item.supplier}</td>
                      <td className="py-3.5 px-4 max-w-xs truncate flex items-center gap-2">
                        <span>{item.description}</span>
                        {isViolation && (
                          <span 
                            className="inline-flex items-center gap-1 bg-rose-500/10 text-rose-400 border border-rose-500/20 px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase"
                            title="PCF rules flagged item exceeding ₱1,000 allowance ceiling"
                          >
                            <AlertTriangle className="w-3 h-3 text-rose-400 shrink-0" />
                            Limit Exceeded
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right font-medium text-white/50">{formatCurrency(item.vat)}</td>
                      <td className={`py-3.5 px-4 text-right font-black ${isViolation ? 'text-rose-400' : 'text-[#00f2ff]'}`}>
                        {formatCurrency(item.total)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Detailed summary and approval signature blocks */}
          <div className="bg-white/[0.02] p-6 rounded-b-xl border-t border-white/10 space-y-6">
            
            {/* Split statistics */}
            <div className="flex justify-between items-center font-sans">
              <div className="flex gap-8">
                <div>
                  <p className="text-[10px] font-bold text-white/45 uppercase tracking-widest mb-1">Eligible Items</p>
                  <p className="text-base font-bold text-white m-0">
                    {selectedBatch.eligibleCount} of {selectedBatch.itemsCount}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-white/45 uppercase tracking-widest mb-1">Eligible Amount</p>
                  <p className="text-base font-bold text-[#00f2ff] m-0">
                    {formatCurrency(selectedBatch.eligibleAmount)}
                  </p>
                </div>
              </div>

              {selectedBatch.flaggedAmount > 0 && (
                <div className="text-right">
                  <p className="text-[10px] font-bold text-rose-400 uppercase tracking-widest mb-1">Flagged / Audit Amount</p>
                  <p className="text-sm font-bold text-rose-400 m-0">
                    {formatCurrency(selectedBatch.flaggedAmount)}
                  </p>
                </div>
              )}
            </div>

            {/* Electronic Signature & actions */}
            <div className="flex flex-col md:flex-row items-stretch md:items-end justify-between gap-6 border-t border-white/5 pt-6">
              
              {/* Drawing Signature box */}
              <div className="flex-1 max-w-xs font-sans">
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-[10px] font-bold text-white/50 uppercase tracking-widest">Manager Approval Signature</label>
                  {hasSignature && selectedBatch.status === 'Pending' && (
                    <button 
                      onClick={handleClearSignature} 
                      className="text-[10px] text-rose-400 hover:text-rose-300 hover:underline border-none bg-transparent cursor-pointer font-bold uppercase tracking-wider"
                    >
                      Clear pad
                    </button>
                  )}
                </div>

                {selectedBatch.status === 'Approved' ? (
                  <div className="border border-emerald-500/20 rounded-lg bg-emerald-500/10 h-24 flex flex-col items-center justify-center text-emerald-400">
                    <CheckCircle className="w-5 h-5 text-emerald-400 mb-1 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
                    <span className="text-[9px] font-bold uppercase tracking-widest font-mono">Digitally Approved and Authorized</span>
                  </div>
                ) : (
                  <div className="relative">
                    <canvas 
                      ref={canvasRef}
                      width={280}
                      height={96}
                      onMouseDown={startDrawing}
                      onMouseMove={draw}
                      onMouseUp={stopDrawing}
                      onMouseLeave={stopDrawing}
                      className="border border-white/10 rounded-lg bg-[#020205] h-24 w-full cursor-crosshair hover:border-[#00f2ff] transition-colors flex items-center justify-center"
                    />
                    {!hasSignature && (
                      <span className="absolute inset-0 flex items-center justify-center text-xs text-white/20 pointer-events-none select-none italic font-sans">
                        Draw your signature here with cursor
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex gap-3 justify-end items-end h-full">
                <button 
                  onClick={handleDownloadPDF}
                  className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-lg font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer uppercase tracking-widest"
                >
                  <FileDown className="w-4 h-4 text-white/60" />
                  Download PDF
                </button>
                {selectedBatch.status === 'Pending' && (
                  <button 
                    onClick={handleApprove}
                    className="px-5 py-2.5 bg-[#00f2ff] hover:bg-[#00f2ff]/90 text-black rounded-lg font-black text-xs flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(0,242,255,0.25)] hover:shadow-[0_0_25px_rgba(0,242,255,0.4)] border-none cursor-pointer uppercase tracking-widest"
                  >
                    <CheckCircle className="w-4 h-4 text-black" />
                    Approve Batch
                  </button>
                )}
              </div>

            </div>

          </div>

        </div>
      ) : (
        <div className="w-full lg:w-[65%] text-center p-12 glass-panel text-white/50 font-sans">
          No submission batches currently selected. Please click on an item in the Submission Queue or click Create Batch.
        </div>
      )}

    </div>
  );
}
