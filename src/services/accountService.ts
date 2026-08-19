import { apiClient } from './apiClient';
import {
  BankAccount,
  PaginatedResponse,
  AccountFilterParams,
  CreateAccountDTO,
  UpdateAccountDTO,
} from '../types';

export interface AccountDetailResponse extends BankAccount {
  transactions: import('../types').Transaction[];
}

export const accountService = {
  /**
   * Fetches paginated list of accounts with optional search, filter, and sort
   */
  getAccounts: async (params: AccountFilterParams = {}): Promise<PaginatedResponse<BankAccount>> => {
    return apiClient.get<PaginatedResponse<BankAccount>>('/api/accounts', params);
  },

  /**
   * Fetches a single bank account by ID along with its transaction history
   */
  getAccountById: async (id: string): Promise<AccountDetailResponse> => {
    return apiClient.get<AccountDetailResponse>(`/api/accounts/${id}`);
  },

  /**
   * Creates a new bank account
   */
  createAccount: async (payload: CreateAccountDTO): Promise<BankAccount> => {
    return apiClient.post<BankAccount>('/api/accounts', payload);
  },

  /**
   * Updates an existing bank account
   */
  updateAccount: async (id: string, payload: UpdateAccountDTO): Promise<BankAccount> => {
    return apiClient.put<BankAccount>(`/api/accounts/${id}`, payload);
  },

  /**
   * Deletes an account
   */
  deleteAccount: async (id: string): Promise<{ message: string; deletedId: string }> => {
    return apiClient.delete<{ message: string; deletedId: string }>(`/api/accounts/${id}`);
  },

  /**
   * Validates whether an account number is globally unique
   */
  checkAccountNumberUnique: async (accountNumber: string, excludeId?: string): Promise<boolean> => {
    const res = await apiClient.get<{ isUnique: boolean }>('/api/accounts/check-unique', {
      accountNumber,
      excludeId,
    });
    return res.isUnique;
  },

  /**
   * Resets database back to default seed data
   */
  resetFactoryData: async (): Promise<{ message: string }> => {
    return apiClient.post<{ message: string }>('/api/reset-data');
  },
};
