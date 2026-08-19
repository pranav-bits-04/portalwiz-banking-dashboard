import React from 'react';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  ArrowLeftRight,
  Code2,
  Building2,
  ChevronRight,
  Landmark,
} from 'lucide-react';
import { ActiveRoute } from '../../types';

interface Props {
  activeRoute: ActiveRoute;
  onRouteChange: (route: ActiveRoute, paramId?: string) => void;
}

export const Sidebar: React.FC<Props> = ({ activeRoute, onRouteChange }) => {
  const navItems = [
    {
      id: 'dashboard' as ActiveRoute,
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: undefined,
    },
    {
      id: 'accounts' as ActiveRoute,
      label: 'Account List',
      icon: Users,
      badge: 'Live',
    },
    {
      id: 'accounts/add' as ActiveRoute,
      label: 'Add Account',
      icon: UserPlus,
      badge: 'Form',
    },
    {
      id: 'transactions' as ActiveRoute,
      label: 'Transactions',
      icon: ArrowLeftRight,
      badge: undefined,
    },
    {
      id: 'architecture' as ActiveRoute,
      label: 'Technical Review',
      icon: Code2,
      badge: 'Docs',
    },
  ];

  return (
    <aside id="app-sidebar" className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 border-r border-slate-800 select-none">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
          <Landmark className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-extrabold text-white text-base tracking-tight">Portal<span className="text-blue-400">wiz</span></span>
          </div>
          <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Banking Core</p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto">
        <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Core Operations
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            activeRoute === item.id ||
            (item.id === 'accounts' && (activeRoute === 'accounts/view' || activeRoute === 'accounts/edit'));

          return (
            <button
              key={item.id}
              id={`nav-item-${item.id.replace('/', '-')}`}
              onClick={() => onRouteChange(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>

              <div className="flex items-center gap-1.5">
                {item.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                      isActive ? 'bg-blue-700 text-blue-100' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-blue-200" />}
              </div>
            </button>
          );
        })}
      </nav>

      {/* Footer Info Card */}
      <div className="p-4 m-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 text-xs text-slate-400">
        <div className="flex items-center gap-2 text-white font-semibold mb-1">
          <Building2 className="w-4 h-4 text-blue-400" />
          <span>Enterprise Banking</span>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          RxJS streams, Reactive validation, REST separation & Gemini AI.
        </p>
      </div>
    </aside>
  );
};
