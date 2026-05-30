import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Theme = 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [theme] = useState<Theme>('dark'); // Always dark

  useEffect(() => {
    // Always apply dark class to HTML root
    const root = window.document.documentElement;
    root.classList.add('dark');
    root.style.backgroundColor = '#020617'; // Safe/consistent dark fallback
    localStorage.setItem('takeuup_theme', 'dark');
  }, []);

  const toggleTheme = () => {
    // No-op to avoid theme switching
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};