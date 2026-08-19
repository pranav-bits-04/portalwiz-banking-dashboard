import React, { useState, useEffect } from 'react';
import { ActiveRoute, BankAccount } from './types';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';
import { TransactionModal } from './components/common/TransactionModal';
import { AiAdvisorDrawer } from './components/common/AiAdvisorDrawer';
import { DashboardView } from './features/dashboard/DashboardView';
import { AccountListView } from './features/accounts/AccountListView';
import { AccountDetailsView } from './features/accounts/AccountDetailsView';
import { AccountFormView } from './features/accounts/AccountFormView';
import { TransactionsView } from './features/transactions/TransactionsView';
import { ArchitectureView } from './features/architecture/ArchitectureView';
import {
  Menu,
  X,
  LayoutDashboard,
  Users,
  UserPlus,
  ArrowLeftRight,
  Code2,
} from 'lucide-react';

function AppContent() {
  const [activeRoute, setActiveRoute] = useState<ActiveRoute>('dashboard');
  const [selectedAccountId, setSelectedAccountId] = useState<string | undefined>();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false);

  // Transaction Modal State
  const [txModalState, setTxModalState] = useState<{
    isOpen: boolean;
    account: BankAccount | null;
    initialType?: 'Deposit' | 'Withdrawal';
  }>({
    isOpen: false,
    account: null,
    initialType: 'Deposit',
  });

  // Force re-render on data mutation / reset
  const [refreshKey, setRefreshKey] = useState(0);

  // Synchronize with URL hash routing
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#/', '').replace('#', '');
      if (!hash || hash === 'dashboard') {
        setActiveRoute('dashboard');
        setSelectedAccountId(undefined);
      } else if (hash === 'accounts') {
        setActiveRoute('accounts');
        setSelectedAccountId(undefined);
      } else if (hash === 'accounts/add') {
        setActiveRoute('accounts/add');
        setSelectedAccountId(undefined);
      } else if (hash.startsWith('accounts/') && hash.endsWith('/edit')) {
        const id = hash.replace('accounts/', '').replace('/edit', '');
        setActiveRoute('accounts/edit');
        setSelectedAccountId(id);
      } else if (hash.startsWith('accounts/')) {
        const id = hash.replace('accounts/', '');
        setActiveRoute('accounts/view');
        setSelectedAccountId(id);
      } else if (hash === 'transactions') {
        setActiveRoute('transactions');
        setSelectedAccountId(undefined);
      } else if (hash === 'architecture') {
        setActiveRoute('architecture');
        setSelectedAccountId(undefined);
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigate = (route: ActiveRoute, id?: string) => {
    setActiveRoute(route);
    setSelectedAccountId(id);
    setIsMobileMenuOpen(false);

    // Update URL hash
    let targetHash = `/${route}`;
    if (route === 'accounts/view' && id) {
      targetHash = `/accounts/${id}`;
    } else if (route === 'accounts/edit' && id) {
      targetHash = `/accounts/${id}/edit`;
    }
    window.location.hash = targetHash;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenTransactionModal = (
    account?: BankAccount,
    type: 'Deposit' | 'Withdrawal' = 'Deposit'
  ) => {
    setTxModalState({
      isOpen: true,
      account: account || null,
      initialType: type,
    });
  };

  const handleCloseTransactionModal = () => {
    setTxModalState((prev) => ({ ...prev, isOpen: false }));
  };

  const handleTransactionSuccess = (_updatedAccount: BankAccount) => {
    setRefreshKey((k) => k + 1);
  };

  const handleDataReset = () => {
    setRefreshKey((k) => k + 1);
    handleNavigate('dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans antialiased text-slate-900">
      {/* Mobile Top App Header */}
      <div className="lg:hidden bg-slate-900 text-white p-3.5 px-4 flex items-center justify-between border-b border-slate-800 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-sm">
            PW
          </div>
          <span className="font-extrabold text-sm tracking-tight">PortalWiz Banking</span>
        </div>

        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Sidebar */}
        <div className="hidden lg:flex shrink-0">
          <Sidebar activeRoute={activeRoute} onRouteChange={handleNavigate} />
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <div className="relative w-64 max-w-xs bg-slate-900 h-full shadow-2xl flex flex-col z-10">
              <div className="p-4 border-b border-slate-800 flex items-center justify-between text-white">
                <span className="font-bold text-sm">Navigation Menu</span>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <Sidebar activeRoute={activeRoute} onRouteChange={handleNavigate} />
              </div>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          <Navbar
            activeRoute={activeRoute}
            onOpenAiAdvisor={() => setIsAiDrawerOpen(true)}
            onDataReset={handleDataReset}
          />

          <main key={refreshKey} className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto pb-24 lg:pb-12">
            {activeRoute === 'dashboard' && (
              <DashboardView
                onNavigate={handleNavigate}
                onOpenTransactionModal={handleOpenTransactionModal}
                onOpenAiAdvisor={() => setIsAiDrawerOpen(true)}
              />
            )}

            {activeRoute === 'accounts' && (
              <AccountListView
                onNavigate={handleNavigate}
                onOpenTransactionModal={(acc) => handleOpenTransactionModal(acc, 'Deposit')}
              />
            )}

            {activeRoute === 'accounts/view' && selectedAccountId && (
              <AccountDetailsView
                accountId={selectedAccountId}
                onNavigate={handleNavigate}
                onOpenTransactionModal={handleOpenTransactionModal}
              />
            )}

            {activeRoute === 'accounts/add' && (
              <AccountFormView
                onNavigate={handleNavigate}
                onSuccess={() => handleNavigate('accounts')}
              />
            )}

            {activeRoute === 'accounts/edit' && selectedAccountId && (
              <AccountFormView
                editAccountId={selectedAccountId}
                onNavigate={handleNavigate}
                onSuccess={() => handleNavigate('accounts')}
              />
            )}

            {activeRoute === 'transactions' && (
              <TransactionsView
                onNavigate={handleNavigate}
                onOpenTransactionModal={handleOpenTransactionModal}
              />
            )}

            {activeRoute === 'architecture' && <ArchitectureView />}
          </main>
        </div>
      </div>

      {/* Global Transaction Modal */}
      <TransactionModal
        isOpen={txModalState.isOpen}
        account={txModalState.account}
        initialType={txModalState.initialType}
        onClose={handleCloseTransactionModal}
        onSuccess={handleTransactionSuccess}
      />

      {/* Gemini AI Banking Advisor Drawer */}
      <AiAdvisorDrawer
        isOpen={isAiDrawerOpen}
        onClose={() => setIsAiDrawerOpen(false)}
      />

      {/* Mobile Bottom Navigation Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-3 py-2 flex items-center justify-around z-30 shadow-lg">
        {[
          { id: 'dashboard' as ActiveRoute, label: 'Dashboard', icon: LayoutDashboard },
          { id: 'accounts' as ActiveRoute, label: 'Accounts', icon: Users },
          { id: 'accounts/add' as ActiveRoute, label: 'Add', icon: UserPlus },
          { id: 'transactions' as ActiveRoute, label: 'Ledger', icon: ArrowLeftRight },
          { id: 'architecture' as ActiveRoute, label: 'Architecture', icon: Code2 },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive =
            activeRoute === tab.id ||
            (tab.id === 'accounts' && (activeRoute === 'accounts/view' || activeRoute === 'accounts/edit'));

          return (
            <button
              key={tab.id}
              onClick={() => handleNavigate(tab.id)}
              className={`flex flex-col items-center justify-center p-1 rounded-lg text-xs font-semibold ${
                isActive ? 'text-blue-600' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}
