import { apiClient } from './apiClient';
import {
  Transaction,
  PaginatedResponse,
  TransactionFilterParams,
  TransactionDTO,
  BankAccount,
} from '../types';

export interface TransactionResponse {
  success: boolean;
  transaction: Transaction;
  updatedAccount: BankAccount;
}

export const transactionService = {
  /**
   * Fetches transactions with optional accountId, type filter, search, and pagination
   */
  getTransactions: async (params: TransactionFilterParams = {}): Promise<PaginatedResponse<Transaction>> => {
    return apiClient.get<PaginatedResponse<Transaction>>('/api/transactions', params);
  },

  /**
   * Performs a deposit on an active bank account
   */
  deposit: async (dto: TransactionDTO): Promise<TransactionResponse> => {
    return apiClient.post<TransactionResponse>('/api/transactions/deposit', dto);
  },

  /**
   * Performs a withdrawal on an active bank account with balance check
   */
  withdraw: async (dto: TransactionDTO): Promise<TransactionResponse> => {
    return apiClient.post<TransactionResponse>('/api/transactions/withdraw', dto);
  },
};
