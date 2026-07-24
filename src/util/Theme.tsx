import { useEffect, useState } from "react";
import { motion } from "motion/react";

const ThemeToggle = () => {
  const [theme, setTheme] = useState<"light" | "dark" | "system">("system");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem("theme") as "light" | "dark" | "system" | null;

    if (savedTheme) {
      setTheme(savedTheme);
      applyTheme(savedTheme);
    } else {
      applyTheme("system");
    }
  }, []);

  const applyTheme = (selectedTheme: "light" | "dark" | "system") => {
    const isDark = selectedTheme === "dark" ||
      (selectedTheme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);

    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const handleThemeChange = (newTheme: "light" | "dark" | "system") => {
    setTheme(newTheme);
    applyTheme(newTheme);
    localStorage.setItem("theme", newTheme);
  };

  // Prevent hydration mismatch
  if (!mounted) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative rounded-full bg-surface-secondary border border-border p-1 shadow-md"
    >
      <div className="flex items-center gap-1">
        {/* Light Mode Icon */}
        <motion.button
          onClick={() => handleThemeChange("light")}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`relative rounded-full p-2 transition-all duration-200 ${
            theme === "light"
              ? "bg-primary text-white shadow-md"
              : "text-text-primary hover:bg-surface"
          }`}
          aria-label="Light mode"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
            />
          </svg>

          {/* Active indicator */}
          {theme === "light" && (
            <motion.div
              layoutId="activeTheme"
              className="absolute inset-0 rounded-full  bg-primary -z-10"
              transition={{ type: "spring", duration: 0.3 }}
            />
          )}
        </motion.button>

        {/* Dark Mode Icon */}
        <motion.button
          onClick={() => handleThemeChange("dark")}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`relative rounded-full p-2 transition-all duration-200 ${
            theme === "dark"
              ? "bg-primary text-white shadow-md"
              : "text-text-primary hover:bg-surface"
          }`}
          aria-label="Dark mode"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
            />
          </svg>

          {theme === "dark" && (
            <motion.div
              layoutId="activeTheme"
              className="absolute inset-0 rounded-full  bg-primary -z-10"
              transition={{ type: "spring", duration: 0.3 }}
            />
          )}
        </motion.button>

        {/* System Icon */}
        <motion.button
          onClick={() => handleThemeChange("system")}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`relative rounded-full p-2 transition-all duration-200 ${
            theme === "system"
              ? "bg-primary text-white shadow-md"
              : "text-text-primary hover:bg-surface"
          }`}
          aria-label="System preference"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>

          {theme === "system" && (
            <motion.div
              layoutId="activeTheme"
              className="absolute inset-0 rounded-full  bg-primary -z-10"
              transition={{ type: "spring", duration: 0.3 }}
            />
          )}
        </motion.button>
      </div>
    </motion.div>
  );
};

export default ThemeToggle;