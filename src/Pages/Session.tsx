// Session.tsx (updated)
import React, { useEffect, useState } from "react";
import MainLayout from "../Layout/MainLayout";
import type { SessionInterface } from "../interface/session";

import {
  Plus,
  Edit,
  Trash2,
  Calendar,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  PlayCircle,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import toast from "react-hot-toast";
import { useSessionStore } from "../store/sessionStore";
import { formatDate } from "date-fns";
import SessionModal from "../components/modal/SessionModal";
import ActivateSessionModal from "../components/modal/ActivateSessionModal";
import ConfirmModal from "../components/modal/Confirm";

const Session = () => {
  const {
    sessions,
    fetchSessions,
    createSession,
    updateSession,
    activateSession,
    deleteSession,
  } = useSessionStore();

  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState<boolean>(false);
  const [isActivateModalOpen, setIsActivateModalOpen] = useState(false);
  const [selectedSession, setSelectedSession] =
    useState<SessionInterface | null>(null);
  const [itemToDelete, setItemToDelete] = useState<SessionInterface | null>(
    null,
  );
  const [editingSession, setEditingSession] = useState<SessionInterface | null>(
    null,
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<keyof SessionInterface>("name");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [formData, setFormData] = useState({
    name: "",
    startDate: "",
    endDate: "",
  });
  const [idempotencyKey, setIdempotencyKey] = useState("");

  useEffect(() => {
    const handleFetch = async () => {
      setLoading(true);
      await fetchSessions();
      setLoading(false);
    };
    handleFetch();
  }, [fetchSessions]);

  const handleAddSession = () => {
    setEditingSession(null);
    setFormData({ name: "", startDate: "", endDate: "" });
    setIsModalOpen(true);
  };

  const handleEditSession = (session: SessionInterface) => {
    setEditingSession(session);
    setFormData({
      name: session.name,
      startDate: session.startDate,
      endDate: session.endDate,
    });
    setIsModalOpen(true);
  };
  const setDelete = (item: SessionInterface) => {
    setItemToDelete(item);
    setIsConfirmModalOpen(true);
  };
  const handleDeleteSession = async () => {
    if (!itemToDelete) return;
    const response = await deleteSession(itemToDelete.id);
    if (response.success) {
      toast.success(response.message);
    } else {
      toast.error(`Failed to delete session: ${response.message}`);
    }
  };

  const handleActivateClick = (session: SessionInterface) => {
    setSelectedSession(session);
    setIsActivateModalOpen(true);
  };

  const handleConfirmActivate = async () => {
    if (selectedSession) {
      const response = await activateSession(selectedSession.id);
      if (response.success) {
        toast.success(
          `${selectedSession.name} has been activated as the current session`,
        );
        setIsActivateModalOpen(false);
        setSelectedSession(null);
      } else {
        toast.error(response.message);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Please enter a session name");
      return;
    }

    if (!formData.startDate) {
      toast.error("Please select a start date");
      return;
    }

    if (!formData.endDate) {
      toast.error("Please select an end date");
      return;
    }

    if (new Date(formData.startDate) >= new Date(formData.endDate)) {
      toast.error("End date must be after start date");
      return;
    }

    if (editingSession) {
      const response = await updateSession(editingSession.id, formData);
      if (response.success) {
        setIsModalOpen(false);
        setFormData({ name: "", startDate: "", endDate: "" });
      }
    } else {
      const newSession: SessionInterface = {
        id: (sessions.length + 1).toString(),
        name: formData.name,
        startDate: formData.startDate,
        endDate: formData.endDate,
        createdAt: new Date().toISOString().split("T")[0],
        updatedAt: new Date().toISOString().split("T")[0],
        isCurrent: false,
      };
      const response = await createSession(newSession, idempotencyKey);
      if (response.success) {
        setIsModalOpen(false);
        setFormData({ name: "", startDate: "", endDate: "" });
      }
    }
  };

  const handleSort = (field: keyof SessionInterface) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const filteredSessions = sessions.filter(
    (session) =>
      session.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.id.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const sortedSessions = [...filteredSessions].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];

    if (typeof aVal === "string" && typeof bVal === "string") {
      return sortDirection === "asc"
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }

    if (typeof aVal === "boolean" && typeof bVal === "boolean") {
      return sortDirection === "asc"
        ? aVal === bVal
          ? 0
          : aVal
            ? 1
            : -1
        : aVal === bVal
          ? 0
          : aVal
            ? -1
            : 1;
    }

    return 0;
  });

  const currentSession = sessions.find((s) => s.isCurrent);

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-text-primary mb-2">
              Loading Sessions
            </h2>
            <p className="text-text-secondary">
              Please wait while we fetch your data...
            </p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-text-primary">
              Academic Sessions
            </h1>
            <p className="text-text-secondary mt-1">
              Manage school academic sessions and terms
            </p>
            {currentSession && (
              <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/15 text-green-700 dark:text-green-400 border border-green-500/30 text-sm">
                <CheckCircle className="w-3 h-3" />
                Current Active Session: {currentSession.name}
              </div>
            )}
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAddSession}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            Add New Session
          </motion.button>
        </div>

        {/* Search Bar */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-96">
            <input
              type="text"
              placeholder="Search sessions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 pl-10 rounded-xl bg-surface border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <svg
              className="absolute left-3 top-2.5 w-4 h-4 text-text-secondary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <div className="text-sm text-text-secondary">
            Total: {sortedSessions.length} sessions
          </div>
        </div>

        {/* Sessions Table */}
        <div className="bg-surface rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-surface-secondary border-b border-border">
                <tr>
                  <th
                    onClick={() => handleSort("id")}
                    className="px-6 py-3 text-left text-xs font-semibold text-text-primary uppercase tracking-wider cursor-pointer hover:text-primary transition-colors"
                  >
                    <div className="flex items-center gap-1">
                      S/N
                      {sortField === "id" &&
                        (sortDirection === "asc" ? (
                          <ChevronUp className="w-3 h-3" />
                        ) : (
                          <ChevronDown className="w-3 h-3" />
                        ))}
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort("name")}
                    className="px-6 py-3 text-left text-xs font-semibold text-text-primary uppercase tracking-wider cursor-pointer hover:text-primary transition-colors"
                  >
                    <div className="flex items-center gap-1">
                      Session Name
                      {sortField === "name" &&
                        (sortDirection === "asc" ? (
                          <ChevronUp className="w-3 h-3" />
                        ) : (
                          <ChevronDown className="w-3 h-3" />
                        ))}
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                    Status
                  </th>
                  <th
                    onClick={() => handleSort("createdAt")}
                    className="px-6 py-3 text-left text-xs font-semibold text-text-primary uppercase tracking-wider cursor-pointer hover:text-primary transition-colors hidden md:table-cell"
                  >
                    <div className="flex items-center gap-1">
                      Created
                      {sortField === "createdAt" &&
                        (sortDirection === "asc" ? (
                          <ChevronUp className="w-3 h-3" />
                        ) : (
                          <ChevronDown className="w-3 h-3" />
                        ))}
                    </div>
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-text-primary uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <AnimatePresence mode="wait">
                  {sortedSessions.map((session, index) => (
                    <motion.tr
                      key={session.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className={`hover:bg-surface-secondary transition-colors ${
                        session.isCurrent ? "bg-primary/5" : ""
                      }`}
                    >
                      <td className="px-6 py-4 text-sm text-text-secondary">
                        {index + 1}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Calendar
                            className={`w-4 h-4 ${session.isCurrent ? "text-primary" : "text-text-secondary"}`}
                          />
                          <span className="text-sm font-medium text-text-primary">
                            {session.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-text-primary">
                          {formatDate(session.startDate, "MMM dd, yyyy")} -{" "}
                          {formatDate(session.endDate, "MMM dd, yyyy")}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                            session.isCurrent
                              ? "bg-green-500/15 text-green-700 dark:text-green-400 border border-green-500/30"
                              : "bg-gray-500/10 text-gray-600 dark:text-gray-400 border border-gray-500/20"
                          }`}
                        >
                          {session.isCurrent ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-text-secondary hidden md:table-cell">
                        {formatDate(session.createdAt, "MMM dd, yyyy")}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {!session.isCurrent && (
                            <>
                              <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleActivateClick(session)}
                                className="p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                                title="Activate Session"
                              >
                                <PlayCircle className="w-4 h-4" />
                              </motion.button>
                              <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleEditSession(session)}
                                className="p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                                title="Edit"
                              >
                                <Edit className="w-4 h-4" />
                              </motion.button>
                            </>
                          )}
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setDelete(session)}
                            className="p-1.5 rounded-lg bg-red-500/10 text-red-600 hover:bg-red-500/20 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          {/* Empty State */}
          {sortedSessions.length === 0 && (
            <div className="text-center py-12">
              <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-surface-secondary flex items-center justify-center">
                <Calendar className="w-12 h-12 text-text-secondary" />
              </div>
              <h3 className="text-lg font-semibold text-text-primary mb-2">
                No Sessions Found
              </h3>
              <p className="text-text-secondary mb-4">
                {searchTerm
                  ? "No sessions match your search criteria"
                  : "Get started by creating your first academic session"}
              </p>
              {!searchTerm && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddSession}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all"
                >
                  <Plus className="w-4 h-4" />
                  Add New Session
                </motion.button>
              )}
            </div>
          )}
        </div>

        {/* Modals */}
        <SessionModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleSubmit}
          editingSession={editingSession}
          formData={formData}
          onFormDataChange={setFormData}
          setIdempotencyKey={setIdempotencyKey}
        />

        <ActivateSessionModal
          isOpen={isActivateModalOpen}
          onClose={() => {
            setIsActivateModalOpen(false);
            setSelectedSession(null);
          }}
          onConfirm={handleConfirmActivate}
          selectedSession={selectedSession}
          currentSession={currentSession}
        />
        <ConfirmModal
          isOpen={isConfirmModalOpen}
          onClose={() => {
            setIsConfirmModalOpen(false);
            setItemToDelete(null);
          }}
          onConfirm={handleDeleteSession}
          action="delete"
          itemName={itemToDelete ? `${itemToDelete.name} Session` : undefined}
        />
      </div>
    </MainLayout>
  );
};

export default Session;
