"use client";

import { useEffect } from "react";

export function ThemeInitializer() {
  useEffect(() => {
    // Force dark theme (dark-first design requirement)
    document.documentElement.classList.add("dark");
    document.documentElement.classList.remove("light");
  }, []);

  return null;
}
