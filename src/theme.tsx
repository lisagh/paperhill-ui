import { createContext, useContext, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { dark, light } from './tokens.generated';

export type Theme = typeof light;

const ThemeContext = createContext<Theme | null>(null);

/** Optional. Use it to force a mode or to supply your own brand colors. */
export function ThemeProvider({ theme, children }: { theme: Theme; children: ReactNode }) {
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

/** The colors in use: from ThemeProvider, otherwise from the device's light or dark setting. */
export function useTheme(): Theme {
  const scheme = useColorScheme();
  return useContext(ThemeContext) ?? (scheme === 'dark' ? dark : light);
}
