import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X } from "lucide-react";
import AdminSidebar from "../components/AdminSidebar";
import ThemeToggle from "../util/Theme";
import { useAuthStore } from "../store/authStore";
import StudentSidebar from "../components/StudentSidebar";
import TeacherSidebar from "../components/TeacherSidebar";

const MainLayout = ({ children }: { children: React.ReactNode }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const { user } = useAuthStore();

  const handleToggleCollapse = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  const renderSidebar = () => {
    const sidebarProps = {
      isCollapsed: isSidebarCollapsed,
      onToggleCollapse: handleToggleCollapse,
    };

    if (user?.role === "ADMIN") {
      return <AdminSidebar {...sidebarProps} />;
    } else if (user?.role === "TEACHER") {
      return <TeacherSidebar {...sidebarProps} />;
    } else {
      return <StudentSidebar {...sidebarProps} />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden md:block">
        {renderSidebar()}
      </div>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/50 z-40 md:hidden"
            />

            {/* Drawer - Mobile always shows expanded version */}
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", damping: 25 }}
              className="fixed top-0 left-0 bottom-0 z-50 md:hidden"
            >
              {user?.role === "ADMIN" ? (
                <AdminSidebar isCollapsed={false} />
              ) : user?.role === "TEACHER" ? (
                <TeacherSidebar isCollapsed={false} />
              ) : (
                <StudentSidebar isCollapsed={false} />
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header Bar */}
        <header className="bg-surface border-b border-border px-4 py-3 md:px-6 md:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="md:hidden p-2 rounded-lg text-text-primary hover:bg-surface-secondary transition-colors"
                aria-label="Toggle menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <h1 className="text-lg md:text-xl font-semibold text-text-primary">
                Admin Dashboard
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <ThemeToggle />
              {/* User Menu */}
              <div className="flex items-center gap-2 md:gap-3">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-semibold text-text-primary">
                    {user?.fullName || "Admin User"}
                  </p>
                  <p className="text-xs text-text-secondary">Administrator</p>
                </div>
                <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-sm font-semibold text-primary">A</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-2 md:p-6 lg:p-4 custom-scrollbar">
          {children}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;