import React, { createContext, useState, useContext, useEffect } from "react";

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
};

const endpointMap = {
  Admin:   (id) => `http://localhost:8080/api/auth/admin/${id}/theme`,
  Alumni:  (id) => `http://localhost:8080/api/alumni/${id}/theme`,
  Faculty: (id) => `http://localhost:8080/api/faculty/${id}/theme`,
  Student: (id) => `http://localhost:8080/api/student/${id}/theme`,
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (user?.theme) return user.theme;
    } catch {}
    return localStorage.getItem("theme") || "dark";
  });
  const [themeError, setThemeError] = useState("");

  useEffect(() => {
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = async () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    setThemeError("");

    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (user?.id && user?.role) {
        const url = endpointMap[user.role]?.(user.id);
        if (url) {
          const res = await fetch(url, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ theme: next }),
          });
          if (res.ok) {
            const updated = await res.json();
            localStorage.setItem("user", JSON.stringify(updated));
          } else {
            setThemeError("Failed to save theme preference.");
            setTimeout(() => setThemeError(""), 3000);
          }
        }
      }
    } catch {
      setThemeError("Server unreachable. Theme preference not saved.");
      setTimeout(() => setThemeError(""), 3000);
    }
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
      primary: "#E2E8F0",
      secondary: "#5F9598",
      accent: "#5F9598",
      bg: "#0F172A",
      card: "#1E293B",
      border: "#334155",
      textPrimary: "#E2E8F0",
      textSecondary: "#94A3B8",
      headerBg: "#041822",
      headerText: "#E2E8F0",
    },
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, colors: colors[theme], themeError }}>
      {children}
    </ThemeContext.Provider>
  );
};
