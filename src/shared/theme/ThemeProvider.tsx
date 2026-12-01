import { createContext, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import { Appearance, useColorScheme } from 'react-native';

import { getAppearancePreference, saveAppearancePreference, type AppearancePreference } from './appearance-store';
import { darkColors, getThemeEffects, lightColors, type ThemeColors } from './tokens';

export type AppTheme = {
  appearance: AppearancePreference;
  setAppearance: (appearance: AppearancePreference) => void;
  scheme: 'light' | 'dark';
  colors: ThemeColors;
  shadows: ReturnType<typeof getThemeEffects>['shadows'];
  overlays: ReturnType<typeof getThemeEffects>['overlays'];
};

const ThemeContext = createContext<AppTheme | null>(null);

export function ThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const [appearance, setAppearanceState] = useState<AppearancePreference>('system');
  const userChangedPreference = useRef(false);

  useEffect(() => {
    let mounted = true;
    void getAppearancePreference().then((stored) => {
      if (mounted && !userChangedPreference.current) {
        Appearance.setColorScheme(stored === 'system' ? 'auto' : stored);
        setAppearanceState(stored);
      }
    }).catch(() => undefined);
    return () => { mounted = false; };
  }, []);

  const setAppearance = (next: AppearancePreference) => {
    userChangedPreference.current = true;
    setAppearanceState(next);
    Appearance.setColorScheme(next === 'system' ? 'auto' : next);
    void saveAppearancePreference(next).catch(() => undefined);
  };
  const scheme = appearance === 'system' ? (systemScheme ?? 'light') : appearance;
  const value = useMemo(() => {
    const palette = scheme === 'dark' ? darkColors : lightColors;
    return { appearance, setAppearance, scheme, colors: palette, ...getThemeEffects(palette) };
  }, [appearance, scheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme(): AppTheme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useAppTheme must be used inside ThemeProvider');
  return theme;
}
