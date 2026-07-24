// SessionTerms.tsx (updated)
import React, { useEffect, useState } from "react";
import MainLayout from "../Layout/MainLayout";
import {
  useSessionTermsStore,
  type TermInterface,
} from "../store/sessionTermsStore";
import TermModal from "../components/modal/TermModal";
import ActivateTermModal from "../components/modal/ActivateTermModal";

import {
  Plus,
  Edit,
  Trash2,
  Calendar,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Loader2,
  CalendarRange,
  PlayCircle,
  StopCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import toast from "react-hot-toast";

import { useSessionStore } from "../store/sessionStore";
import ConfirmModal from "../components/modal/Confirm";

const SessionTerms = () => {
  const {
    terms,
    fetchTerms,
    createTerm,
    updateTerm,
    deleteTerm,
    activateTerm,
  } = useSessionTermsStore();
  const { sessions, fetchSessions } = useSessionStore();

  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSessionId, setSelectedSessionId] = useState<string>("all");
  const [sortField, setSortField] = useState<keyof TermInterface>("name");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [isActivateModalOpen, setIsActivateModalOpen] = useState(false);
  const [selectedTerm, setSelectedTerm] = useState<TermInterface | null>(null);
  const [idempotencyKey, setIdempotencyKeyState] = useState<string>("");
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTerm, setEditingTerm] = useState<TermInterface | null>(null);
  const [DeactivateModalOpen, setDeactivateModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    academicSessionId: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchTerms(), fetchSessions()]);
      } catch {
        toast.error("Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [fetchTerms, fetchSessions]);

  const handleAddTerm = () => {
    setEditingTerm(null);
    setFormData({ name: "", academicSessionId: "" });
    setIsModalOpen(true);
  };

  const handleEditTerm = (term: TermInterface) => {
    setEditingTerm(term);
    setFormData({
      name: term.name,
      academicSessionId: term.academicYearId,
    });
    setIsModalOpen(true);
  };

  const handleEndTerm = async (term: TermInterface) => {
    setDeactivateModalOpen(true);
    setSelectedTerm(term);
  };
  const handleDeleteTerm = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this term? This action cannot be undone.",
    );
    if (!confirmed) return;

    const response = await deleteTerm(id);
    if (response.success) {
      toast.success(response.message);
    }
  };

  const handleActivateClick = (term: TermInterface) => {
    setSelectedTerm(term);
    setIsActivateModalOpen(true);
  };

  const handleConfirmActivate = async () => {
    if (selectedTerm) {
      const response = await activateTerm(selectedTerm.id);
      if (response.success) {
        toast.success(response.message);
        setIsActivateModalOpen(false);
        setSelectedTerm(null);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Please enter a term name");
      return;
    }

    if (!formData.academicSessionId) {
      toast.error("Please select an academic session");
      return;
    }

    setSubmitting(true);

    if (editingTerm) {
      const response = await updateTerm(editingTerm.id, formData);
      if (response.success) {
        toast.success("Term updated successfully");
        setIsModalOpen(false);
        setFormData({ name: "", academicSessionId: "" });
      }
    } else {
      const response = await createTerm(formData, idempotencyKey);
      if (response.success) {
        toast.success("Term created successfully");
        setIsModalOpen(false);
        setFormData({ name: "", academicSessionId: "" });
      }
    }

    setSubmitting(false);
  };

  const handleSort = (field: keyof TermInterface) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Filter terms by session
  const filteredTerms = terms.filter((term) => {
    const matchesSearch = term.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesSession =
      selectedSessionId === "all" ||
      term.academicSession.id === selectedSessionId;
    return matchesSearch && matchesSession;
  });

  // Sort terms
  const sortedTerms = [...filteredTerms].sort((a, b) => {
    const aVal = a[sortField];
    const bVal = b[sortField];

    if (typeof aVal === "string" && typeof bVal === "string") {
      return sortDirection === "asc"
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }

    if (sortField === "createdAt") {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortDirection === "asc" ? dateA - dateB : dateB - dateA;
    }

    return 0;
  });

  // Get active term
  const activeTerm = terms.find((term) => term.isCurrent);

  // Get session name by ID
  const getSessionName = (sessionId: string) => {
    const session = sessions.find((s) => s.id === sessionId);
    return session?.name || "Unknown Session";
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-text-primary mb-2">
              Loading Terms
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
              Academic Terms
            </h1>
            <p className="text-text-secondary mt-1">
              Manage school academic terms for each session
            </p>
            {activeTerm && (
              <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/15 text-green-700 dark:text-green-400 border border-green-500/30 text-sm">
                <CheckCircle className="w-3 h-3" />
                Current Active Term: {activeTerm.name.replace("_", " ")} (
                {activeTerm.academicSession?.name})
              </div>
            )}
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAddTerm}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            Add Term
          </motion.button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-96">
            <input
              type="text"
              placeholder="Search terms..."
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

          <div className="flex gap-4 items-center">
            <select
              value={selectedSessionId}
              onChange={(e) => setSelectedSessionId(e.target.value)}
              className="px-4 py-2 rounded-xl bg-surface border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">All Sessions</option>
              {sessions.map((session) => (
                <option key={session.id} value={session.id}>
                  {session.name}
                </option>
              ))}
            </select>

            <div className="text-sm text-text-secondary">
              Total: {sortedTerms.length} terms
            </div>
          </div>
        </div>

        {/* Terms Table */}
        <div className="bg-surface rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-surface-secondary border-b border-border">
                <tr>
                  <th
                    onClick={() => handleSort("name")}
                    className="px-6 py-3 text-left text-xs font-semibold text-text-primary uppercase tracking-wider cursor-pointer hover:text-primary transition-colors"
                  >
                    <div className="flex items-center gap-1">
                      Term Name
                      {sortField === "name" &&
                        (sortDirection === "asc" ? (
                          <ChevronUp className="w-3 h-3" />
                        ) : (
                          <ChevronDown className="w-3 h-3" />
                        ))}
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                    Academic Session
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
                  {sortedTerms.map((term) => (
                    <motion.tr
                      key={term.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className={`hover:bg-surface-secondary transition-colors ${
                        term.isCurrent ? "bg-primary/5" : ""
                      }`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Calendar
                            className={`w-4 h-4 ${term.isCurrent ? "text-primary" : "text-text-secondary"}`}
                          />
                          <span
                            className={`text-sm font-medium ${term.isCurrent ? "text-primary" : "text-text-primary"}`}
                          >
                            {term.name.replace("_", " ")}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-primary/10 text-primary text-xs font-medium">
                          <CalendarRange className="w-3 h-3" />
                          {getSessionName(term.academicSession.id)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                            term.isCurrent
                              ? "bg-green-500/15 text-green-700 dark:text-green-400 border border-green-500/30"
                              : "bg-gray-500/10 text-gray-600 dark:text-gray-400 border border-gray-500/20"
                          }`}
                        >
                          {term.isCurrent ? "Current" : "Not Current"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-text-secondary hidden md:table-cell">
                        {new Date(term.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {!term.isCurrent ? (
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleActivateClick(term)}
                              className="p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer transition-colors"
                              title="Activate Term"
                            >
                              <PlayCircle className="w-4 h-4" />
                            </motion.button>
                          ) : (
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleEndTerm(term)}
                              className="p-1.5 rounded-lg bg-primary/10 text-red-600 cursor-pointer hover:bg-primary/20 transition-colors"
                              title="End term"
                            >
                              <StopCircle className="w-4 h-4" />
                            </motion.button>
                          )}
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleEditTerm(term)}
                            className="p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleDeleteTerm(term.id)}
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
          {sortedTerms.length === 0 && (
            <div className="text-center py-12">
              <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-surface-secondary flex items-center justify-center">
                <Calendar className="w-12 h-12 text-text-secondary" />
              </div>
              <h3 className="text-lg font-semibold text-text-primary mb-2">
                No Terms Found
              </h3>
              <p className="text-text-secondary mb-4">
                {searchTerm || selectedSessionId !== "all"
                  ? "No terms match your search criteria"
                  : "Get started by creating your first academic term"}
              </p>
              {!searchTerm && selectedSessionId === "all" && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddTerm}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all"
                >
                  <Plus className="w-4 h-4" />
                  Add Term
                </motion.button>
              )}
            </div>
          )}
        </div>

        {/* Modals */}
        <TermModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleSubmit}
          editingTerm={editingTerm}
          formData={formData}
          onFormDataChange={setFormData}
          submitting={submitting}
          setIdempotencyKey={setIdempotencyKeyState}
        />

        <ActivateTermModal
          isOpen={isActivateModalOpen}
          onClose={() => {
            setIsActivateModalOpen(false);
            setSelectedTerm(null);
          }}
          onConfirm={handleConfirmActivate}
          selectedTerm={selectedTerm}
          activeTerm={activeTerm}
        />
        <ConfirmModal
          isOpen={DeactivateModalOpen}
          onClose={() => setDeactivateModalOpen(false)}
          action="deactivate"
          onConfirm={async () => {
            if (selectedTerm) {
               await handleEndTerm(selectedTerm);
            }
          }}
          title="End Term"
          message={`Are you sure you want to end the term "${selectedTerm?.name.replace(
            "_",
            " ",
          )}"? This action cannot be undone.`}
        />
      </div>
    </MainLayout>
  );
};

export default SessionTerms;
