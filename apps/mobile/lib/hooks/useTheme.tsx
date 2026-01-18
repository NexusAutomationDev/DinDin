import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { theme as themeConfig } from '@dindin/mobile-ui';
import * as storage from '../utils/storage';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextData {
  theme: 'light' | 'dark';
  themeMode: ThemeMode;
  isDark: boolean;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  colors: typeof themeConfig.colors.light | typeof themeConfig.colors.dark;
}

const ThemeContext = createContext<ThemeContextData>({} as ThemeContextData);

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

interface ThemeProviderProps {
  children: ReactNode;
}

export function DinDinThemeProvider({ children }: ThemeProviderProps) {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');

  // Load theme preference from storage on mount
  useEffect(() => {
    loadTheme();
  }, []);

  async function loadTheme() {
    try {
      const savedTheme = await storage.getTheme();
      if (savedTheme) {
        setThemeMode(savedTheme as ThemeMode);
      }
    } catch (error) {
      console.error('Error loading theme:', error);
    }
  }

  async function saveTheme(mode: ThemeMode) {
    try {
      const themeToSave = mode === 'system' ? 'light' : mode;
      await storage.saveTheme(themeToSave);
      setThemeMode(mode);
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  }

  function toggleTheme() {
    const newMode = themeMode === 'light' ? 'dark' : 'light';
    saveTheme(newMode);
  }

  // Determine actual theme based on mode and system preference
  const actualTheme: 'light' | 'dark' =
    themeMode === 'system'
      ? systemColorScheme === 'dark'
        ? 'dark'
        : 'light'
      : themeMode === 'dark'
      ? 'dark'
      : 'light';

  const isDark = actualTheme === 'dark';
  const colors = isDark ? themeConfig.colors.dark : themeConfig.colors.light;

  const value: ThemeContextData = {
    theme: actualTheme,
    themeMode,
    isDark,
    setTheme: saveTheme,
    toggleTheme,
    colors,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
