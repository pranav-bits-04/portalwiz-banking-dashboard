/**
 * Account Domain Models & DTOs
 */

export type AccountType = 'Savings' | 'Current' | 'Salary';
export type AccountStatus = 'Active' | 'Inactive';

export interface BankAccount {
  id: string;
  customerName: string;
  accountNumber: string;
  accountType: AccountType;
  branch: string;
  ifscCode: string;
  balance: number;
  initialBalance: number;
  email: string;
  mobile: string;
  status: AccountStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAccountDTO {
  customerName: string;
  accountNumber: string;
  accountType: AccountType;
  branch: string;
  ifscCode: string;
  initialBalance: number;
  email: string;
  mobile: string;
  status?: AccountStatus;
}

export interface UpdateAccountDTO {
  customerName?: string;
  accountNumber?: string;
  accountType?: AccountType;
  branch?: string;
  ifscCode?: string;
  email?: string;
  mobile?: string;
  status?: AccountStatus;
}

export interface AccountFilterParams {
  search?: string;
  accountType?: AccountType | 'All';
  type?: AccountType | 'All';
  status?: AccountStatus | 'All';
  sortBy?: 'customerName' | 'balance' | 'createdAt' | 'accountNumber';
  sortDirection?: 'asc' | 'desc';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}
