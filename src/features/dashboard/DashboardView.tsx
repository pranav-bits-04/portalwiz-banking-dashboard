import React, { useState, useEffect } from 'react';
import { dashboardService } from '../../services/dashboardService';
import { DashboardStats, BankAccount, ActiveRoute } from '../../types';
import { StatCard } from '../../components/common/StatCard';
import { AccountStatusBadge } from '../../components/common/AccountStatusBadge';
import { AccountTypeBadge } from '../../components/common/AccountTypeBadge';
import { CardSkeleton, TableSkeleton } from '../../components/common/LoadingSkeleton';
import { EmptyState } from '../../components/common/EmptyState';
import {
  Users,
  CheckCircle,
  AlertCircle,
  IndianRupee,
  PlusCircle,
  ArrowDownLeft,
  ArrowUpRight,
  TrendingUp,
  ArrowRight,
  Bot,
  Activity,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  AreaChart,
  Area,
} from 'recharts';

interface Props {
  onNavigate: (route: ActiveRoute, id?: string) => void;
  onOpenTransactionModal: (account?: BankAccount, type?: 'Deposit' | 'Withdrawal') => void;
  onOpenAiAdvisor: () => void;
}

const COLORS = ['#0284c7', '#6366f1', '#10b981'];

export const DashboardView: React.FC<Props> = ({
  onNavigate,
  onOpenTransactionModal,
  onOpenAiAdvisor,
}) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardStats = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await dashboardService.getStats();
      setStats(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard metrics');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200">
          <TableSkeleton rows={4} columns={5} />
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <EmptyState
        isError
        title="Failed to Load Dashboard"
        description={error || 'Unable to retrieve real-time banking analytics from the server.'}
        actionText="Retry Connection"
        onAction={fetchDashboardStats}
      />
    );
  }

  // Format currency helpers
  const formatINR = (val: number) => `₹${val.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

  return (
    <div id="dashboard-view" className="space-y-6">
      {/* Top Banner Action Strip */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="space-y-2 relative z-10 max-w-xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold border border-blue-400/30">
            <Activity className="w-3.5 h-3.5" /> PortalWiz Enterprise Core v2.4
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Account Management & Vault Overview
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Real-time ledger monitoring, balance distributions, and intelligent banking operations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 relative z-10 w-full sm:w-auto">
          <button
            id="dash-add-account-btn"
            onClick={() => onNavigate('accounts/add')}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-blue-600/30 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Account</span>
          </button>

          <button
            id="dash-ai-advisor-btn"
            onClick={onOpenAiAdvisor}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-bold rounded-xl border border-slate-700 transition-colors cursor-pointer"
          >
            <Bot className="w-4 h-4 text-blue-400" />
            <span>Ask AI Copilot</span>
          </button>
        </div>
      </div>

      {/* 4 Core Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Accounts"
          value={stats.totalAccounts}
          subtitle="Registered accounts"
          icon={Users}
          colorTheme="blue"
          trend={{ value: "+8.2% this month", isPositive: true }}
        />

        <StatCard
          title="Active Accounts"
          value={stats.activeAccounts}
          subtitle={`${Math.round((stats.activeAccounts / (stats.totalAccounts || 1)) * 100)}% of total portfolio`}
          icon={CheckCircle}
          colorTheme="emerald"
          trend={{ value: "Operational", isPositive: true }}
        />

        <StatCard
          title="Inactive Accounts"
          value={stats.inactiveAccounts}
          subtitle="Locked / Dormant accounts"
          icon={AlertCircle}
          colorTheme="amber"
        />

        <StatCard
          title="Total Account Balance"
          value={formatINR(stats.totalBalance)}
          subtitle={`Avg: ${formatINR(stats.averageBalance)}`}
          icon={IndianRupee}
          colorTheme="purple"
          trend={{ value: "+14.6% vs Q4", isPositive: true }}
        />
      </div>

      {/* Charts Section: Distribution & Volume Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Account Types Breakdown (Pie & Bars) - 5 cols */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Account Type Distribution</h3>
                <p className="text-xs text-slate-500">Savings vs Current vs Salary</p>
              </div>
              <span className="px-2.5 py-1 text-xs font-semibold bg-slate-100 text-slate-700 rounded-lg">
                {stats.totalAccounts} Total
              </span>
            </div>

            {/* Donut Chart */}
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.accountTypeBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="count"
                    nameKey="type"
                  >
                    {stats.accountTypeBreakdown.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: any, name: any, item: any) => [
                      `${value} accounts (${item.payload.percentage}%)`,
                      name,
                    ]}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Breakdown summary pills */}
          <div className="mt-4 pt-4 border-t border-slate-100 space-y-2.5">
            {stats.accountTypeBreakdown.map((item, idx) => (
              <div key={item.type} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  />
                  <span className="font-semibold text-slate-700">{item.type}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-slate-500 font-mono">{formatINR(item.totalBalance)}</span>
                  <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md">
                    {item.count} ({item.percentage}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cashflow & Transaction Volume Trend - 7 cols */}
        <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Capital Flow & Activity Trend</h3>
                <p className="text-xs text-slate-500">Monthly deposit vs withdrawal volumes (in ₹)</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
                  <TrendingUp className="w-3.5 h-3.5" /> Healthy Inflow
                </span>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.monthlyVolume}>
                  <defs>
                    <linearGradient id="colorDeposits" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="colorWithdrawals" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tickFormatter={(val) => `₹${val / 1000}k`}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip formatter={(value: any) => [`₹${Number(value).toLocaleString()}`, '']} />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="deposits"
                    name="Deposits"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorDeposits)"
                  />
                  <Area
                    type="monotone"
                    dataKey="withdrawals"
                    name="Withdrawals"
                    stroke="#f43f5e"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorWithdrawals)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-3 gap-3 text-center">
            <div className="p-2 bg-slate-50 rounded-xl">
              <span className="text-[11px] text-slate-500 block">Total Inflow</span>
              <span className="text-xs sm:text-sm font-bold text-emerald-600">₹17,25,000</span>
            </div>
            <div className="p-2 bg-slate-50 rounded-xl">
              <span className="text-[11px] text-slate-500 block">Total Outflow</span>
              <span className="text-xs sm:text-sm font-bold text-rose-600">₹3,70,649</span>
            </div>
            <div className="p-2 bg-slate-50 rounded-xl">
              <span className="text-[11px] text-slate-500 block">Net Liquidity</span>
              <span className="text-xs sm:text-sm font-bold text-blue-600">+₹13,54,351</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Ledger Activity Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Recent Ledger Transactions</h3>
            <p className="text-xs text-slate-500">Live feed of deposits and withdrawals across all accounts</p>
          </div>
          <button
            onClick={() => onNavigate('transactions')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors cursor-pointer"
          >
            <span>View Full Ledger</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50/80 text-slate-500 uppercase text-[11px] font-bold tracking-wider border-b border-slate-100">
              <tr>
                <th className="py-3.5 px-6">Date & Ref</th>
                <th className="py-3.5 px-6">Account & Holder</th>
                <th className="py-3.5 px-6">Type</th>
                <th className="py-3.5 px-6">Description</th>
                <th className="py-3.5 px-6 text-right">Amount</th>
                <th className="py-3.5 px-6 text-right">Balance After</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {stats.recentTransactions.map((tx) => {
                const isDeposit = tx.type === 'Deposit';
                return (
                  <tr key={tx.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-6 whitespace-nowrap">
                      <div className="font-semibold text-slate-900">
                        {new Date(tx.date).toLocaleDateString()}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400">{tx.referenceNumber}</div>
                    </td>
                    <td className="py-3.5 px-6 whitespace-nowrap">
                      <div className="font-semibold text-slate-900">{tx.customerName}</div>
                      <div className="text-[11px] font-mono text-slate-400">A/C: {tx.accountNumber}</div>
                    </td>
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
                    <td className="py-3.5 px-6 max-w-xs truncate text-slate-600">
                      {tx.description}
                    </td>
                    <td className={`py-3.5 px-6 text-right font-bold whitespace-nowrap ${
                      isDeposit ? 'text-emerald-600' : 'text-rose-600'
                    }`}>
                      {isDeposit ? '+' : '-'} ₹{tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-6 text-right font-bold text-slate-900 font-mono whitespace-nowrap">
                      ₹{tx.balanceAfter.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
