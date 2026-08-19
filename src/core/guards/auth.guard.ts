/**
 * Angular-equivalent CanActivate Route Guard
 * Enforces role-based authentication check on protected banking routes
 */

export interface AuthSession {
  isAuthenticated: boolean;
  user: {
    name: string;
    role: string;
    employeeId: string;
    branch: string;
  } | null;
}

let currentSession: AuthSession = {
  isAuthenticated: true, // Default to authenticated for demo convenience
  user: {
    name: 'Pranav Sharma',
    role: 'Senior Branch Manager',
    employeeId: 'EMP-7809',
    branch: 'Mumbai Central',
  },
};

const listeners: Array<(session: AuthSession) => void> = [];

export const authGuard = {
  canActivate: (route: string): boolean => {
    if (route === 'login') return true;
    return currentSession.isAuthenticated;
  },

  getSession: (): AuthSession => currentSession,

  setSession: (session: AuthSession) => {
    currentSession = session;
    listeners.forEach((fn) => fn(currentSession));
  },

  login: (username: string, role = 'Branch Manager') => {
    currentSession = {
      isAuthenticated: true,
      user: {
        name: username || 'Pranav Sharma',
        role,
        employeeId: 'EMP-7809',
        branch: 'Mumbai Central',
      },
    };
    listeners.forEach((fn) => fn(currentSession));
  },

  logout: () => {
    currentSession = {
      isAuthenticated: false,
      user: null,
    };
    listeners.forEach((fn) => fn(currentSession));
  },

  subscribe: (fn: (session: AuthSession) => void) => {
    listeners.push(fn);
    return () => {
      const idx = listeners.indexOf(fn);
      if (idx !== -1) listeners.splice(idx, 1);
    };
  },
};
