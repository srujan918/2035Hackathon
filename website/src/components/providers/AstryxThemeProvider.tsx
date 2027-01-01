"use client";

import type { ReactNode } from "react";
import { Theme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";

interface AstryxThemeProviderProps {
  children: ReactNode;
}

/**
 * Provides Astryx dark-mode neutral theme context backed by Sovereign Basalt CSS tokens.
 */
export function AstryxThemeProvider({ children }: AstryxThemeProviderProps) {
  return (
    <Theme theme={neutralTheme} mode="dark">
      {children}
    </Theme>
  );
}
