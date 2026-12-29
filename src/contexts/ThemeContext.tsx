import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { DEFAULT_PALETTE_ID, isValidPaletteId, type PaletteId } from '../lib/palettes';

export type ThemeMode = 'light' | 'dark';
export type LayoutWidth = 'standard' | 'wide';

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  layout: LayoutWidth;
  setLayout: (layout: LayoutWidth) => void;
  toggleLayout: () => void;
  palette: PaletteId;
  applyPalette: (palette: PaletteId) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const THEME_KEY = 'pmshri_halol_theme';
const LAYOUT_KEY = 'pmshri_halol_layout';
const PALETTE_KEY = 'pmshri_halol_palette';

function readInitialTheme(): ThemeMode {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function readInitialLayout(): LayoutWidth {
  try {
    return localStorage.getItem(LAYOUT_KEY) === 'wide' ? 'wide' : 'standard';
  } catch {
    return 'standard';
  }
}

function readInitialPalette(): PaletteId {
  try {
    const stored = localStorage.getItem(PALETTE_KEY);
    if (stored && isValidPaletteId(stored)) {
      return stored;
    }
  } catch {
    // ignore
  }
  return DEFAULT_PALETTE_ID;
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(readInitialTheme);
  const [layout, setLayoutState] = useState<LayoutWidth>(readInitialLayout);
  const [palette, setPaletteState] = useState<PaletteId>(readInitialPalette);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-layout', layout);
    try {
      localStorage.setItem(LAYOUT_KEY, layout);
    } catch {
      // ignore
    }
  }, [layout]);

  useEffect(() => {
    document.documentElement.setAttribute('data-palette', palette);
    try {
      localStorage.setItem(PALETTE_KEY, palette);
    } catch {
      // ignore
    }
  }, [palette]);

  const setTheme = useCallback((next: ThemeMode) => setThemeState(next), []);
  const toggleTheme = useCallback(() => setThemeState((p) => (p === 'light' ? 'dark' : 'light')), []);
  const setLayout = useCallback((next: LayoutWidth) => setLayoutState(next), []);
  const toggleLayout = useCallback(() => setLayoutState((p) => (p === 'standard' ? 'wide' : 'standard')), []);
  const applyPalette = useCallback((next: PaletteId) => setPaletteState(next), []);

  return (
    <ThemeContext.Provider
      value={{ theme, setTheme, toggleTheme, layout, setLayout, toggleLayout, palette, applyPalette }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
}
