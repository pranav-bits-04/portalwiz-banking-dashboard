import React, { useState, useEffect } from 'react';
import { BankAccount, TransactionType } from '../../types';
import { transactionService } from '../../services/transactionService';
import { useToast } from '../../context/ToastContext';
import { ArrowDownLeft, ArrowUpRight, AlertCircle, X, Check, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';

interface Props {
  isOpen: boolean;
  account: BankAccount | null;
  initialType?: TransactionType;
  onClose: () => void;
  onSuccess: (updatedAccount: BankAccount) => void;
}

export const TransactionModal: React.FC<Props> = ({
  isOpen,
  account,
  initialType = 'Deposit',
  onClose,
  onSuccess,
}) => {
  const { success, error: toastError } = useToast();
  const [type, setType] = useState<TransactionType>(initialType);
  const [amount, setAmount] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setType(initialType);
      setAmount('');
      setDescription('');
      setValidationError(null);
      setIsSubmitting(false);
    }
  }, [isOpen, initialType]);

  if (!isOpen || !account) return null;

  const isInactive = account.status === 'Inactive';
  const numAmount = parseFloat(amount) || 0;
  const isWithdrawal = type === 'Withdrawal';
  const isOverdraft = isWithdrawal && numAmount > account.balance;
  const calculatedNewBalance = isWithdrawal ? account.balance - numAmount : account.balance + numAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    // Business Rule 1: Inactive account cannot transact
    if (isInactive) {
      setValidationError('Account is Inactive. Transactions are locked until the account is reactivated.');
      return;
    }

    // Business Rule 2: Amount must be > 0
    if (isNaN(numAmount) || numAmount <= 0) {
      setValidationError('Please enter an amount strictly greater than 0.');
      return;
    }

    // Business Rule 3: Withdrawal cannot exceed current balance
    if (isWithdrawal && numAmount > account.balance) {
      setValidationError(
        `Withdrawal amount of ₹${numAmount.toLocaleString()} exceeds available account balance (₹${account.balance.toLocaleString()}).`
      );
      return;
    }

    setIsSubmitting(true);

    try {
      let res;
      if (type === 'Deposit') {
        res = await transactionService.deposit({
          accountId: account.id,
          amount: numAmount,
          description: description.trim() || 'Direct Account Deposit',
        });
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.7 },
        });
        success(
          'Deposit Processed Successfully',
          `₹${numAmount.toLocaleString()} credited to ${account.accountNumber}. New balance: ₹${res.updatedAccount.balance.toLocaleString()}`
        );
      } else {
        res = await transactionService.withdraw({
          accountId: account.id,
          amount: numAmount,
          description: description.trim() || 'Electronic Withdrawal / Cash Out',
        });
        success(
          'Withdrawal Processed Successfully',
          `₹${numAmount.toLocaleString()} debited from ${account.accountNumber}. Remaining balance: ₹${res.updatedAccount.balance.toLocaleString()}`
        );
      }

      onSuccess(res.updatedAccount);
      onClose();
    } catch (err: any) {
      const errMsg = err.message || 'Transaction failed. Please try again.';
      setValidationError(errMsg);
      toastError('Transaction Failed', errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div id="transaction-modal-portal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => !isSubmitting && onClose()}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden z-10"
        >
          {/* Header */}
          <div className="bg-slate-900 text-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                  Transaction Gateway
                </span>
                <h3 className="text-xl font-bold text-white mt-1">
                  {type === 'Deposit' ? 'Deposit Funds' : 'Withdraw Funds'}
                </h3>
              </div>
              <button
                onClick={() => !isSubmitting && onClose()}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Account Summary Banner */}
            <div className="mt-4 p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Account Holder</p>
                <p className="text-sm font-semibold text-white">{account.customerName}</p>
                <p className="text-xs font-mono text-slate-400">A/C: {account.accountNumber}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400">Available Balance</p>
                <p className="text-lg font-bold text-emerald-400">
                  ₹{account.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>

          {/* Body Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Inactive Account Alert */}
            {isInactive && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="font-semibold block text-sm">Account Is Inactive</strong>
                  This account is currently marked Inactive. Banking compliance rules strictly prohibit deposits and withdrawals on dormant accounts. Please update status to Active first.
                </div>
              </div>
            )}

            {/* Type Switcher Tabs */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
              <button
                id="tx-type-deposit-tab"
                type="button"
                onClick={() => {
                  setType('Deposit');
                  setValidationError(null);
                }}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  type === 'Deposit'
                    ? 'bg-white text-emerald-700 shadow-xs border border-emerald-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
                Deposit
              </button>

              <button
                id="tx-type-withdraw-tab"
                type="button"
                onClick={() => {
                  setType('Withdrawal');
                  setValidationError(null);
                }}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  type === 'Withdrawal'
                    ? 'bg-white text-rose-700 shadow-xs border border-rose-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowUpRight className="w-4 h-4 text-rose-600" />
                Withdrawal
              </button>
            </div>

            {/* Amount Input */}
            <div>
              <label htmlFor="tx-amount-input" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Amount (₹) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center font-bold text-slate-400">
                  ₹
                </span>
                <input
                  id="tx-amount-input"
                  type="number"
                  step="any"
                  min="1"
                  disabled={isInactive || isSubmitting}
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setValidationError(null);
                  }}
                  placeholder="0.00"
                  className={`w-full pl-9 pr-4 py-3 bg-slate-50 border rounded-xl text-lg font-bold text-slate-900 placeholder:text-slate-300 focus:outline-hidden focus:ring-2 transition-all ${
                    isOverdraft
                      ? 'border-rose-300 focus:ring-rose-500/20 focus:border-rose-500'
                      : 'border-slate-200 focus:ring-blue-600/20 focus:border-blue-600'
                  }`}
                />
              </div>

              {/* Quick Amount Chips */}
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <span className="text-[11px] text-slate-400 mr-1">Quick Add:</span>
                {[1000, 5000, 10000, 25000, 50000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    disabled={isInactive || isSubmitting}
                    onClick={() => {
                      setAmount(preset.toString());
                      setValidationError(null);
                    }}
                    className="px-2 py-1 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors disabled:opacity-40 cursor-pointer"
                  >
                    +₹{preset.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Calculation Preview */}
            {numAmount > 0 && !isInactive && (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Current Balance:</span>
                  <span>₹{account.balance.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>{type === 'Deposit' ? 'Credit Amount (+):' : 'Debit Amount (-):'}</span>
                  <span className={type === 'Deposit' ? 'text-emerald-600 font-semibold' : 'text-rose-600 font-semibold'}>
                    {type === 'Deposit' ? '+' : '-'} ₹{numAmount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-slate-200 text-sm font-bold text-slate-900">
                  <span>Resulting Balance:</span>
                  <span className={isOverdraft ? 'text-rose-600' : 'text-emerald-700'}>
                    ₹{calculatedNewBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            )}

            {/* Description */}
            <div>
              <label htmlFor="tx-description-input" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Description / Memo
              </label>
              <input
                id="tx-description-input"
                type="text"
                disabled={isInactive || isSubmitting}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={type === 'Deposit' ? 'e.g. Client Wire Transfer, Salary, Cash deposit' : 'e.g. Vendor Payment, Bill Settlement, Cash withdrawal'}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
              />
            </div>

            {/* Error Message */}
            {validationError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{validationError}</span>
              </div>
            )}

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                id="tx-modal-cancel-btn"
                type="button"
                disabled={isSubmitting}
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                id="tx-modal-submit-btn"
                type="submit"
                disabled={isInactive || isSubmitting || isOverdraft || numAmount <= 0}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white shadow-md transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  type === 'Deposit'
                    ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                    : 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/20'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing Transaction...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Confirm {type}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
