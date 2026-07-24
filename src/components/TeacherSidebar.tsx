import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard,
  CalendarRange,
  CalendarDays,
  School,
  Blocks,
  BookOpen,
  GraduationCap,
  Users,
  ShieldCheck,
  UserPlus,
  ClipboardList,
  ArrowUpCircle,
  FileSpreadsheet,
  Table2,
  Send,
  KeyRound,
  Wallet,
  Receipt,
  BadgeAlert,
  Printer,
  FileText,
  List,
  ScrollText,
  Building2,
  BarChart3,
  SlidersHorizontal,
  ChevronDown,
  LogOut,
  Settings,
  ChevronLeft,
  ChevronRight,
  FilePenLine,
  CheckCircle2,
  User,
} from "lucide-react";
import { useAuthStore } from '../store/authStore';

export const teacherSidebarItems = [
  {
    title: "Dashboard",
    href: "/teacher/dashboard",
    icon: "LayoutDashboard",
  },

  {
    title: "My Classes",
    href: "/teacher/classes",
    icon: "School",
  },

  {
    title: "My Subjects",
    href: "/teacher/subjects",
    icon: "BookOpen",
  },

  {
    title: "Students",
    href: "/teacher/students",
    icon: "GraduationCap",
  },

  {
    title: "Results",
    children: [
      {
        title: "Enter Results",
        href: "/teacher/results",
        icon: "FilePenLine",
      },
      {
        title: "Submitted Results",
        href: "/teacher/results-submitted",
        icon: "CheckCircle2",
      },
    ],
  },

  {
    title: "Profile",
    href: "/teacher/profile",
    icon: "User",
  },
];

// Icon mapping
const iconMap: Record<string, React.ElementType> = {
  LayoutDashboard,
  CalendarRange,
  CalendarDays,
  School,
  Blocks,
  BookOpen,
  GraduationCap,
  Users,
  ShieldCheck,
  UserPlus,
  ClipboardList,
  ArrowUpCircle,
  FileSpreadsheet,
  Table2,
  Send,
  KeyRound,
  Wallet,
  Receipt,
  BadgeAlert,
  Printer,
  FileText,
  List,
  ScrollText,
  Building2,
  BarChart3,
  SlidersHorizontal,
  FilePenLine,
  CheckCircle2,
  User,
};

interface SidebarItemProps {
  item: (typeof teacherSidebarItems)[0];
  isOpen: boolean;
  toggleOpen: () => void;
  isCollapsed: boolean;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  item,
  isOpen,
  toggleOpen,
  isCollapsed,
}) => {
  const location = useLocation();
  const hasChildren = "children" in item && item.children;

  // Check if any child is active
  const isChildActive =
    hasChildren &&
    item.children?.some((child) => location.pathname === child.href);

  if (!hasChildren) {
    const Icon = iconMap[item.icon || "LayoutDashboard"];
    const isActive = location.pathname === item.href;

    return (
      <NavLink
        to={item.href || "#"}
        className={() =>
          `flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 mx-2 ${
            isActive
              ? "bg-primary text-white shadow-md"
              : "text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
          } ${isCollapsed ? "justify-center" : ""}`
        }
        title={isCollapsed ? item.title : undefined}
      >
        {Icon && <Icon className="w-5 h-5 shrink-0" />}
        {!isCollapsed && <span className="text-sm font-medium">{item.title}</span>}
      </NavLink>
    );
  }

  const Icon = iconMap[item.children?.[0]?.icon || "LayoutDashboard"];

  return (
    <div className="mb-1">
      <button
        onClick={toggleOpen}
        className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl transition-all duration-200 mx-2 ${
          isChildActive
            ? "bg-primary/10 text-primary"
            : "text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
        } ${isCollapsed ? "justify-center" : ""}`}
        title={isCollapsed ? item.title : undefined}
      >
        <div className={`flex items-center gap-3 ${isCollapsed ? "justify-center w-full" : ""}`}>
          {Icon && <Icon className="w-5 h-5 shrink-0" />}
          {!isCollapsed && <span className="text-sm font-medium">{item.title}</span>}
        </div>
        {!isCollapsed && (
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-4 h-4" />
          </motion.div>
        )}
      </button>

      {!isCollapsed && (
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden ml-6 pl-2 border-l border-border"
            >
              <div className="py-1 space-y-1">
                {item.children?.map((child) => {
                  const ChildIcon = iconMap[child.icon];
                  return (
                    <NavLink
                      key={child.href}
                      to={child.href}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-200 ${
                          isActive
                            ? "bg-primary/10 text-primary font-medium"
                            : "text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
                        }`
                      }
                    >
                      {ChildIcon && <ChildIcon className="w-4 h-4" />}
                      <span className="text-sm">{child.title}</span>
                    </NavLink>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
};

interface TeacherSidebarProps {
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

const TeacherSidebar = ({ isCollapsed = false, onToggleCollapse }: TeacherSidebarProps) => {
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>(() => {
    const initialState: Record<string, boolean> = {};
    teacherSidebarItems.forEach((item, index) => {
      if ("children" in item) {
        initialState[index] = false;
      }
    });
    return initialState;
  });

  const handleLogout = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const response = await useAuthStore.getState().logout();
    if (response.success) {
      // navigate('/auth/login');
    } else {
      // Handle logout error (e.g., show a toast notification)
      console.error(response.message);
    }
  };

  const toggleMenu = (index: number) => {
    setOpenMenus((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <aside
      className={`h-screen bg-surface border-r border-border flex flex-col transition-all duration-300 ${
        isCollapsed ? 'w-20' : 'w-72'
      }`}
    >
      {/* Sidebar Header */}
      <div className={`shrink-0 p-6 border-b border-border flex items-center justify-between ${isCollapsed ? 'flex-col gap-4' : ''}`}>
        {!isCollapsed ? (
          <>
            <div>
              <h2 className="text-xl font-bold text-primary">Teacher Portal</h2>
              <p className="text-xs text-text-secondary mt-1">
                School Management System
              </p>
            </div>
            <button
              onClick={onToggleCollapse}
              className="p-1.5 rounded-lg hover:bg-surface-secondary transition-colors"
              aria-label="Collapse sidebar"
            >
              <ChevronLeft className="w-4 h-4 text-text-secondary" />
            </button>
          </>
        ) : (
          <>
            <h2 className="text-xl font-bold text-primary">TP</h2>
            <button
              onClick={onToggleCollapse}
              className="p-1.5 rounded-lg hover:bg-surface-secondary transition-colors"
              aria-label="Expand sidebar"
            >
              <ChevronRight className="w-4 h-4 text-text-secondary" />
            </button>
          </>
        )}
      </div>

      {/* Navigation - Scrollable Area */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 custom-scrollbar">
        {teacherSidebarItems.map((item, index) => (
          <SidebarItem
            key={item.title}
            item={item}
            isOpen={openMenus[index] || false}
            toggleOpen={() => toggleMenu(index)}
            isCollapsed={isCollapsed}
          />
        ))}
      </nav>

      {/* User Profile & Footer */}
      <div className="shrink-0 border-t border-border bg-surface">
        {/* Footer Actions */}
        <div className="p-4">
          <button
            className={`w-full flex cursor-pointer items-center gap-3 px-4 py-2.5 rounded-xl text-text-secondary hover:bg-surface-secondary hover:text-text-primary transition-all duration-200 ${isCollapsed ? 'justify-center' : ''}`}
            title={isCollapsed ? "Account Settings" : undefined}
          >
            <Settings className="w-5 h-5 shrink-0" />
            {!isCollapsed && <span className="text-sm font-medium">Account Settings</span>}
          </button>
          <button
            onClick={handleLogout}
            className={`w-full flex cursor-pointer items-center gap-3 px-4 py-2.5 rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all duration-200 mt-1 ${isCollapsed ? 'justify-center' : ''}`}
            title={isCollapsed ? "Logout" : undefined}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {!isCollapsed && <span className="text-sm font-medium">Logout</span>}
          </button>

          {/* Version Info */}
          {!isCollapsed && (
            <div className="text-center mt-4 pt-4 border-t border-border">
              <p className="text-xs text-text-secondary">© 2024 Teacher Portal</p>
              <p className="text-xs text-text-secondary mt-1">Version 1.0.0</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

export default TeacherSidebar;