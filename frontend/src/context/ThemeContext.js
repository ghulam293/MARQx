import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

const THEME_STORAGE_KEY = 'shop_eye_comfort_theme';

export const THEME_CONFIGS = {
  'warm-dark': {
    name: 'Warm Dark',
    nameAr: 'الوضع الدافيء المريح',
    icon: '🌙',
    bgBase: '#1C1B1A',
    bgSurface: '#262523',
    bgElevated: '#302E2B',
    textPrimary: '#EAE6DF',
    textSecondary: '#A8A29E',
    borderSubtle: '#383533',
    accentAmber: '#D97706',
    accentSage: '#65A30D'
  },
  'soft-paper': {
    name: 'Soft Paper',
    nameAr: 'ورق ناعم بدون وهج',
    icon: '📜',
    bgBase: '#FAF8F5',
    bgSurface: '#F2EFE9',
    bgElevated: '#E9E5DD',
    textPrimary: '#292524',
    textSecondary: '#78716C',
    borderSubtle: '#E2DDD5',
    accentAmber: '#D97706',
    accentSage: '#65A30D'
  }
};

export function ThemeProvider({ children }) {
  // Default strictly to 'warm-dark'
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'soft-paper' ? 'soft-paper' : 'warm-dark';
    } catch (_) {
      return 'warm-dark';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (_) {}

    // Apply data-theme attribute on root and body
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);

    // Update browser theme-color meta tag for Android status bar and browser chrome
    const currentMeta = document.querySelector('meta[name="theme-color"]');
    const color = theme === 'warm-dark' ? '#1C1B1A' : '#FAF8F5';
    if (currentMeta) {
      currentMeta.setAttribute('content', color);
    } else {
      const meta = document.createElement('meta');
      meta.name = 'theme-color';
      meta.content = color;
      document.head.appendChild(meta);
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'warm-dark' ? 'soft-paper' : 'warm-dark'));
  };

  const isWarmDark = theme === 'warm-dark';
  const themeConfig = THEME_CONFIGS[theme];

  return (
    <ThemeContext.Provider value={{
      theme,
      setTheme,
      toggleTheme,
      isWarmDark,
      themeConfig
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
