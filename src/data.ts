import { PCFEntry, ReimbursementBatch } from './types';

export const CATEGORIES = [
  'Meals',
  'Office Supplies',
  'Transportation',
  'Gas',
  'Pantry',
  'Repairs',
  'Communications',
  'Janitorial',
  'Utilities',
  'Miscellaneous'
];

export const ENTITIES = [
  'HQ',
  'Branch A',
  'Branch B',
  'Subsidiary X',
  'Logistics Hub'
];

export const INITIAL_ENTRIES: PCFEntry[] = [
  {
    id: 1042,
    date: '2023-10-24',
    supplier: 'Jollibee Foods Corp.',
    tin: '000-000-000-000',
    category: 'Meals',
    entity: 'HQ',
    vat: 90.00,
    total: 840.00,
    status: 'Approved',
    description: 'Bistro 101 lunch with client'
  },
  {
    id: 1043,
    date: '2023-10-25',
    supplier: 'Pilipinas Shell',
    tin: '111-222-333-444',
    category: 'Transportation',
    entity: 'Branch A',
    vat: 160.71,
    total: 1500.00,
    status: 'Pending',
    description: 'Client meeting transportation'
  },
  {
    id: 1044,
    date: '2023-10-26',
    supplier: 'Mercury Drug Corp.',
    tin: '555-666-777-888',
    category: 'Supplies',
    entity: 'HQ',
    vat: 0.00,
    total: 320.50,
    status: 'Rejected',
    description: 'First aid kit restocking'
  },
  {
    id: 1045,
    date: '2023-10-26',
    supplier: 'Globe Telecom',
    tin: '999-888-777-666',
    category: 'Communications',
    entity: 'HQ',
    vat: 107.03,
    total: 999.00,
    status: 'Pending',
    description: 'Branch communications internet fee'
  },
  {
    id: 1046,
    date: '2023-10-21',
    supplier: 'National Book Store',
    tin: '123-456-789-012',
    category: 'Office Supplies',
    entity: 'HQ',
    vat: 105.00,
    total: 875.00,
    status: 'Approved',
    description: 'Printer ink toner cartridges'
  },
  {
    id: 1047,
    date: '2023-10-22',
    supplier: 'Manam Comfort Filipino',
    tin: '321-654-098-765',
    category: 'Meals',
    entity: 'Branch B',
    vat: 300.00,
    total: 2500.00,
    status: 'Approved',
    description: 'Team dinner celebration'
  },
  {
    id: 1048,
    date: '2023-10-23',
    supplier: 'Ace Hardware',
    tin: '456-123-789-321',
    category: 'Repairs',
    entity: 'HQ',
    vat: 60.00,
    total: 525.00,
    status: 'Approved',
    description: 'Door lock cylinder replacement'
  }
];

export const INITIAL_BATCHES: ReimbursementBatch[] = [
  {
    id: 'BATCH-2024-001',
    date: '2024-10-24',
    status: 'Pending',
    itemsCount: 4,
    totalAmount: 4250.00,
    submittedDate: 'October 24, 2024',
    eligibleCount: 3,
    eligibleAmount: 1750.00,
    flaggedAmount: 2500.00,
    items: [
      {
        id: 'ITEM-001',
        date: 'Oct 20',
        category: 'Office Supplies',
        supplier: 'National Book Store',
        description: 'Printer ink and bond paper',
        vat: 105.00,
        total: 875.00,
        flagged: false
      },
      {
        id: 'ITEM-002',
        date: 'Oct 21',
        category: 'Transportation',
        supplier: 'GrabTaxi',
        description: 'Client meeting fare',
        vat: 0.00,
        total: 350.00,
        flagged: false
      },
      {
        id: 'ITEM-003',
        date: 'Oct 22',
        category: 'Meals',
        supplier: 'Manam',
        description: 'Team lunch',
        vat: 300.00,
        total: 2500.00,
        flagged: true,
        flagReason: 'Limit Exceeded'
      },
      {
        id: 'ITEM-004',
        date: 'Oct 23',
        category: 'Repairs',
        supplier: 'Ace Hardware',
        description: 'Door lock replacement',
        vat: 60.00,
        total: 525.00,
        flagged: false
      }
    ]
  },
  {
    id: 'BATCH-2024-002',
    date: '2024-10-20',
    status: 'Approved',
    itemsCount: 12,
    totalAmount: 8900.50,
    submittedDate: 'October 20, 2024',
    eligibleCount: 12,
    eligibleAmount: 8900.50,
    flaggedAmount: 0.00,
    signature: 'MOCK_SIGNATURE',
    items: [
      {
        id: 'ITEM-201',
        date: 'Oct 10',
        category: 'Office Supplies',
        supplier: 'Office Depot',
        description: 'Envelopes and letterheads',
        vat: 120.00,
        total: 1200.00,
        flagged: false
      },
      {
        id: 'ITEM-202',
        date: 'Oct 11',
        category: 'Gas',
        supplier: 'Shell Station',
        description: 'Courier vehicle fuel refilling',
        vat: 74.00,
        total: 620.00,
        flagged: false
      },
      {
        id: 'ITEM-203',
        date: 'Oct 12',
        category: 'Pantry',
        supplier: '7-Eleven',
        description: 'Coffee machine filters and milk cubes',
        vat: 45.00,
        total: 450.00,
        flagged: false
      }
    ]
  },
  {
    id: 'BATCH-2024-003',
    date: '2024-10-15',
    status: 'Approved',
    itemsCount: 3,
    totalAmount: 1200.00,
    submittedDate: 'October 15, 2024',
    eligibleCount: 3,
    eligibleAmount: 1200.00,
    flaggedAmount: 0.00,
    signature: 'MOCK_SIGNATURE',
    items: [
      {
        id: 'ITEM-301',
        date: 'Oct 04',
        category: 'Transportation',
        supplier: 'Uber',
        description: 'HQ to Branch A documents transfer delivery',
        vat: 0.00,
        total: 450.00,
        flagged: false
      },
      {
        id: 'ITEM-302',
        date: 'Oct 05',
        category: 'Meals',
        supplier: 'Starbucks',
        description: 'Executive morning coffee session',
        vat: 90.00,
        total: 750.00,
        flagged: false
      }
    ]
  }
];

export const formatCurrency = (amount: number, currency: string = '₱'): string => {
  return `${currency}${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
};
