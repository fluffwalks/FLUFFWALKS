import React, { createContext, useContext, ReactNode } from 'react';

interface NavigationContextType {
  onLogout: () => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export const useNavigationContext = () => {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useNavigationContext must be used within a NavigationProvider');
  }
  return context;
};

interface NavigationProviderProps {
  children: ReactNode;
  onLogout: () => void;
}

export const NavigationProvider: React.FC<NavigationProviderProps> = ({ children, onLogout }) => {
  return (
    <NavigationContext.Provider value={{ onLogout }}>
      {children}
    </NavigationContext.Provider>
  );
};
