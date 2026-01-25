/**
 * DinDin Mobile UI - Theme System
 * Sistema de design para o app mobile
 */

export const colors = {
  // Primary colors
  primary: {
    50: '#E8F5FF',
    100: '#D1EBFF',
    200: '#A3D7FF',
    300: '#75C3FF',
    400: '#47AFFF',
    500: '#1E90FF', // Main primary
    600: '#0066CC',
    700: '#004D99',
    800: '#003366',
    900: '#001A33',
  },

  // Semantic colors
  success: {
    light: '#4CAF50',
    main: '#2E7D32',
    dark: '#1B5E20',
  },

  danger: {
    light: '#EF5350',
    main: '#D32F2F',
    dark: '#B71C1C',
  },

  warning: {
    light: '#FFA726',
    main: '#F57C00',
    dark: '#E65100',
  },

  // Neutral colors
  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },

  // Theme colors (light/dark variants) - OKLch converted to RGB
  light: {
    primary: 'rgb(52, 52, 52)',        // oklch(0.205 0 0)
    primaryFg: 'rgb(251, 251, 251)',   // oklch(0.985 0 0)
    background: 'rgb(255, 255, 255)',  // oklch(1 0 0) - #FFFFFF
    foreground: 'rgb(37, 37, 37)',     // oklch(0.145 0 0)
    card: 'rgb(255, 255, 255)',        // oklch(1 0 0)
    surface: '#F9FAFB',
    surfaceVariant: '#F3F4F6',
    muted: 'rgb(247, 247, 247)',       // oklch(0.97 0 0)
    destructive: 'rgb(239, 68, 68)',   // oklch(0.577 0.245 27.325)
    text: {
      primary: '#111827',
      secondary: '#6B7280',
      disabled: '#9CA3AF',
    },
    border: '#E5E7EB',
    divider: '#F3F4F6',
  },

  dark: {
    primary: 'rgb(235, 235, 235)',     // oklch(0.922 0 0)
    primaryFg: 'rgb(52, 52, 52)',      // oklch(0.205 0 0)
    background: 'rgb(37, 37, 37)',     // oklch(0.145 0 0)
    foreground: 'rgb(251, 251, 251)',  // oklch(0.985 0 0)
    card: 'rgb(52, 52, 52)',           // oklch(0.205 0 0)
    surface: '#1E293B',
    surfaceVariant: '#334155',
    muted: 'rgb(68, 68, 68)',          // oklch(0.269 0 0)
    destructive: 'rgb(248, 113, 113)', // oklch(0.704 0.191 22.216)
    text: {
      primary: '#F8FAFC',
      secondary: '#CBD5E1',
      disabled: '#64748B',
    },
    border: '#334155',
    divider: '#1E293B',
  },

  // Chart colors (for graphs/visualizations)
  chartColors: [
    'rgb(244, 114, 90)',   // chart-1 (orange/coral)
    'rgb(60, 169, 229)',   // chart-2 (blue)
    'rgb(138, 108, 238)',  // chart-3 (purple)
    'rgb(255, 193, 7)',    // chart-4 (yellow/gold)
    'rgb(255, 138, 101)',  // chart-5 (warm orange)
  ],
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
};

export const typography = {
  // Font families
  fontFamily: {
    regular: 'System',
    medium: 'System',
    bold: 'System',
    mono: 'Courier New',
  },

  // Font sizes
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    display: 48,
  },

  // Line heights
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },

  // Font weights
  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
};

export const borderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  full: 9999,
};

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 16,
  },
};

export const theme = {
  colors,
  spacing,
  typography,
  borderRadius,
  shadows,
};

export type Theme = typeof theme;
export type ThemeMode = 'light' | 'dark';
