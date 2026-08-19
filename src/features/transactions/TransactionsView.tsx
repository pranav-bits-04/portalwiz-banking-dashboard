import React, { useState, useEffect, useCallback } from 'react';
import { transactionService } from '../../services/transactionService';
import { accountService } from '../../services/accountService';
import { Transaction, BankAccount, ActiveRoute, PaginationMeta } from '../../types';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../context/ToastContext';
import { TableSkeleton } from '../../components/common/LoadingSkeleton';
import { EmptyState } from '../../components/common/EmptyState';
import { Pagination } from '../../components/common/Pagination';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Search,
  Download,
  PlusCircle,
  IndianRupee,
  AlertCircle,
  Eye,
} from 'lucide-react';

interface Props {
  onNavigate: (route: ActiveRoute, id?: string) => void;
  onOpenTransactionModal: (account?: BankAccount) => void;
}

export const TransactionsView: React.FC<Props> = ({ onNavigate, onOpenTransactionModal }) => {
  const { success, error: toastError } = useToast();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 350);
  const [typeFilter, setTypeFilter] = useState<'All' | 'Deposit' | 'Withdrawal'>('All');
  const [apiError, setApiError] = useState<string | null>(null);

  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 15,
    totalItems: 0,
    totalPages: 1,
  });

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setApiError(null);
    try {
      const [txData, accData] = await Promise.all([
        transactionService.getTransactions({
          type: typeFilter === 'All' ? undefined : typeFilter,
          search: debouncedSearch,
          page: pagination.page,
          limit: pagination.limit,
        }),
        accountService.getAccounts({ limit: 100 }),
      ]);
      setTransactions(txData.data || []);
      if (txData.pagination) {
        setPagination(txData.pagination);
      }
      setAccounts(accData.data || []);
    } catch (err: any) {
      setApiError(err.message || 'Failed to fetch transaction records');
      toastError('API Error', err.message || 'Failed to load transactions');
    } finally {
      setIsLoading(false);
    }
  }, [typeFilter, debouncedSearch, pagination.page, pagination.limit, toastError]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Aggregate stats from current fetched transactions
  const totalDeposits = (Array.isArray(transactions) ? transactions : [])
    .filter((t) => t.type === 'Deposit')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalWithdrawals = (Array.isArray(transactions) ? transactions : [])
    .filter((t) => t.type === 'Withdrawal')
    .reduce((sum, t) => sum + t.amount, 0);

  const handleExportCSV = () => {
    if (!transactions || transactions.length === 0) return;

    const headers = ['Date', 'Transaction ID', 'Reference', 'Account Number', 'Customer Name', 'Type', 'Description', 'Amount', 'Balance After'];
    const rows = transactions.map((t) => [
      new Date(t.date).toISOString(),
      t.id,
      t.referenceNumber,
      t.accountNumber,
      `"${t.customerName}"`,
      t.type,
      `"${t.description.replace(/"/g, '""')}"`,
      t.amount,
      t.balanceAfter,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `bank_transactions_ledger_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    success('CSV Export Generated', 'The complete transaction ledger was downloaded.');
  };

  return (
    <div id="transactions-ledger-view" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Global Transactions Ledger
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Auditable trail of all credits and debits executed across the banking core.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="export-tx-csv-btn"
            onClick={handleExportCSV}
            disabled={!transactions || transactions.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200/80 shadow-xs transition-colors cursor-pointer disabled:opacity-40"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span className="hidden sm:inline">Export Ledger CSV</span>
          </button>

          <button
            id="new-tx-btn"
            onClick={() => onOpenTransactionModal(accounts[0])}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-blue-600/20 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Post Transaction</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Page Inflow (Deposits)</span>
            <h4 className="text-xl sm:text-2xl font-extrabold text-emerald-600 font-mono mt-1">
              ₹{totalDeposits.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </h4>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center">
            <ArrowDownLeft className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Page Outflow (Withdrawals)</span>
            <h4 className="text-xl sm:text-2xl font-extrabold text-rose-600 font-mono mt-1">
              ₹{totalWithdrawals.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </h4>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Records</span>
            <h4 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-mono mt-1">
              {pagination.totalItems} Transactions
            </h4>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center">
            <IndianRupee className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPagination((prev) => ({ ...prev, page: 1 }));
            }}
            placeholder="Search by description, reference #, customer or account..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          {(['All', 'Deposit', 'Withdrawal'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setTypeFilter(tab);
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
              className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                typeFilter === tab
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab === 'All' ? 'All Types' : tab}
            </button>
          ))}
        </div>
      </div>

      {/* Data Table */}
      {apiError ? (
        <EmptyState
          isError
          icon={AlertCircle}
          title="Failed to Load Ledger"
          description={apiError}
          actionText="Retry"
          onAction={fetchData}
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          {isLoading ? (
            <div className="p-4">
              <TableSkeleton rows={6} columns={7} />
            </div>
          ) : !transactions || transactions.length === 0 ? (
            <EmptyState
              title="No Ledger Records"
              description="No transactions match your search query."
              actionText="Reset Filters"
              onAction={() => {
                setSearchTerm('');
                setTypeFilter('All');
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50/80 text-slate-600 uppercase text-[11px] font-bold tracking-wider border-b border-slate-200/80">
                    <tr>
                      <th className="py-3.5 px-6">Timestamp</th>
                      <th className="py-3.5 px-6">Transaction Ref</th>
                      <th className="py-3.5 px-6">Account & Holder</th>
                      <th className="py-3.5 px-6">Type</th>
                      <th className="py-3.5 px-6">Description</th>
                      <th className="py-3.5 px-6 text-right">Amount</th>
                      <th className="py-3.5 px-6 text-right">Balance After</th>
                      <th className="py-3.5 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {transactions.map((tx) => {
                      const isDeposit = tx.type === 'Deposit';
                      return (
                        <tr key={tx.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-3.5 px-6 whitespace-nowrap text-slate-600">
                            <div className="font-semibold text-slate-800">
                              {new Date(tx.date).toLocaleDateString()}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {new Date(tx.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </td>

                          <td className="py-3.5 px-6 whitespace-nowrap font-mono text-xs font-bold text-slate-900">
                            {tx.referenceNumber}
                          </td>

                          <td className="py-3.5 px-6 whitespace-nowrap">
                            <div className="font-bold text-slate-900">{tx.customerName}</div>
                            <div className="text-[11px] font-mono text-slate-400">A/C: {tx.accountNumber}</div>
                          </td>

                          <td className="py-3.5 px-6 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                isDeposit
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}
                            >
                              {isDeposit ? <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600" /> : <ArrowUpRight className="w-3.5 h-3.5 text-rose-600" />}
                              {tx.type}
                            </span>
                          </td>

                          <td className="py-3.5 px-6 max-w-xs truncate text-slate-600">
                            {tx.description}
                          </td>

                          <td
                            className={`py-3.5 px-6 text-right font-bold font-mono whitespace-nowrap ${
                              isDeposit ? 'text-emerald-600' : 'text-rose-600'
                            }`}
                          >
                            {isDeposit ? '+' : '-'} ₹{tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </td>

                          <td className="py-3.5 px-6 text-right font-bold text-slate-900 font-mono whitespace-nowrap">
                            ₹{tx.balanceAfter.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </td>

                          <td className="py-3.5 px-6 text-right whitespace-nowrap">
                            <button
                              onClick={() => onNavigate('accounts/view', tx.accountId)}
                              className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                              title="View Account Profile"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <Pagination
                pagination={pagination}
                onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
                onLimitChange={(limit) => setPagination((prev) => ({ ...prev, limit, page: 1 }))}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
};
