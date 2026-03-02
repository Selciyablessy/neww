import React, { createContext, useState, useContext, useEffect } from "react";

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("theme") || "dark";
  });

  useEffect(() => {
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const colors = {
    light: {
      primary: "#0F0E0E",
      secondary: "#1D546D",
      accent: "#5F9598",
      bg: "#F4F7FA",
      card: "#FFFFFF",
      border: "#E5E7EB",
      textPrimary: "#0F0E0E",
      textSecondary: "#6B7280",
      headerBg: "#FFFFFF",
      headerText: "#0F0E0E",
    },
    dark: {
      primary: "#000000",
      secondary: "#1D546D",
      accent: "#5F9598",
      bg: "#0F172A",
      card: "#1E293B",
      border: "#334155",
      textPrimary: "#000000",
      textSecondary: "#000000",
      headerBg: "#041822",
      headerText: "#E2E8F0",
    },
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, colors: colors[theme] }}>
      {children}
    </ThemeContext.Provider>
  );
};
