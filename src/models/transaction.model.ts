/**
 * Transaction Domain Models & DTOs
 */

export type TransactionType = 'Deposit' | 'Withdrawal';

export interface Transaction {
  id: string;
  accountId: string;
  accountNumber: string;
  customerName: string;
  type: TransactionType;
  amount: number;
  balanceAfter: number;
  description: string;
  date: string;
  referenceNumber: string;
}

export interface TransactionDTO {
  accountId: string;
  amount: number;
  description: string;
}

export interface TransactionFilterParams {
  accountId?: string;
  type?: TransactionType | 'All';
  search?: string;
  page?: number;
  limit?: number;
}
