import React, { useState, useEffect } from 'react';
import { AccountType, AccountStatus, ActiveRoute, BankAccount, CreateAccountDTO, UpdateAccountDTO } from '../../types';
import { accountService } from '../../services/accountService';
import { useToast } from '../../context/ToastContext';
import {
  ArrowLeft,
  User,
  CreditCard,
  Building2,
  Mail,
  Phone,
  IndianRupee,
  Check,
  Loader2,
  Sparkles,
  AlertCircle,
  ShieldAlert,
} from 'lucide-react';

interface Props {
  editAccountId?: string;
  onNavigate: (route: ActiveRoute, id?: string) => void;
  onSuccess: (account: BankAccount) => void;
}

interface FormState {
  customerName: string;
  accountNumber: string;
  accountType: AccountType;
  branch: string;
  ifscCode: string;
  initialBalance: string;
  email: string;
  mobile: string;
  status: AccountStatus;
}

interface FormErrors {
  customerName?: string;
  accountNumber?: string;
  accountType?: string;
  branch?: string;
  ifscCode?: string;
  initialBalance?: string;
  email?: string;
  mobile?: string;
  status?: string;
}

const BRANCH_IFSC_MAP: Record<string, string> = {
  'Mumbai Corporate': 'PWIZ0001001',
  'Bangalore Tech Hub': 'PWIZ0002002',
  'Delhi Financial Dist': 'PWIZ0003003',
  'Pune City Center': 'PWIZ0004004',
  'Hyderabad Cyberabad': 'PWIZ0005005',
};

const INITIAL_FORM: FormState = {
  customerName: '',
  accountNumber: '',
  accountType: 'Savings',
  branch: 'Mumbai Corporate',
  ifscCode: 'PWIZ0001001',
  initialBalance: '10000',
  email: '',
  mobile: '',
  status: 'Active',
};

export const AccountFormView: React.FC<Props> = ({ editAccountId, onNavigate, onSuccess }) => {
  const isEditMode = Boolean(editAccountId);
  const { success, error: toastError } = useToast();

  const [formData, setFormData] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isLoadingAccount, setIsLoadingAccount] = useState(isEditMode);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  // Load existing account if in edit mode
  useEffect(() => {
    if (isEditMode && editAccountId) {
      const loadAccount = async () => {
        setIsLoadingAccount(true);
        try {
          const acc = await accountService.getAccountById(editAccountId);
          setFormData({
            customerName: acc.customerName,
            accountNumber: acc.accountNumber,
            accountType: acc.accountType,
            branch: acc.branch,
            ifscCode: acc.ifscCode,
            initialBalance: acc.initialBalance.toString(),
            email: acc.email,
            mobile: acc.mobile,
            status: acc.status,
          });
        } catch (err: any) {
          toastError('Load Failed', err.message || 'Could not load account details');
          onNavigate('accounts');
        } finally {
          setIsLoadingAccount(false);
        }
      };
      loadAccount();
    }
  }, [isEditMode, editAccountId, onNavigate, toastError]);

  // Handle Branch change to auto-fill IFSC
  const handleBranchChange = (branchName: string) => {
    const autoIfsc = BRANCH_IFSC_MAP[branchName] || formData.ifscCode;
    setFormData((prev) => ({
      ...prev,
      branch: branchName,
      ifscCode: autoIfsc,
    }));
    validateField('branch', branchName);
    validateField('ifscCode', autoIfsc);
  };

  // Field Level Validation
  const validateField = (field: keyof FormState, value: any): string | undefined => {
    let error: string | undefined;

    switch (field) {
      case 'customerName':
        if (!value || value.trim() === '') {
          error = 'Customer Name is required';
        } else if (value.trim().length < 3) {
          error = 'Customer Name must be at least 3 characters long';
        }
        break;

      case 'accountNumber':
        if (!value || value.trim() === '') {
          error = 'Account Number is required';
        } else if (!/^[0-9]{6,16}$/.test(value.trim())) {
          error = 'Account Number must be between 6 and 16 numeric digits';
        }
        break;

      case 'accountType':
        if (!['Savings', 'Current', 'Salary'].includes(value)) {
          error = 'Please select a valid Account Type';
        }
        break;

      case 'branch':
        if (!value || value.trim() === '') {
          error = 'Branch Name is required';
        }
        break;

      case 'ifscCode':
        if (!value || value.trim() === '') {
          error = 'IFSC Code is required';
        } else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(value.trim().toUpperCase())) {
          error = 'IFSC Code must follow standard format (e.g. PWIZ0001001)';
        }
        break;

      case 'initialBalance':
        if (!isEditMode) {
          const num = Number(value);
          if (value === '' || isNaN(num)) {
            error = 'Initial balance must be a valid number';
          } else if (num < 0) {
            error = 'Initial balance must be 0 or greater';
          }
        }
        break;

      case 'email':
        if (!value || value.trim() === '') {
          error = 'Email Address is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
          error = 'Please enter a valid email address format';
        }
        break;

      case 'mobile':
        const cleanDigits = String(value || '').replace(/\D/g, '');
        if (!value || cleanDigits.length === 0) {
          error = 'Mobile Number is required';
        } else if (cleanDigits.length !== 10) {
          error = 'Mobile Number must be exactly 10 digits';
        }
        break;

      default:
        break;
    }

    setErrors((prev) => ({ ...prev, [field]: error }));
    return error;
  };

  // Validate entire form before submit
  const validateAll = (): boolean => {
    const newErrors: FormErrors = {};
    let isValid = true;

    (Object.keys(formData) as (keyof FormState)[]).forEach((key) => {
      const err = validateField(key, formData[key]);
      if (err) {
        newErrors[key] = err;
        isValid = false;
      }
    });

    setErrors(newErrors);
    setTouched({
      customerName: true,
      accountNumber: true,
      accountType: true,
      branch: true,
      ifscCode: true,
      initialBalance: true,
      email: true,
      mobile: true,
      status: true,
    });

    return isValid;
  };

  const handleBlur = (field: keyof FormState) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field, formData[field]);
  };

  const handleChange = (field: keyof FormState, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (touched[field]) {
      validateField(field, value);
    }
  };

  // Autofill sample data for evaluator convenience
  const handleAutofillDemo = () => {
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const demoAccNum = `1009845${randomSuffix}`;
    setFormData({
      customerName: `Kavita Nair ${randomSuffix}`,
      accountNumber: demoAccNum,
      accountType: 'Savings',
      branch: 'Bangalore Tech Hub',
      ifscCode: 'PWIZ0002002',
      initialBalance: '50000',
      email: `kavita.nair${randomSuffix}@example.com`,
      mobile: `98451${randomSuffix}2`,
      status: 'Active',
    });
    setErrors({});
    setTouched({});
    setServerError(null);
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!validateAll()) {
      toastError('Validation Failed', 'Please correct the highlighted form errors before submitting.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Check account number uniqueness
      const isUnique = await accountService.checkAccountNumberUnique(
        formData.accountNumber,
        isEditMode ? editAccountId : undefined
      );

      if (!isUnique) {
        setErrors((prev) => ({
          ...prev,
          accountNumber: `Account number '${formData.accountNumber}' already exists. Must be unique.`,
        }));
        setServerError(`Account Number '${formData.accountNumber}' is already registered in PortalWiz Core.`);
        setIsSubmitting(false);
        return;
      }

      if (isEditMode && editAccountId) {
        const updatePayload: UpdateAccountDTO = {
          customerName: formData.customerName,
          accountNumber: formData.accountNumber,
          accountType: formData.accountType,
          branch: formData.branch,
          ifscCode: formData.ifscCode,
          email: formData.email,
          mobile: formData.mobile,
          status: formData.status,
        };

        const updated = await accountService.updateAccount(editAccountId, updatePayload);
        success('Account Updated', `Account ${updated.accountNumber} was successfully updated.`);
        onSuccess(updated);
        onNavigate('accounts');
      } else {
        const createPayload: CreateAccountDTO = {
          customerName: formData.customerName,
          accountNumber: formData.accountNumber,
          accountType: formData.accountType,
          branch: formData.branch,
          ifscCode: formData.ifscCode,
          initialBalance: Number(formData.initialBalance),
          email: formData.email,
          mobile: formData.mobile,
          status: formData.status,
        };

        const created = await accountService.createAccount(createPayload);
        success('Account Registered', `Account #${created.accountNumber} opened for ${created.customerName}.`);
        onSuccess(created);
        onNavigate('accounts');
      }
    } catch (err: any) {
      setServerError(err.message || 'Operation failed on server.');
      toastError('Submission Error', err.message || 'Failed to save account');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingAccount) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
          <p className="text-sm font-semibold text-slate-600">Loading Account Details for Editing...</p>
        </div>
      </div>
    );
  }

  return (
    <div id="account-form-view" className="max-w-4xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => onNavigate('accounts')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 mb-2 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Account Directory
          </button>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {isEditMode ? 'Edit Bank Account Parameters' : 'Register New Bank Account'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {isEditMode
              ? 'Modify customer profile, branch assignment, or active status.'
              : 'Open a new corporate or individual bank account with verified KYC attributes.'}
          </p>
        </div>

        {!isEditMode && (
          <button
            type="button"
            onClick={handleAutofillDemo}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold border border-blue-200 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>Autofill Sample Data</span>
          </button>
        )}
      </div>

      {/* Main Reactive Form Card */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Banner Alert if Server Error */}
        {serverError && (
          <div className="p-4 bg-rose-50 border-b border-rose-200 text-rose-800 text-xs sm:text-sm flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold block">Submission Error</strong>
              <span>{serverError}</span>
            </div>
          </div>
        )}

        <div className="p-6 sm:p-8 space-y-8">
          {/* Section 1: Customer & Account Basics */}
          <div>
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100 mb-5">
              <User className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Primary Account Information
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Customer Name */}
              <div>
                <label htmlFor="form-customer-name" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Customer Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="form-customer-name"
                  type="text"
                  value={formData.customerName}
                  onChange={(e) => handleChange('customerName', e.target.value)}
                  onBlur={() => handleBlur('customerName')}
                  placeholder="e.g. Aarav Sharma / Acme Corp"
                  className={`w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 transition-all ${
                    touched.customerName && errors.customerName
                      ? 'border-rose-300 focus:ring-rose-500/20 focus:border-rose-500 bg-rose-50/20'
                      : 'border-slate-200 focus:ring-blue-600/20 focus:border-blue-600'
                  }`}
                />
                {touched.customerName && errors.customerName && (
                  <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {errors.customerName}
                  </p>
                )}
              </div>

              {/* Account Number */}
              <div>
                <label htmlFor="form-account-number" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Account Number <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    id="form-account-number"
                    type="text"
                    value={formData.accountNumber}
                    onChange={(e) => handleChange('accountNumber', e.target.value.replace(/\D/g, ''))}
                    onBlur={() => handleBlur('accountNumber')}
                    placeholder="e.g. 10098452109"
                    className={`w-full font-mono px-3.5 py-2.5 bg-slate-50 border rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 transition-all ${
                      touched.accountNumber && errors.accountNumber
                        ? 'border-rose-300 focus:ring-rose-500/20 focus:border-rose-500 bg-rose-50/20'
                        : 'border-slate-200 focus:ring-blue-600/20 focus:border-blue-600'
                    }`}
                  />
                </div>
                {touched.accountNumber && errors.accountNumber && (
                  <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {errors.accountNumber}
                  </p>
                )}
              </div>

              {/* Account Type */}
              <div>
                <label htmlFor="form-account-type" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Account Type <span className="text-rose-500">*</span>
                </label>
                <select
                  id="form-account-type"
                  value={formData.accountType}
                  onChange={(e) => handleChange('accountType', e.target.value as AccountType)}
                  onBlur={() => handleBlur('accountType')}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 cursor-pointer"
                >
                  <option value="Savings">Savings Account</option>
                  <option value="Current">Current / Business Account</option>
                  <option value="Salary">Corporate Salary Account</option>
                </select>
                {touched.accountType && errors.accountType && (
                  <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {errors.accountType}
                  </p>
                )}
              </div>

              {/* Initial Balance (Add mode only) */}
              {!isEditMode && (
                <div>
                  <label htmlFor="form-initial-balance" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                    Initial Opening Balance (₹) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center font-bold text-slate-400">
                      ₹
                    </span>
                    <input
                      id="form-initial-balance"
                      type="number"
                      min="0"
                      step="any"
                      value={formData.initialBalance}
                      onChange={(e) => handleChange('initialBalance', e.target.value)}
                      onBlur={() => handleBlur('initialBalance')}
                      placeholder="0.00"
                      className={`w-full pl-8 pr-3.5 py-2.5 font-mono bg-slate-50 border rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 transition-all ${
                        touched.initialBalance && errors.initialBalance
                          ? 'border-rose-300 focus:ring-rose-500/20 focus:border-rose-500 bg-rose-50/20'
                          : 'border-slate-200 focus:ring-blue-600/20 focus:border-blue-600'
                      }`}
                    />
                  </div>
                  {touched.initialBalance && errors.initialBalance && (
                    <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> {errors.initialBalance}
                    </p>
                  )}
                </div>
              )}

              {/* Status */}
              <div>
                <label htmlFor="form-status" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Account Status <span className="text-rose-500">*</span>
                </label>
                <select
                  id="form-status"
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value as AccountStatus)}
                  onBlur={() => handleBlur('status')}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 cursor-pointer"
                >
                  <option value="Active">Active (Operations Enabled)</option>
                  <option value="Inactive">Inactive (Locked / Frozen)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Branch & Compliance */}
          <div>
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100 mb-5">
              <Building2 className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Branch & Routing Information
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Branch */}
              <div>
                <label htmlFor="form-branch" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Branch Location <span className="text-rose-500">*</span>
                </label>
                <select
                  id="form-branch"
                  value={formData.branch}
                  onChange={(e) => handleBranchChange(e.target.value)}
                  onBlur={() => handleBlur('branch')}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 cursor-pointer"
                >
                  {Object.keys(BRANCH_IFSC_MAP).map((branch) => (
                    <option key={branch} value={branch}>
                      {branch}
                    </option>
                  ))}
                </select>
                {touched.branch && errors.branch && (
                  <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {errors.branch}
                  </p>
                )}
              </div>

              {/* IFSC Code */}
              <div>
                <label htmlFor="form-ifsc" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  IFSC Routing Code <span className="text-rose-500">*</span>
                </label>
                <input
                  id="form-ifsc"
                  type="text"
                  value={formData.ifscCode}
                  onChange={(e) => handleChange('ifscCode', e.target.value.toUpperCase())}
                  onBlur={() => handleBlur('ifscCode')}
                  placeholder="e.g. PWIZ0001001"
                  className={`w-full font-mono uppercase px-3.5 py-2.5 bg-slate-50 border rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 transition-all ${
                    touched.ifscCode && errors.ifscCode
                      ? 'border-rose-300 focus:ring-rose-500/20 focus:border-rose-500 bg-rose-50/20'
                      : 'border-slate-200 focus:ring-blue-600/20 focus:border-blue-600'
                  }`}
                />
                {touched.ifscCode && errors.ifscCode && (
                  <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {errors.ifscCode}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Section 3: Contact Details */}
          <div>
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100 mb-5">
              <Mail className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Customer Contact Channels
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Email */}
              <div>
                <label htmlFor="form-email" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  id="form-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  onBlur={() => handleBlur('email')}
                  placeholder="customer@domain.com"
                  className={`w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 transition-all ${
                    touched.email && errors.email
                      ? 'border-rose-300 focus:ring-rose-500/20 focus:border-rose-500 bg-rose-50/20'
                      : 'border-slate-200 focus:ring-blue-600/20 focus:border-blue-600'
                  }`}
                />
                {touched.email && errors.email && (
                  <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {errors.email}
                  </p>
                )}
              </div>

              {/* Mobile Number */}
              <div>
                <label htmlFor="form-mobile" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Mobile Number (10 Digits) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center font-bold text-xs text-slate-400">
                    +91
                  </span>
                  <input
                    id="form-mobile"
                    type="tel"
                    maxLength={10}
                    value={formData.mobile}
                    onChange={(e) => handleChange('mobile', e.target.value.replace(/\D/g, ''))}
                    onBlur={() => handleBlur('mobile')}
                    placeholder="9876543210"
                    className={`w-full pl-12 pr-3.5 py-2.5 font-mono bg-slate-50 border rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 transition-all ${
                      touched.mobile && errors.mobile
                        ? 'border-rose-300 focus:ring-rose-500/20 focus:border-rose-500 bg-rose-50/20'
                        : 'border-slate-200 focus:ring-blue-600/20 focus:border-blue-600'
                    }`}
                  />
                </div>
                {touched.mobile && errors.mobile && (
                  <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {errors.mobile}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Submit Buttons */}
        <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            id="form-cancel-btn"
            type="button"
            disabled={isSubmitting}
            onClick={() => onNavigate('accounts')}
            className="px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200/80 bg-slate-100 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            id="form-submit-btn"
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-md shadow-blue-600/20 transition-all cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving to Ledger...</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>{isEditMode ? 'Update Account Parameters' : 'Create Bank Account'}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
