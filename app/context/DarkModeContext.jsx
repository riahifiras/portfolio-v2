"use client";

import { createContext, useState } from "react";

export const DarkModeContext = createContext();

export default function DarkModeProvider({ children, initialMode = "light" }) {
  const [darkMode, setDarkMode] = useState(initialMode === "light");

  function toggleDarkMode() {
    const nextDarkMode = !darkMode;
    const nextMode = nextDarkMode ? "light" : "dark";
    setDarkMode(nextDarkMode);
    document.cookie = `site-theme-mode=${nextMode}; Path=/; Max-Age=31536000; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
    document.documentElement.dataset.siteTheme = nextMode;
  }

  return (
    <DarkModeContext.Provider value={{ darkMode, toggleDarkMode }}>
      {children}
    </DarkModeContext.Provider>
  );
}
