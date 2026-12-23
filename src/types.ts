export type PageId =
  | 'dashboard'
  | 'expenses'
  | 'invoices'
  | 'tasks'
  | 'crm'
  | 'inventory'
  | 'architecture'
  | 'spec';

export type ExpenseStatus = '未承認' | '差戻し' | '承認済';
export type ExpenseCategory =
  | '消耗品費'
  | '旅費交通費'
  | '会議費'
  | '通信費'
  | '交際費'
  | '広告宣伝費';

export interface Expense {
  id: string;
  date: string; // YYYY-MM-DD
  merchant: string;
  category: ExpenseCategory;
  amount: number;
  applicant: string;
  memo: string;
  status: ExpenseStatus;
  receiptName?: string;
}

export type InvoiceStatus = '作成中' | '送付済' | '入金済' | '期限超過';
export type DocType = '見積書' | '請求書';

export interface InvoiceLineItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  docNumber: string;
  docType: DocType;
  clientName: string;
  clientContact: string;
  projectName: string;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  items: InvoiceLineItem[];
  notes: string;
}

export type TaskStatus = '未着手' | '進行中' | '完了';
export type WorkCategory =
  | '営業・提案'
  | '設計・事務'
  | '見積・請求'
  | '現場・対応'
  | '社内会議'
  | 'その他';

export interface TaskItem {
  id: string;
  title: string;
  project: string;
  category: WorkCategory;
  assignee: string;
  dueDate: string;
  priority: '高' | '中' | '低';
  status: TaskStatus;
  estimatedMinutes: number;
}

export interface WorkLog {
  id: string;
  date: string;
  category: WorkCategory;
  project: string;
  assignee: string;
  durationSeconds: number;
  note: string;
}

export type InquiryPriority = '高' | '中' | '低';
export type InquiryStatus = '未対応' | '対応中' | '完了';
export type InquiryCategory =
  | '見積依頼・修正'
  | '導入相談'
  | '操作サポート'
  | '保守・障害'
  | 'セミナー・研修'
  | 'その他';

export interface Inquiry {
  id: string;
  customerName: string;
  contactPerson: string;
  channel: '電話' | 'メール' | 'Webフォーム' | '訪問';
  date: string;
  rawMemo: string;
  summary: string;
  category: InquiryCategory;
  priority: InquiryPriority;
  status: InquiryStatus;
  assignee: string;
  replyDraft?: string;
}

export interface InventoryItem {
  id: string;
  code: string;
  name: string;
  category: '事務用品' | 'IT機器・周辺' | '現場資材' | '衛生・飲食';
  currentStock: number;
  threshold: number;
  unit: string;
  unitCost: number;
  supplier: string;
  location: string;
}

export type OrderStatus = '承認待ち' | '発注済' | '納品済';

export interface PurchaseOrder {
  id: string;
  itemId: string;
  itemName: string;
  quantity: number;
  unit: string;
  estimatedTotal: number;
  requester: string;
  date: string;
  status: OrderStatus;
  note?: string;
}

export interface PortalState {
  expenses: Expense[];
  invoices: Invoice[];
  tasks: TaskItem[];
  workLogs: WorkLog[];
  inquiries: Inquiry[];
  inventory: InventoryItem[];
  orders: PurchaseOrder[];
}
