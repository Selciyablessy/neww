import React, { createContext, useContext } from "react";

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

const colors = {
  primary: "#0F0E0E",
  secondary: "#1D546D",
  accent: "#5F9598",
  bg: "#F4F7FA",
  card: "#FFFFFF",
  border: "#E5E7EB",
  textPrimary: "#0F0E0E",
  textSecondary: "#6B7280",
  headerBg: "#041822",
  headerText: "#E2E8F0",
};

export const ThemeProvider = ({ children }) => (
  <ThemeContext.Provider value={{ theme: "light", toggleTheme: () => {}, colors }}>
    {children}
  </ThemeContext.Provider>
);
