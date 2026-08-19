import React from 'react';
import { AccountStatus } from '../../types';

interface Props {
  status: AccountStatus;
  size?: 'sm' | 'md';
}

export const AccountStatusBadge: React.FC<Props> = ({ status, size = 'md' }) => {
  const isActive = status === 'Active';

  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span
      id={`badge-status-${status.toLowerCase()}`}
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${sizeClasses} ${
        isActive
          ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
          : 'bg-slate-100 text-slate-600 border-slate-200'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
        }`}
      />
      {status}
    </span>
  );
};
