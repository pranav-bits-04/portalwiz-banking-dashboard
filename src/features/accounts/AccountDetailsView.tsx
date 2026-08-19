import React, { useState, useEffect, useCallback } from 'react';
import { accountService, AccountDetailResponse } from '../../services/accountService';
import { ActiveRoute, BankAccount } from '../../types';
import { AccountStatusBadge } from '../../components/common/AccountStatusBadge';
import { AccountTypeBadge } from '../../components/common/AccountTypeBadge';
import { DetailSkeleton } from '../../components/common/LoadingSkeleton';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../context/ToastContext';
import {
  ArrowLeft,
  Mail,
  Phone,
  Building2,
  Calendar,
  IndianRupee,
  ArrowDownLeft,
  ArrowUpRight,
  Edit2,
  Download,
  AlertCircle,
  FileText,
  CreditCard,
  CheckCircle2,
} from 'lucide-react';

interface Props {
  accountId: string;
  onNavigate: (route: ActiveRoute, id?: string) => void;
  onOpenTransactionModal: (account: BankAccount, type?: 'Deposit' | 'Withdrawal') => void;
}

export const AccountDetailsView: React.FC<Props> = ({
  accountId,
  onNavigate,
  onOpenTransactionModal,
}) => {
  const { success, error: toastError } = useToast();
  const [account, setAccount] = useState<AccountDetailResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAccount = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await accountService.getAccountById(accountId);
      setAccount(data);
    } catch (err: any) {
      setError(err.message || 'Account details could not be retrieved.');
      toastError('Fetch Error', err.message || 'Account not found');
    } finally {
      setIsLoading(false);
    }
  }, [accountId, toastError]);

  useEffect(() => {
    fetchAccount();
  }, [fetchAccount]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => onNavigate('accounts')}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Accounts Directory
        </button>
        <DetailSkeleton />
      </div>
    );
  }

  if (error || !account) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => onNavigate('accounts')}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 mb-4 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Accounts Directory
        </button>
        <EmptyState
          isError
          icon={AlertCircle}
          title="Account Not Found"
          description={error || `No bank account was found matching identifier "${accountId}".`}
          actionText="Retry Loading"
          onAction={fetchAccount}
          secondaryActionText="Return to Directory"
          onSecondaryAction={() => onNavigate('accounts')}
        />
      </div>
    );
  }

  // Calculate transaction stats
  const txList = Array.isArray(account.transactions) ? account.transactions : [];
  const totalDeposits = txList
    .filter((t) => t.type === 'Deposit')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalWithdrawals = txList
    .filter((t) => t.type === 'Withdrawal')
    .reduce((sum, t) => sum + t.amount, 0);

  // Export Statement
  const handleExportStatement = () => {
    if (txList.length === 0) return;

    const headers = ['Date', 'Transaction ID', 'Reference', 'Type', 'Description', 'Amount (INR)', 'Balance After (INR)'];
    const rows = txList.map((t) => [
      new Date(t.date).toISOString(),
      t.id,
      t.referenceNumber,
      t.type,
      `"${t.description.replace(/"/g, '""')}"`,
      t.amount,
      t.balanceAfter,
    ]);

    const csvContent = [
      `"PORTALWIZ BANK ACCOUNT STATEMENT"`,
      `"Account Number: ${account.accountNumber}"`,
      `"Holder: ${account.customerName}"`,
      `"Branch: ${account.branch} | IFSC: ${account.ifscCode}"`,
      `"Generated At: ${new Date().toLocaleString()}"`,
      '',
      headers.join(','),
      ...rows.map((r) => r.join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `statement_${account.accountNumber}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    success('Statement Downloaded', `Statement for A/C ${account.accountNumber} generated.`);
  };

  return (
    <div id="account-details-view" className="space-y-6">
      {/* Top Breadcrumb Back Navigation */}
      <div className="flex items-center justify-between">
        <button
          id="back-to-accounts-btn"
          onClick={() => onNavigate('accounts')}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200 shadow-xs transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Accounts</span>
        </button>

        <div className="flex items-center gap-2.5">
          <button
            id="account-details-edit-btn"
            onClick={() => onNavigate('accounts/edit', account.id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200/80 shadow-xs transition-colors cursor-pointer"
          >
            <Edit2 className="w-4 h-4 text-slate-500" />
            <span>Edit Account</span>
          </button>

          <button
            id="account-details-export-btn"
            onClick={handleExportStatement}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200/80 shadow-xs transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Export Statement</span>
          </button>
        </div>
      </div>

      {/* Account Master Header Card */}
      <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-sm px-2.5 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-slate-300">
                A/C: {account.accountNumber}
              </span>
              <AccountTypeBadge type={account.accountType} />
              <AccountStatusBadge status={account.status} />
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {account.customerName}
            </h2>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-blue-400" />
                {account.branch} ({account.ifscCode})
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-400" />
                Opened: {new Date(account.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Balance & Quick Actions */}
          <div className="w-full lg:w-auto p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex flex-col sm:flex-row items-start sm:items-center gap-6 justify-between">
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Available Balance</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-mono mt-1">
                ₹{account.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                id="details-deposit-btn"
                onClick={() => onOpenTransactionModal(account, 'Deposit')}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <ArrowDownLeft className="w-4 h-4" />
                <span>Deposit</span>
              </button>

              <button
                id="details-withdraw-btn"
                onClick={() => onOpenTransactionModal(account, 'Withdrawal')}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>Withdraw</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2-Column Info Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Customer & Branch Profile */}
        <div className="md:col-span-1 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <CreditCard className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-slate-900 text-sm">Customer & Account Info</h3>
          </div>

          <div className="space-y-3.5 text-xs">
            <div>
              <span className="text-slate-400 block font-medium">Customer Email</span>
              <span className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                {account.email}
              </span>
            </div>

            <div>
              <span className="text-slate-400 block font-medium">Mobile Contact</span>
              <span className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                +91 {account.mobile}
              </span>
            </div>

            <div>
              <span className="text-slate-400 block font-medium">Bank Branch</span>
              <span className="font-semibold text-slate-800 block mt-0.5">{account.branch}</span>
            </div>

            <div>
              <span className="text-slate-400 block font-medium">IFSC Code</span>
              <span className="font-mono font-bold text-slate-900 block mt-0.5 bg-slate-50 px-2 py-1 rounded-md border border-slate-200 inline-block">
                {account.ifscCode}
              </span>
            </div>

            <div>
              <span className="text-slate-400 block font-medium">Initial Opening Balance</span>
              <span className="font-semibold text-slate-800 font-mono block mt-0.5">
                ₹{account.initialBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div>
              <span className="text-slate-400 block font-medium">Account Status</span>
              <div className="mt-1">
                <AccountStatusBadge status={account.status} />
              </div>
            </div>
          </div>
        </div>

        {/* Financial Flow Statistics */}
        <div className="md:col-span-2 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <IndianRupee className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-sm">Account Cash Flow Summary</h3>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                {account.transactions.length} Total Transactions
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100 space-y-1">
                <span className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider block">
                  Total Deposits
                </span>
                <span className="text-xl font-extrabold text-emerald-800 font-mono block">
                  ₹{totalDeposits.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[10px] text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Cumulative Credits
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-100 space-y-1">
                <span className="text-[11px] font-semibold text-rose-700 uppercase tracking-wider block">
                  Total Withdrawals
                </span>
                <span className="text-xl font-extrabold text-rose-800 font-mono block">
                  ₹{totalWithdrawals.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[10px] text-rose-600 flex items-center gap-1">
                  <ArrowUpRight className="w-3 h-3" /> Cumulative Debits
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 space-y-1">
                <span className="text-[11px] font-semibold text-blue-700 uppercase tracking-wider block">
                  Net Balance
                </span>
                <span className="text-xl font-extrabold text-blue-800 font-mono block">
                  ₹{account.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[10px] text-blue-600">Current Ledger Book</span>
              </div>
            </div>
          </div>

          <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span className="flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-blue-600" />
              Compliance Note: Complete transaction records retained for audit trail.
            </span>
            <span className="font-semibold text-slate-800">100% Reconciled</span>
          </div>
        </div>
      </div>

      {/* Transaction History Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Transaction History</h3>
            <p className="text-xs text-slate-500">Chronological ledger of debits, credits, and balance changes</p>
          </div>

          <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg self-start sm:self-auto">
            {txList.length} Records
          </span>
        </div>

        {txList.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs sm:text-sm">
            No transactions recorded yet on this account.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50/80 text-slate-500 uppercase text-[11px] font-bold tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-6">Date</th>
                  <th className="py-3.5 px-6">Transaction ID & Ref</th>
                  <th className="py-3.5 px-6">Type</th>
                  <th className="py-3.5 px-6">Description</th>
                  <th className="py-3.5 px-6 text-right">Amount (₹)</th>
                  <th className="py-3.5 px-6 text-right">Balance After (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {txList.map((tx) => {
                  const isDeposit = tx.type === 'Deposit';
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/60 transition-colors">
                      {/* Date */}
                      <td className="py-3.5 px-6 whitespace-nowrap text-slate-600 font-medium">
                        {new Date(tx.date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>

                      {/* Transaction ID & Ref */}
                      <td className="py-3.5 px-6 whitespace-nowrap">
                        <div className="font-mono text-xs font-bold text-slate-900">{tx.id}</div>
                        <div className="font-mono text-[11px] text-slate-400">{tx.referenceNumber}</div>
                      </td>

                      {/* Type */}
                      <td className="py-3.5 px-6 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                            isDeposit
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {isDeposit ? <ArrowDownLeft className="w-3 h-3 text-emerald-600" /> : <ArrowUpRight className="w-3 h-3 text-rose-600" />}
                          {tx.type}
                        </span>
                      </td>

                      {/* Description */}
                      <td className="py-3.5 px-6 max-w-sm truncate text-slate-600">
                        {tx.description}
                      </td>

                      {/* Amount */}
                      <td
                        className={`py-3.5 px-6 text-right font-bold whitespace-nowrap ${
                          isDeposit ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {isDeposit ? '+' : '-'} ₹{tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>

                      {/* Balance After */}
                      <td className="py-3.5 px-6 text-right font-bold text-slate-900 font-mono whitespace-nowrap">
                        ₹{tx.balanceAfter.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
