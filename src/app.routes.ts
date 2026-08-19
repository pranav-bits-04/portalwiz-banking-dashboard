/**
 * Angular Application Routes Definition (app.routes.ts)
 */

import { authGuard } from './core/guards/auth.guard';

export interface RouteConfig {
  path: string;
  title: string;
  canActivate?: Array<(route: string) => boolean>;
  description: string;
}

export const APP_ROUTES: RouteConfig[] = [
  {
    path: 'dashboard',
    title: 'Executive Analytics Dashboard',
    canActivate: [authGuard.canActivate],
    description: 'Real-time overview of portfolio metrics, account distributions, and cashflow trends',
  },
  {
    path: 'accounts',
    title: 'Accounts Directory',
    canActivate: [authGuard.canActivate],
    description: 'Enterprise search, sorting, pagination, and account lifecycle management',
  },
  {
    path: 'accounts/add',
    title: 'Open New Bank Account',
    canActivate: [authGuard.canActivate],
    description: 'Unified reactive form with field-level validation and asynchronous uniqueness checks',
  },
  {
    path: 'accounts/:id',
    title: 'Account Profile & Ledger',
    canActivate: [authGuard.canActivate],
    description: 'Detailed customer KYC view and chronological transaction history statement',
  },
  {
    path: 'accounts/:id/edit',
    title: 'Edit Account Profile',
    canActivate: [authGuard.canActivate],
    description: 'Profile update interface enforcing immutable ledger consistency',
  },
  {
    path: 'transactions',
    title: 'Global Transactions Ledger',
    canActivate: [authGuard.canActivate],
    description: 'Auditable credit and debit ledger with deposit/withdrawal modal controls',
  },
  {
    path: 'architecture',
    title: 'Angular Architecture Showcase',
    canActivate: [authGuard.canActivate],
    description: 'Technical comparison of Angular enterprise concepts, RxJS patterns, and design decisions',
  },
  {
    path: 'login',
    title: 'Bank Manager Authentication',
    description: 'Session authentication gateway and role-based access control',
  },
];
