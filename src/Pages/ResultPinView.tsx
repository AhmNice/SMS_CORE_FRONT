import React, { useState, useEffect } from "react";
import MainLayout from "../Layout/MainLayout";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  Loader2,
  Eye,
  XCircle,
  CheckCircle,
  Clock,
  Calendar,
  Hash,
  User,
  RefreshCw,
  Filter,
  ChevronDown,
  ChevronUp,
  BookOpen,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import toast from "react-hot-toast";
import { useResultPinStore } from "../store/resultPinStore";
import { useSessionStore } from "../store/sessionStore";
import { useSessionTermsStore } from "../store/sessionTermsStore";
import ViewPinDetails from "../components/modal/ViewPinDetails";

export interface ResultPin {
  id: string;
  resultPinBatchId: string;
  serialNumber: string;
  isUsed: boolean;
  studentId: string | null;
  usedBy: { fullName: string; admissionNumber: string } | null;
  academicSession: string;
  term: string;
  maxUsages: number;
  usageCount: number;
  isActive: boolean;
  usedAt: Date | null;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
  resultBatchId: string | null;
}

const ResultPinView = () => {
  const navigate = useNavigate();
  const {
    fetchResultPins,

    reviewPinActiveStatus,
  } = useResultPinStore();
  const { sessions, fetchSessions } = useSessionStore();
  const { fetchSessionTerm } = useSessionTermsStore();

  const [pins, setPins] = useState<ResultPin[]>([]);
  const [displayingPins, setDisplayingPins] = useState<ResultPin[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState<boolean>(false);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  // Session and Term filters
  const [selectedSessionId, setSelectedSessionId] = useState<string>("");
  const [selectedTermId, setSelectedTermId] = useState<string>("");
  const [terms, setTerms] = useState<any[]>([]);
  const [loadingTerms, setLoadingTerms] = useState<boolean>(false);

  const handleViewDetails = (pinId: string) => {
    setShowDetailsModal(true);
    setSelectedPinId(pinId);
  };

  // Fetch sessions on mount
  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // Fetch terms when session changes
  useEffect(() => {
    if (selectedSessionId) {
      const loadTerms = async () => {
        setLoadingTerms(true);
        try {
          const response = await fetchSessionTerm(selectedSessionId);
          if (response.success) {
            setTerms(response.data);
          }
        } catch (error) {
          console.error("Error fetching terms:", error);
        } finally {
          setLoadingTerms(false);
        }
      };
      loadTerms();
      setSelectedTermId("");
    } else {
      setTerms([]);
      setSelectedTermId("");
    }
  }, [selectedSessionId, fetchSessionTerm]);

  // Fetch pins when session or term changes
  useEffect(() => {
    fetchPins();
  }, [selectedSessionId, selectedTermId]);

  const fetchPins = async () => {
    setLoading(true);
    try {
      const response = await fetchResultPins({
        academicSessionId: selectedSessionId || undefined,
        termId: selectedTermId || undefined,
      });
      if (response.success) {
        setPins(response.data);
        setDisplayingPins(response.data);
      }
    } catch (error) {
      console.error("Error fetching PINs:", error);
      toast.error("An error occurred while fetching PINs");
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivate = async (pinId: string) => {
    setActionLoading(pinId);
    try {
      const response = await reviewPinActiveStatus({
        pinId,
        action: "DEACTIVATE",
      });
      if (response.success) {
        toast.success("PIN deactivated successfully");
        await fetchPins();
      } else {
        toast.error(response.message || "Failed to deactivate PIN");
      }
    } catch (error) {
      console.error("Error deactivating PIN:", error);
      toast.error("An error occurred");
    } finally {
      setActionLoading(null);
    }
  };

  const handleReactivate = async (pinId: string) => {
    setActionLoading(pinId);
    try {
      const response = await reviewPinActiveStatus({
        pinId,
        action: "ACTIVATE",
      });
      if (response.success) {
        toast.success("PIN reactivated successfully");
        await fetchPins();
      } else {
        toast.error(response.message || "Failed to reactivate PIN");
      }
    } catch (error) {
      console.error("Error reactivating PIN:", error);
      toast.error("An error occurred");
    } finally {
      setActionLoading(null);
    }
  };

  // Filter pins based on search and status
  useEffect(() => {
    let filtered = [...pins];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter((pin) =>
        pin.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    // Apply status filter
    if (statusFilter === "active") {
      filtered = filtered.filter((pin) => pin.isActive && !pin.isUsed);
    } else if (statusFilter === "used") {
      filtered = filtered.filter((pin) => pin.isUsed);
    } else if (statusFilter === "inactive") {
      filtered = filtered.filter((pin) => !pin.isActive);
    } else if (statusFilter === "expired") {
      filtered = filtered.filter((pin) => new Date(pin.expiresAt) < new Date());
    }

    setDisplayingPins(filtered);
  }, [searchTerm, statusFilter, pins]);

  const getStatusBadge = (pin: ResultPin) => {
    const isExpired = new Date(pin.expiresAt) < new Date();

    if (!pin.isActive) {
      return {
        text: "Inactive",
        color: "text-gray-500",
        bgColor: "bg-gray-500/10",
        icon: XCircle,
      };
    }
    if (pin.isUsed) {
      return {
        text: "Used",
        color: "text-blue-500",
        bgColor: "bg-blue-500/10",
        icon: CheckCircle,
      };
    }
    if (isExpired) {
      return {
        text: "Expired",
        color: "text-red-500",
        bgColor: "bg-red-500/10",
        icon: Clock,
      };
    }
    return {
      text: "Active",
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      icon: CheckCircle,
    };
  };

  const stats = {
    total: pins.length,
    active: pins.filter(
      (p) => p.isActive && !p.isUsed && new Date(p.expiresAt) >= new Date(),
    ).length,
    used: pins.filter((p) => p.isUsed).length,
    expired: pins.filter((p) => new Date(p.expiresAt) < new Date()).length,
    inactive: pins.filter((p) => !p.isActive).length,
  };

  const selectedSession = sessions.find((s) => s.id === selectedSessionId);
  const selectedTerm = terms.find((t) => t.id === selectedTermId);

  return (
    <MainLayout>
      <div className="p-4 md:p-6 space-y-5">
        {/* Header */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-1.5 rounded-lg bg-surface-secondary hover:bg-surface transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-text-primary" />
          </button>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-text-primary">
              Result PINs
            </h1>
            <p className="text-text-secondary text-sm mt-0.5">
              View and manage result access PINs by session and term
            </p>
          </div>
        </div>

        {/* Session and Term Filters */}
        <div className="bg-surface rounded-xl border border-border p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Session Select */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">
                Academic Session
              </label>
              <select
                value={selectedSessionId}
                onChange={(e) => setSelectedSessionId(e.target.value)}
                className="w-full px-3 py-1.5 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
              >
                <option value="">All Sessions</option>
                {sessions.map((session) => (
                  <option key={session.id} value={session.id}>
                    {session.name} {session.isCurrent && "(Current)"}
                  </option>
                ))}
              </select>
            </div>

            {/* Term Select */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">
                Term
              </label>
              <select
                value={selectedTermId}
                onChange={(e) => setSelectedTermId(e.target.value)}
                disabled={!selectedSessionId || loadingTerms}
                className="w-full px-3 py-1.5 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <option value="">All Terms</option>
                {terms.map((term) => (
                  <option key={term.id} value={term.id}>
                    {term.name.replace(/_/g, " ")}{" "}
                    {term.isCurrent && "(Current)"}
                  </option>
                ))}
              </select>
              {loadingTerms && (
                <div className="mt-1 text-xs text-text-secondary flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Loading terms...
                </div>
              )}
            </div>
          </div>

          {/* Selection Summary */}
          {(selectedSessionId || selectedTermId) && (
            <div className="mt-3 pt-3 border-t border-border">
              <div className="flex items-center gap-3 text-xs text-text-secondary flex-wrap">
                {selectedSessionId && (
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      Session:{" "}
                      <span className="text-text-primary font-medium">
                        {selectedSession?.name || "All"}
                      </span>
                    </span>
                  </div>
                )}
                {selectedTermId && (
                  <div className="flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>
                      Term:{" "}
                      <span className="text-text-primary font-medium">
                        {selectedTerm?.name?.replace(/_/g, " ") || "All"}
                      </span>
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Stats Cards */}
        {!loading && pins.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="bg-surface-secondary rounded-lg p-3 border border-border">
              <p className="text-xs text-text-secondary">Total PINs</p>
              <p className="text-xl font-bold text-text-primary">
                {stats.total}
              </p>
            </div>
            <div className="bg-surface-secondary rounded-lg p-3 border border-border">
              <p className="text-xs text-text-secondary">Active</p>
              <p className="text-xl font-bold text-green-500">{stats.active}</p>
            </div>
            <div className="bg-surface-secondary rounded-lg p-3 border border-border">
              <p className="text-xs text-text-secondary">Used</p>
              <p className="text-xl font-bold text-blue-500">{stats.used}</p>
            </div>
            <div className="bg-surface-secondary rounded-lg p-3 border border-border">
              <p className="text-xs text-text-secondary">Expired</p>
              <p className="text-xl font-bold text-red-500">{stats.expired}</p>
            </div>
            <div className="bg-surface-secondary rounded-lg p-3 border border-border">
              <p className="text-xs text-text-secondary">Inactive</p>
              <p className="text-xl font-bold text-gray-500">
                {stats.inactive}
              </p>
            </div>
          </div>
        )}

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by serial number..."
              className="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-text-primary hover:bg-surface-secondary transition-colors text-sm"
          >
            <Filter className="w-4 h-4" />
            Filter
            {showFilters ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
          <button
            onClick={fetchPins}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-text-primary hover:bg-surface-secondary transition-colors text-sm"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {/* Filter Options */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap gap-2 p-3 bg-surface-secondary rounded-lg border border-border">
                <button
                  onClick={() => setStatusFilter("all")}
                  className={`px-3 py-1 rounded-lg text-xs transition-colors ${
                    statusFilter === "all"
                      ? "bg-primary text-white"
                      : "bg-surface text-text-secondary hover:bg-surface"
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setStatusFilter("active")}
                  className={`px-3 py-1 rounded-lg text-xs transition-colors ${
                    statusFilter === "active"
                      ? "bg-primary text-white"
                      : "bg-surface text-text-secondary hover:bg-surface"
                  }`}
                >
                  Active
                </button>
                <button
                  onClick={() => setStatusFilter("used")}
                  className={`px-3 py-1 rounded-lg text-xs transition-colors ${
                    statusFilter === "used"
                      ? "bg-primary text-white"
                      : "bg-surface text-text-secondary hover:bg-surface"
                  }`}
                >
                  Used
                </button>
                <button
                  onClick={() => setStatusFilter("expired")}
                  className={`px-3 py-1 rounded-lg text-xs transition-colors ${
                    statusFilter === "expired"
                      ? "bg-primary text-white"
                      : "bg-surface text-text-secondary hover:bg-surface"
                  }`}
                >
                  Expired
                </button>
                <button
                  onClick={() => setStatusFilter("inactive")}
                  className={`px-3 py-1 rounded-lg text-xs transition-colors ${
                    statusFilter === "inactive"
                      ? "bg-primary text-white"
                      : "bg-surface text-text-secondary hover:bg-surface"
                  }`}
                >
                  Inactive
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb-3" />
              <p className="text-text-secondary">Loading PINs...</p>
            </div>
          </div>
        )}

        {/* PINs Table */}
        {!loading && (
          <div className="bg-surface rounded-xl border border-border overflow-hidden">
            {displayingPins.length === 0 ? (
              <div className="text-center py-12">
                <Hash className="w-12 h-12 text-text-tertiary mx-auto mb-3" />
                <p className="text-text-secondary">No PINs found</p>
                {(selectedSessionId || selectedTermId) && (
                  <button
                    onClick={() => {
                      setSelectedSessionId("");
                      setSelectedTermId("");
                    }}
                    className="mt-2 text-sm text-primary hover:underline"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-surface-secondary border-b border-border">
                      <th className="px-3 py-2 text-left text-xs font-semibold text-text-primary">
                        Serial No.
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-text-primary">
                        Status
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-text-primary">
                        Student
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-text-primary">
                        Usage
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-text-primary">
                        Expires
                      </th>
                      <th className="px-3 py-2 text-center text-xs font-semibold text-text-primary">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {displayingPins.map((pin) => {
                      const status = getStatusBadge(pin);
                      const StatusIcon = status.icon;
                      const isExpired = new Date(pin.expiresAt) < new Date();

                      return (
                        <tr
                          key={pin.id}
                          className="hover:bg-surface-secondary transition-colors"
                        >
                          <td className="px-3 py-2">
                            <code className="text-sm font-mono text-text-primary">
                              {pin.serialNumber}
                            </code>
                          </td>
                          <td className="px-3 py-2">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${status.bgColor} ${status.color}`}
                            >
                              <StatusIcon className="w-3 h-3" />
                              {status.text}
                            </span>
                          </td>
                          <td className="px-3 py-2">
                            {pin.usedBy ? (
                              <div className="flex items-center gap-1">
                                <User className="w-3 h-3 text-text-secondary" />
                                <span className="text-xs text-text-secondary">
                                  {pin.usedBy.fullName} |{" "}
                                  {pin.usedBy.admissionNumber}
                                </span>
                              </div>
                            ) : (
                              <span className="text-xs text-text-secondary">
                                —
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2">
                            <span className="text-xs text-text-secondary">
                              {pin.usageCount} / {pin.maxUsages}
                            </span>
                          </td>
                          <td className="px-3 py-2">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-text-secondary" />
                              <span
                                className={`text-xs ${isExpired ? "text-red-500" : "text-text-secondary"}`}
                              >
                                {new Date(pin.expiresAt).toLocaleDateString()}
                              </span>
                            </div>
                          </td>
                          <td className="px-3 py-2 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                onClick={() => handleViewDetails(pin.id)}
                                className="p-1 rounded hover:bg-primary/10 transition-colors"
                                title="View Details"
                              >
                                <Eye className="w-3.5 h-3.5 text-primary" />
                              </button>
                              {pin.isActive && !pin.isUsed && !isExpired ? (
                                <button
                                  onClick={() => handleDeactivate(pin.id)}
                                  disabled={actionLoading === pin.id}
                                  className="p-1 rounded hover:bg-red-500/10 transition-colors"
                                  title="Deactivate"
                                >
                                  {actionLoading === pin.id ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin text-red-500" />
                                  ) : (
                                    <XCircle className="w-3.5 h-3.5 text-red-500" />
                                  )}
                                </button>
                              ) : !pin.isActive && !pin.isUsed && !isExpired ? (
                                <button
                                  onClick={() => handleReactivate(pin.id)}
                                  disabled={actionLoading === pin.id}
                                  className="p-1 rounded hover:bg-green-500/10 transition-colors"
                                  title="Reactivate"
                                >
                                  {actionLoading === pin.id ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin text-green-500" />
                                  ) : (
                                    <RefreshCw className="w-3.5 h-3.5 text-green-500" />
                                  )}
                                </button>
                              ) : null}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {showDetailsModal && selectedPinId && (
          <ViewPinDetails
            isOpen={showDetailsModal}
            pinId={selectedPinId}
            onClose={() => {
              setShowDetailsModal(false);
              setSelectedPinId(null);
            }}
          />
        )}
      </div>
    </MainLayout>
  );
};

export default ResultPinView;
