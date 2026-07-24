import React, { useState } from "react";
import ThemeToggle from "../util/Theme";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X } from "lucide-react";
import { schoolData } from "../config/school.info";
import { useNavigate } from "react-router-dom";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Close menu when clicking a link
  const handleLinkClick = () => {
    setIsMenuOpen(false);
  };
  const navigate = useNavigate();

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-50 border-b border-border bg-surface/90 backdrop-blur"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-8 sm:px-12 md:px-16 py-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          onClick={() => navigate("/")}
          className="cursor-pointer"
        >
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-primary">
            {schoolData.name}
          </h1>
        </motion.div>

        {/* Desktop Navigation */}
        <nav className="hidden gap-6 md:flex">
          {schoolData.navigation.slice(1).map((item, index) => (
            <motion.a
              key={item.name}
              href={item.href}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index }}
              className="text-sm font-medium text-text-secondary hover:text-primary transition-colors"
            >
              {item.name}
            </motion.a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Desktop Apply Button */}
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/auth/login")}
            className="hidden md:block cursor-pointer rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-primary-hover active:bg-primary-active shadow-md"
          >
            Apply Now
          </motion.button>

          {/* Mobile Menu Button */}
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden rounded-lg cursor-pointer p-2 text-text-primary hover:bg-surface-secondary transition-colors"
            aria-label="Toggle menu"
          >
            {isMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </motion.button>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden border-t border-border bg-surface overflow-hidden"
          >
            <div className="flex flex-col px-8 sm:px-12 py-4 space-y-3">
              {schoolData.navigation.slice(1).map((item, index) => (
                <motion.a
                  key={item.name}
                  href={item.href}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={handleLinkClick}
                  className="text-base font-medium text-text-secondary hover:text-primary transition-colors py-2"
                >
                  {item.name}
                </motion.a>
              ))}

              {/* Mobile Apply Button */}
              <motion.button
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                onClick={() => {
                  handleLinkClick();
                  navigate("/auth/login");
                }}
                className="mt-2 cursor-pointer rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-primary-hover active:bg-primary-active shadow-md w-full"
              >
                Apply Now
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export default Header;