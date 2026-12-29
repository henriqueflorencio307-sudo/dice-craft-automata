import { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark";

const ThemeContext = createContext<{ resolvedTheme: Theme; setTheme: (t: Theme) => void }>({
  resolvedTheme: "light",
  setTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [resolvedTheme, setResolved] = useState<Theme>("light");

  // O script inline em __root.tsx já aplicou a classe antes da primeira pintura
  useEffect(() => {
    setResolved(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

  const setTheme = (t: Theme) => {
    setResolved(t);
    document.documentElement.classList.toggle("dark", t === "dark");
    try {
      localStorage.setItem("theme", t);
    } catch {
      // ignore
    }
  };

  return <ThemeContext.Provider value={{ resolvedTheme, setTheme }}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
