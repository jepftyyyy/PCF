export interface PCFEntry {
  id: number;
  date: string;
  supplier: string;
  tin: string;
  category: string;
  entity: string;
  vat: number;
  total: number;
  status: 'Approved' | 'Pending' | 'Rejected' | 'Processing';
  description: string;
}

export interface ReimbursementItem {
  id: string; // e.g. "ITEM-001"
  date: string;
  category: string;
  supplier: string;
  description: string;
  vat: number;
  total: number;
  flagged?: boolean;
  flagReason?: string;
}

export interface ReimbursementBatch {
  id: string; // e.g. "BATCH-2024-001"
  date: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  itemsCount: number;
  totalAmount: number;
  items: ReimbursementItem[];
  submittedDate: string;
  signature?: string; // canvas draw base64 url
  eligibleCount: number;
  eligibleAmount: number;
  flaggedAmount: number;
}
