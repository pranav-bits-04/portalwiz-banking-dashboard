import React from 'react';
import { AccountType } from '../../types';
import { Wallet, Briefcase, Landmark } from 'lucide-react';

interface Props {
  type: AccountType;
  showIcon?: boolean;
}

export const AccountTypeBadge: React.FC<Props> = ({ type, showIcon = true }) => {
  const getConfig = () => {
    switch (type) {
      case 'Savings':
        return {
          icon: Landmark,
          classes: 'bg-sky-50 text-sky-700 border-sky-200',
        };
      case 'Current':
        return {
          icon: Briefcase,
          classes: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        };
      case 'Salary':
        return {
          icon: Wallet,
          classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        };
      default:
        return {
          icon: Landmark,
          classes: 'bg-slate-50 text-slate-700 border-slate-200',
        };
    }
  };

  const { icon: Icon, classes } = getConfig();

  return (
    <span
      id={`badge-type-${type.toLowerCase()}`}
      className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md border ${classes}`}
    >
      {showIcon && <Icon className="w-3.5 h-3.5" />}
      {type}
    </span>
  );
};
