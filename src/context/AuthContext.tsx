import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { safeStorageGet, safeStorageSet } from '../lib/format';

interface User {
  name: string;
  email: string;
  role: 'customer' | 'admin';
}

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const MOCK_USERS = [
  { email: 'admin@phonetix.ng', password: 'admin123', name: 'Admin User', role: 'admin' as const },
  { email: 'user@phonetix.ng', password: 'user123', name: 'Demo User', role: 'customer' as const },
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() =>
    safeStorageGet<User | null>('phx_user', null)
  );

  useEffect(() => {
    if (user) {
      safeStorageSet('phx_user', user);
    } else {
      try {
        localStorage.removeItem('phx_user');
      } catch {
        // ignore
      }
    }
  }, [user]);

  const login = (email: string, password: string): boolean => {
    const normalized = email.trim().toLowerCase();
    const found = MOCK_USERS.find(
      (u) => u.email.toLowerCase() === normalized && u.password === password
    );
    if (found) {
      setUser({ name: found.name, email: found.email, role: found.role });
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, isAdmin: user?.role === 'admin', login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
