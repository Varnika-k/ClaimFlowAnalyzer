import React, { createContext, useContext, useState, useEffect } from 'react';

export type Role = 'OPERATIONS' | 'CUSTOMER' | null;
export type Theme = 'dark' | 'light';

interface AppContextType {
  role: Role;
  setRole: (role: Role) => void;
  theme: Theme;
  toggleTheme: () => void;
  lastSubmittedClaimNumber: string | null;
  setLastSubmittedClaimNumber: (id: string | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<Role>(null);
  const [lastSubmittedClaimNumber, setLastSubmittedClaimNumber] = useState<string | null>(null);

  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('theme') as Theme;
      if (stored) return stored;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'dark';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  return (
    <AppContext.Provider value={{ role, setRole, theme, toggleTheme, lastSubmittedClaimNumber, setLastSubmittedClaimNumber }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppStore must be used within an AppProvider');
  }
  return context;
}
