export * from './account.model';
export * from './transaction.model';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  message: string;
  duration?: number;
}

export interface ChatMessage {
  id: string;
  role?: 'user' | 'model' | 'assistant';
  sender?: 'user' | 'model' | 'assistant';
  content?: string;
  text?: string;
  timestamp: string;
  modelUsed?: string;
  thought?: string;
  isThinking?: boolean;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

export interface DashboardStats {
  totalAccounts: number;
  activeAccounts: number;
  inactiveAccounts: number;
  totalBalance: number;
  accountTypeBreakdown: {
    savings: number;
    current: number;
    salary: number;
  };
  monthlyCashflow: {
    month: string;
    deposits: number;
    withdrawals: number;
  }[];
  recentTransactions: import('./transaction.model').Transaction[];
}

export type ActiveRoute =
  | 'dashboard'
  | 'accounts'
  | 'accounts/add'
  | 'accounts/view'
  | 'accounts/edit'
  | 'transactions'
  | 'architecture'
  | 'login';
