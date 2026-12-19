"use client";

import { createContext, useState } from 'react';

export const DarkModeContext = createContext();

export default function DarkModeProvider({ children, initialMode = "light" }) {
  const [darkMode, setDarkMode] = useState(initialMode === "light");
  const toggleDarkMode = () => setDarkMode((currentMode) => !currentMode);

  return (
    <div>
      <DarkModeContext.Provider value={{ darkMode, toggleDarkMode }}>
        {children}
      </DarkModeContext.Provider>
    </div>
  );
}
