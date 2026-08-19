import React, { useState } from 'react';
import { Bot, SlidersHorizontal, RotateCcw, ShieldCheck, Check, AlertCircle } from 'lucide-react';
import { apiConfig } from '../../services/apiClient';
import { accountService } from '../../services/accountService';
import { useToast } from '../../context/ToastContext';
import { ActiveRoute } from '../../types';

interface Props {
  activeRoute: ActiveRoute;
  onOpenAiAdvisor: () => void;
  onDataReset: () => void;
}

export const Navbar: React.FC<Props> = ({ activeRoute, onOpenAiAdvisor, onDataReset }) => {
  const { success, error: toastError } = useToast();
  const [showDevPanel, setShowDevPanel] = useState(false);
  const [latency, setLatency] = useState(apiConfig.simulatedLatencyMs);
  const [simulateError, setSimulateError] = useState(apiConfig.simulateError);
  const [isResetting, setIsResetting] = useState(false);

  const handleLatencyChange = (val: number) => {
    setLatency(val);
    apiConfig.simulatedLatencyMs = val;
  };

  const handleSimulateErrorToggle = (checked: boolean) => {
    setSimulateError(checked);
    apiConfig.simulateError = checked;
  };

  const handleResetData = async () => {
    setIsResetting(true);
    try {
      await accountService.resetFactoryData();
      success('Database Reset', 'Factory bank accounts and transaction ledger restored.');
      onDataReset();
      setShowDevPanel(false);
    } catch (err: any) {
      toastError('Reset Failed', err.message || 'Unable to reset data');
    } finally {
      setIsResetting(false);
    }
  };

  const getBreadcrumb = () => {
    switch (activeRoute) {
      case 'dashboard':
        return 'Executive Overview';
      case 'accounts':
        return 'Account Management';
      case 'accounts/add':
        return 'New Account Registration';
      case 'accounts/view':
        return 'Account Profile & Ledger';
      case 'accounts/edit':
        return 'Modify Account Parameters';
      case 'transactions':
        return 'Global Transactions Ledger';
      case 'architecture':
        return 'Architecture & Technical Tour';
      default:
        return 'Dashboard';
    }
  };

  return (
    <header id="enterprise-navbar" className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 py-3 flex items-center justify-between">
      {/* Left: Breadcrumbs & System Status */}
      <div className="flex items-center gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400">PortalWiz Banking Core</span>
            <span className="text-slate-300">/</span>
            <span className="text-xs font-bold text-blue-600">{getBreadcrumb()}</span>
          </div>
          <h1 className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight">
            Bank Account Management
          </h1>
        </div>
      </div>

      {/* Right: Quick Action Controls */}
      <div className="flex items-center gap-2.5">
        {/* Simulation / Dev Controls dropdown */}
        <div className="relative">
          <button
            id="simulation-controls-toggle-btn"
            onClick={() => setShowDevPanel(!showDevPanel)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              simulateError
                ? 'bg-rose-50 text-rose-700 border-rose-300'
                : latency > 0
                ? 'bg-amber-50 text-amber-700 border-amber-300'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
            title="Configure simulated latency, error states & data reset"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sim Tools</span>
            {simulateError && <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />}
          </button>

          {showDevPanel && (
            <div
              id="simulation-dev-panel"
              className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 p-4 z-40 space-y-3.5 text-xs text-slate-700"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="font-bold text-slate-900">API Interceptor & Sim</span>
                <span className="text-[10px] px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded-md font-mono">DevMode</span>
              </div>

              {/* Simulated Latency */}
              <div>
                <div className="flex justify-between font-semibold mb-1">
                  <span>Simulated Latency:</span>
                  <span className="text-blue-600">{latency} ms</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1500"
                  step="100"
                  value={latency}
                  onChange={(e) => handleLatencyChange(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <p className="text-[10px] text-slate-400 mt-1">Useful to test skeleton loading states</p>
              </div>

              {/* Simulated 500 Error */}
              <div className="pt-2 border-t border-slate-100">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="font-semibold text-slate-800">Simulate API 500 Error:</span>
                  <input
                    type="checkbox"
                    checked={simulateError}
                    onChange={(e) => handleSimulateErrorToggle(e.target.checked)}
                    className="rounded border-slate-300 text-rose-600 focus:ring-rose-500 w-4 h-4"
                  />
                </label>
                <p className="text-[10px] text-slate-400 mt-1">Tests error banners & retry action buttons</p>
              </div>

              {/* Reset Data Button */}
              <div className="pt-2 border-t border-slate-100">
                <button
                  onClick={handleResetData}
                  disabled={isResetting}
                  className="w-full flex items-center justify-center gap-1.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
                  <span>Reset Seed Database</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* AI Banking Copilot Button */}
        <button
          id="open-ai-advisor-btn"
          onClick={onOpenAiAdvisor}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold shadow-xs shadow-blue-500/20 transition-all cursor-pointer"
        >
          <Bot className="w-4 h-4" />
          <span>AI Banker</span>
        </button>

        {/* Live Vault Status */}
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200/80 rounded-xl text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Core Online</span>
        </div>
      </div>
    </header>
  );
};
