import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  FileText,
  CreditCard,
  User,
  LogOut,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useAuthStore } from '../store/authStore';

export const studentSidebarItems = [
  {
    title: "Dashboard",
    href: "/student/dashboard",
    icon: "LayoutDashboard",
  },
  {
    title: "My Courses",
    href: "/student/courses",
    icon: "BookOpen",
  },
  {
    title: "My Results",
    href: "/student/results",
    icon: "GraduationCap",
  },
  {
    title: "Assignments",
    href: "/student/assignments",
    icon: "FileText",
  },
  {
    title: "Pay Fees",
    href: "/student/fees",
    icon: "CreditCard",
  },
  {
    title: "Profile",
    href: "/student/profile",
    icon: "User",
  },
];

// Icon mapping
const iconMap: Record<string, React.ElementType> = {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  FileText,
  CreditCard,
  User,
};

interface SidebarItemProps {
  item: (typeof studentSidebarItems)[0];
  isCollapsed: boolean;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ item, isCollapsed }) => {
  const location = useLocation();
  const Icon = iconMap[item.icon || "LayoutDashboard"];
  const isActive = location.pathname === item.href;

  return (
    <NavLink
      to={item.href || "#"}
      className={({ isActive }) =>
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
};

interface StudentSidebarProps {
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

const StudentSidebar = ({ isCollapsed = false, onToggleCollapse }: StudentSidebarProps) => {
  const handleLogout = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const response = await useAuthStore.getState().logout();
    if (response.success) {
      // navigate('/auth/login');
    } else {
      console.error(response.message);
    }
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
              <h2 className="text-xl font-bold text-primary">Student Portal</h2>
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
            <h2 className="text-xl font-bold text-primary">SP</h2>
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
        {studentSidebarItems.map((item, index) => (
          <SidebarItem
            key={item.title}
            item={item}
            isCollapsed={isCollapsed}
          />
        ))}
      </nav>

      {/* User Profile & Footer */}
      <div className="shrink-0 border-t border-border bg-surface">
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

          {!isCollapsed && (
            <div className="text-center mt-4 pt-4 border-t border-border">
              <p className="text-xs text-text-secondary">© 2024 Student Portal</p>
              <p className="text-xs text-text-secondary mt-1">Version 1.0.0</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

export default StudentSidebar;