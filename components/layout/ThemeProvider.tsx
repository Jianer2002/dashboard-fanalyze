'use client';

import type { ReactNode } from 'react';
import { ThemeContext, useThemeProvider } from '@/lib/utils/theme';

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const value = useThemeProvider();
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
