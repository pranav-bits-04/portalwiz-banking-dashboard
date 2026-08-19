import React, { useState, useEffect, useCallback } from 'react';
import { BankAccount, ActiveRoute, PaginationMeta } from '../../types';
import { accountService } from '../../services/accountService';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../context/ToastContext';
import { SearchFilterBar } from '../../components/common/SearchFilterBar';
import { AccountStatusBadge } from '../../components/common/AccountStatusBadge';
import { AccountTypeBadge } from '../../components/common/AccountTypeBadge';
import { TableSkeleton } from '../../components/common/LoadingSkeleton';
import { EmptyState } from '../../components/common/EmptyState';
import { Pagination } from '../../components/common/Pagination';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import {
  Eye,
  Edit2,
  Trash2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  UserPlus,
  ArrowLeftRight,
  Download,
  AlertCircle,
} from 'lucide-react';

interface Props {
  onNavigate: (route: ActiveRoute, id?: string) => void;
  onOpenTransactionModal: (account: BankAccount) => void;
}

export const AccountListView: React.FC<Props> = ({ onNavigate, onOpenTransactionModal }) => {
  const { success, error: toastError } = useToast();

  // Filter & Search states
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 400); // 400ms debounce
  const [selectedType, setSelectedType] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  // Sorting state
  const [sortBy, setSortBy] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Pagination state
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    totalItems: 0,
    totalPages: 1,
  });

  // Data & Loading states
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  // Delete Confirmation state
  const [accountToDelete, setAccountToDelete] = useState<BankAccount | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch accounts from service
  const fetchAccounts = useCallback(async () => {
    setIsLoading(true);
    setApiError(null);

    try {
      const response = await accountService.getAccounts({
        search: debouncedSearch,
        type: selectedType,
        status: selectedStatus,
        sortBy,
        sortOrder,
        page: pagination.page,
        limit: pagination.limit,
      });

      setAccounts(response.data);
      setPagination(response.pagination);
    } catch (err: any) {
      setApiError(err.message || 'Failed to fetch accounts. Please verify server connection.');
      toastError('API Error', err.message || 'Failed to load accounts');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, selectedType, selectedStatus, sortBy, sortOrder, pagination.page, pagination.limit, toastError]);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  // Handle Sort Toggle
  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const getSortIcon = (column: string) => {
    if (sortBy !== column) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500" />;
    }
    return sortOrder === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-blue-600 font-bold" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-blue-600 font-bold" />
    );
  };

  // Handle Reset Filters
  const handleClearFilters = () => {
    setSearchInput('');
    setSelectedType('All');
    setSelectedStatus('All');
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  // Handle Delete Confirmation
  const confirmDeleteAccount = async () => {
    if (!accountToDelete) return;
    setIsDeleting(true);

    try {
      await accountService.deleteAccount(accountToDelete.id);
      success(
        'Account Removed',
        `Account ${accountToDelete.accountNumber} (${accountToDelete.customerName}) was successfully deleted.`
      );
      setAccountToDelete(null);
      fetchAccounts();
    } catch (err: any) {
      toastError('Deletion Failed', err.message || 'Could not delete account');
    } finally {
      setIsDeleting(false);
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    if (accounts.length === 0) return;

    const headers = ['Account Number', 'Customer Name', 'Type', 'Branch', 'IFSC Code', 'Balance', 'Status', 'Email', 'Mobile', 'Created Date'];
    const rows = accounts.map((a) => [
      a.accountNumber,
      `"${a.customerName}"`,
      a.accountType,
      `"${a.branch}"`,
      a.ifscCode,
      a.balance,
      a.status,
      a.email,
      a.mobile,
      new Date(a.createdAt).toISOString(),
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `bank_accounts_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    success('CSV Export Generated', 'The account records were downloaded successfully.');
  };

  return (
    <div id="account-list-view" className="space-y-6">
      {/* Header with Title and Primary Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Account Management Directory
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Search, inspect, update status, and manage financial accounts across all bank branches.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="export-accounts-csv-btn"
            onClick={handleExportCSV}
            disabled={accounts.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200/80 shadow-xs transition-colors cursor-pointer disabled:opacity-40"
            title="Download account table as CSV file"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          <button
            id="add-account-top-btn"
            onClick={() => onNavigate('accounts/add')}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-blue-600/20 transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Account</span>
          </button>
        </div>
      </div>

      {/* Search & Reactive Filter Bar */}
      <SearchFilterBar
        searchTerm={searchInput}
        onSearchChange={(val) => {
          setSearchInput(val);
          setPagination((prev) => ({ ...prev, page: 1 }));
        }}
        selectedType={selectedType}
        onTypeChange={(val) => {
          setSelectedType(val);
          setPagination((prev) => ({ ...prev, page: 1 }));
        }}
        selectedStatus={selectedStatus}
        onStatusChange={(val) => {
          setSelectedStatus(val);
          setPagination((prev) => ({ ...prev, page: 1 }));
        }}
        onClearFilters={handleClearFilters}
        totalResults={pagination.totalItems}
        isLoading={isLoading}
      />

      {/* Main Content Area */}
      {apiError ? (
        <EmptyState
          isError
          icon={AlertCircle}
          title="Unable to Load Accounts"
          description={apiError}
          actionText="Retry API Call"
          onAction={fetchAccounts}
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          {isLoading ? (
            <div className="p-4">
              <TableSkeleton rows={6} columns={8} />
            </div>
          ) : accounts.length === 0 ? (
            <EmptyState
              title="No Accounts Found"
              description={
                searchInput || selectedType !== 'All' || selectedStatus !== 'All'
                  ? 'No bank accounts match your search filters. Try resetting the criteria.'
                  : 'No customer bank accounts are registered in the system yet.'
              }
              actionText={
                searchInput || selectedType !== 'All' || selectedStatus !== 'All'
                  ? 'Clear Filters'
                  : 'Create First Account'
              }
              onAction={
                searchInput || selectedType !== 'All' || selectedStatus !== 'All'
                  ? handleClearFilters
                  : () => onNavigate('accounts/add')
              }
            />
          ) : (
            <>
              {/* Enterprise Data Table */}
              <div className="overflow-x-auto">
                <table id="accounts-enterprise-table" className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50/80 text-slate-600 uppercase text-[11px] font-bold tracking-wider border-b border-slate-200/80 select-none">
                    <tr>
                      {/* Account Number */}
                      <th
                        onClick={() => handleSort('accountNumber')}
                        className="py-3.5 px-5 cursor-pointer hover:bg-slate-100/80 transition-colors group"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>Account Number</span>
                          {getSortIcon('accountNumber')}
                        </div>
                      </th>

                      {/* Customer Name */}
                      <th
                        onClick={() => handleSort('customerName')}
                        className="py-3.5 px-5 cursor-pointer hover:bg-slate-100/80 transition-colors group"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>Customer Name</span>
                          {getSortIcon('customerName')}
                        </div>
                      </th>

                      {/* Account Type */}
                      <th
                        onClick={() => handleSort('accountType')}
                        className="py-3.5 px-5 cursor-pointer hover:bg-slate-100/80 transition-colors group"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>Type</span>
                          {getSortIcon('accountType')}
                        </div>
                      </th>

                      {/* Branch */}
                      <th
                        onClick={() => handleSort('branch')}
                        className="py-3.5 px-5 cursor-pointer hover:bg-slate-100/80 transition-colors group"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>Branch & IFSC</span>
                          {getSortIcon('branch')}
                        </div>
                      </th>

                      {/* Balance */}
                      <th
                        onClick={() => handleSort('balance')}
                        className="py-3.5 px-5 cursor-pointer hover:bg-slate-100/80 transition-colors text-right group"
                      >
                        <div className="flex items-center justify-end gap-1.5">
                          <span>Balance</span>
                          {getSortIcon('balance')}
                        </div>
                      </th>

                      {/* Status */}
                      <th
                        onClick={() => handleSort('status')}
                        className="py-3.5 px-5 cursor-pointer hover:bg-slate-100/80 transition-colors group text-center"
                      >
                        <div className="flex items-center justify-center gap-1.5">
                          <span>Status</span>
                          {getSortIcon('status')}
                        </div>
                      </th>

                      {/* Created Date */}
                      <th
                        onClick={() => handleSort('createdAt')}
                        className="py-3.5 px-5 cursor-pointer hover:bg-slate-100/80 transition-colors group"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>Created Date</span>
                          {getSortIcon('createdAt')}
                        </div>
                      </th>

                      {/* Actions */}
                      <th className="py-3.5 px-5 text-right font-bold">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {accounts.map((account) => (
                      <tr
                        key={account.id}
                        id={`account-row-${account.id}`}
                        className="hover:bg-blue-50/40 transition-colors group"
                      >
                        {/* Account Number */}
                        <td className="py-4 px-5 whitespace-nowrap font-mono font-bold text-slate-900">
                          {account.accountNumber}
                        </td>

                        {/* Customer Name */}
                        <td className="py-4 px-5 whitespace-nowrap">
                          <div className="font-bold text-slate-900">{account.customerName}</div>
                          <div className="text-[11px] text-slate-400">{account.email}</div>
                        </td>

                        {/* Type */}
                        <td className="py-4 px-5 whitespace-nowrap">
                          <AccountTypeBadge type={account.accountType} />
                        </td>

                        {/* Branch & IFSC */}
                        <td className="py-4 px-5 whitespace-nowrap">
                          <div className="font-semibold text-slate-800">{account.branch}</div>
                          <div className="text-[11px] font-mono text-slate-400">{account.ifscCode}</div>
                        </td>

                        {/* Balance */}
                        <td className="py-4 px-5 text-right whitespace-nowrap font-extrabold text-slate-900 font-mono">
                          ₹{account.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>

                        {/* Status */}
                        <td className="py-4 px-5 text-center whitespace-nowrap">
                          <AccountStatusBadge status={account.status} />
                        </td>

                        {/* Created Date */}
                        <td className="py-4 px-5 whitespace-nowrap text-slate-500 text-xs">
                          {new Date(account.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </td>

                        {/* Action Buttons */}
                        <td className="py-4 px-5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Transact Button */}
                            <button
                              id={`row-transact-btn-${account.id}`}
                              onClick={() => onOpenTransactionModal(account)}
                              className="p-1.5 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                              title="Deposit or Withdraw Funds"
                            >
                              <ArrowLeftRight className="w-4 h-4" />
                            </button>

                            {/* View Details */}
                            <button
                              id={`row-view-btn-${account.id}`}
                              onClick={() => onNavigate('accounts/view', account.id)}
                              className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                              title="View Account Details & Ledger"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {/* Edit */}
                            <button
                              id={`row-edit-btn-${account.id}`}
                              onClick={() => onNavigate('accounts/edit', account.id)}
                              className="p-1.5 text-slate-600 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                              title="Edit Account Parameters"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>

                            {/* Delete */}
                            <button
                              id={`row-delete-btn-${account.id}`}
                              onClick={() => setAccountToDelete(account)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              title="Delete Account"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              <Pagination
                pagination={pagination}
                onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
                onLimitChange={(limit) => setPagination((prev) => ({ ...prev, limit, page: 1 }))}
              />
            </>
          )}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(accountToDelete)}
        title="Delete Bank Account?"
        message={`Are you sure you want to permanently remove Account #${accountToDelete?.accountNumber} (${accountToDelete?.customerName})? All associated transaction records will also be erased.`}
        confirmText="Yes, Delete Account"
        cancelText="Cancel"
        isDestructive
        isLoading={isDeleting}
        onConfirm={confirmDeleteAccount}
        onCancel={() => setAccountToDelete(null)}
      />
    </div>
  );
};
