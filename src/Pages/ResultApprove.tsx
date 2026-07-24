import React, { useState, useEffect, useCallback } from "react";
import MainLayout from "../Layout/MainLayout";
import { useNavigate } from "react-router-dom";
import { useSessionStore } from "../store/sessionStore";
import { useSessionTermsStore } from "../store/sessionTermsStore";
import { useResultStore } from "../store/resultStore";
import {
  CheckCircle,
  XCircle,
  Eye,
  Send,
  Loader2,
  Calendar,
  BookOpen,
  Clock,
  AlertCircle,
  Search,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import toast from "react-hot-toast";

interface ResultBatch {
  id: string;
  status: "GENERATED_PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "PUBLISHED";
  createdAt: string;
  term: {
    id: string;
    name: string;
  };
  session: {
    id: string;
    name: string;
  };
  classArm: {
    id: string;
    name: string;
    classLevel?: {
      name: string;
    };
  };
  totalStudents?: number;
  averageScore?: number;
}

const ResultApprove = () => {
  const navigate = useNavigate();
  const { sessions, fetchSessions } = useSessionStore();
  const { fetchSessionTerm } = useSessionTermsStore();
  const {
    getTermResultsBySessionAndTerm,
    approveTermResult,
    rejectTermResult,
  } = useResultStore();

  const [batches, setBatches] = useState<ResultBatch[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string>("");
  const [selectedTermId, setSelectedTermId] = useState<string>("");
  const [terms, setTerms] = useState<any[]>([]);
  const [loadingTerms, setLoadingTerms] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [approving, setApproving] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [showRejectModal, setShowRejectModal] = useState<string | null>(null);
  const [rejectComment, setRejectComment] = useState<string>("");

  // Fetch sessions on mount
  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // Fetch terms when session changes
  const runTermFetch = useCallback(
    async (sessionId: string) => {
      setLoadingTerms(true);
      try {
        const response = await fetchSessionTerm(sessionId);
        if (response.success) {
          setTerms(response.data);
        }
      } catch (error) {
        console.error("Error fetching terms:", error);
        toast.error("Failed to load terms");
      } finally {
        setLoadingTerms(false);
      }
    },
    [fetchSessionTerm],
  );

  useEffect(() => {
    if (selectedSessionId) {
      runTermFetch(selectedSessionId);
      setSelectedTermId("");
      setBatches([]);
    }
  }, [selectedSessionId, runTermFetch]);

  // Fetch result batches when session and term are selected
  const fetchResultBatches = async () => {
    if (!selectedSessionId || !selectedTermId) return;

    setLoading(true);
    try {
      const response = await getTermResultsBySessionAndTerm({
        academicSessionId: selectedSessionId,
        termId: selectedTermId,
      });
      console.log("Fetched batches:", response);
      if (response.success) {
        setBatches(response.data);
        console.log("Fetched batches:", response.data);
        if (response.data.length === 0) {
          toast.success("No result batches found for the selected criteria");
        }
      } else {
        toast.error(response.message || "Failed to fetch result batches");
        setBatches([]);
      }
    } catch (error) {
      console.error("Error fetching result batches:", error);
      toast.error("An error occurred while fetching batches");
      setBatches([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (!selectedSessionId) {
      toast.error("Please select a session");
      return;
    }
    if (!selectedTermId) {
      toast.error("Please select a term");
      return;
    }
    fetchResultBatches();
  };

  const handleApprove = async (batchId: string) => {
    setApproving(batchId);
    try {
      const response = await approveTermResult(batchId);
      if (response.success) {
        toast.success("Result batch approved successfully!");
        await fetchResultBatches();
      } else {
        toast.error(response.message || "Failed to approve batch");
      }
    } catch (error) {
      console.error("Error approving batch:", error);
      toast.error("An error occurred while approving");
    } finally {
      setApproving(null);
    }
  };

  const handleReject = async (batchId: string) => {
    if (!rejectComment.trim()) {
      toast.error("Please provide a reason for rejection");
      return;
    }

    setRejecting(batchId);
    try {
      const response = await rejectTermResult(batchId, {
        comment: rejectComment,
      });
      if (response.success) {
        toast.success("Result batch rejected successfully!");
        setShowRejectModal(null);
        setRejectComment("");
        await fetchResultBatches();
      } else {
        toast.error(response.message || "Failed to reject batch");
      }
    } catch (error) {
      console.error("Error rejecting batch:", error);
      toast.error("An error occurred while rejecting");
    } finally {
      setRejecting(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "GENERATED_PENDING_APPROVAL":
        return {
          color: "text-yellow-500",
          bgColor: "bg-yellow-500/10",
          icon: Clock,
          text: "Pending Approval",
        };
      case "APPROVED":
        return {
          color: "text-green-500",
          bgColor: "bg-green-500/10",
          icon: CheckCircle,
          text: "Approved",
        };
      case "REJECTED":
        return {
          color: "text-red-500",
          bgColor: "bg-red-500/10",
          icon: XCircle,
          text: "Rejected",
        };
      case "PUBLISHED":
        return {
          color: "text-blue-500",
          bgColor: "bg-blue-500/10",
          icon: CheckCircle,
          text: "Published",
        };
      default:
        return {
          color: "text-gray-500",
          bgColor: "bg-gray-500/10",
          icon: AlertCircle,
          text: status,
        };
    }
  };

  return (
    <MainLayout>
      <div className="p-4 md:p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-text-primary">
            Approve Result Batches
          </h1>
          <p className="text-text-secondary mt-1">
            Review and approve generated result batches by session and term
          </p>
        </div>

        {/* Session and Term Selection */}
        <div className="bg-surface rounded-xl border border-border p-6">
          <h2 className="text-lg font-semibold text-text-primary mb-4">
            Select Criteria
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Academic Session *
              </label>
              <select
                value={selectedSessionId}
                onChange={(e) => setSelectedSessionId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
              >
                <option value="">Select a session</option>
                {sessions.map((session) => (
                  <option key={session.id} value={session.id}>
                    {session.name} {session.isCurrent && "(Current)"}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Term *
              </label>
              <select
                value={selectedTermId}
                onChange={(e) => setSelectedTermId(e.target.value)}
                disabled={!selectedSessionId || loadingTerms}
                className="w-full px-3 py-2 rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <option value="">Select a term</option>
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

          <div className="flex justify-end">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSearch}
              disabled={!selectedSessionId || !selectedTermId || loading}
              className="flex items-center cursor-pointer gap-2 px-6 py-2 rounded-lg bg-primary text-white font-medium hover:bg-primary-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  View Batches
                </>
              )}
            </motion.button>
          </div>
        </div>

        {/* Batches Table */}
        {selectedSessionId && selectedTermId && (
          <div className="space-y-4">

            {/* Loading State */}
            {loading && (
              <div className="flex items-center justify-center py-16">
                <div className="text-center">
                  <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
                  <p className="text-text-secondary">
                    Loading result batches...
                  </p>
                </div>
              </div>
            )}

            {/* No Batches */}

            {/* Batches Table */}
            {!loading && batches.length > 0 && (
              <div className="bg-surface rounded-xl border border-border overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-surface-secondary border-b border-border">
                        <th className="px-4 py-3 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                          S/No
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                          Class
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                          Session & Term
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                          Generated Date
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {batches.map((batch, index) => {
                        const statusConfig = getStatusBadge(batch.status);
                        const StatusIcon = statusConfig.icon;
                        const isPending =
                          batch.status === "GENERATED_PENDING_APPROVAL";

                        return (
                          <tr
                            key={batch.id}
                            className="hover:bg-surface-secondary transition-colors"
                          >
                            <td className="px-4 py-3 text-sm text-text-secondary">
                              {index + 1}
                            </td>
                            <td className="px-4 py-3">
                              <p className="text-sm font-medium text-text-primary">
                                {batch.classArm.name}
                              </p>
                              {batch.classArm.classLevel && (
                                <p className="text-xs text-text-secondary">
                                  {batch.classArm.classLevel.name}
                                </p>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <p className="text-sm text-text-primary">
                                {batch.session.name}
                              </p>
                              <p className="text-xs text-text-secondary">
                                {batch.term.name.replace(/_/g, " ")}
                              </p>
                            </td>
                            <td className="px-4 py-3 text-sm text-text-secondary">
                              {new Date(batch.createdAt).toLocaleDateString()}
                              <p className="text-xs">
                                {new Date(batch.createdAt).toLocaleTimeString()}
                              </p>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.bgColor} ${statusConfig.color}`}
                              >
                                <StatusIcon className="w-3 h-3" />
                                {statusConfig.text}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() =>
                                    navigate(`/admin/results/term/${batch.id}`)
                                  }
                                  className="p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                                  title="View Results"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>

                                {isPending && (
                                  <>
                                    <button
                                      onClick={() => handleApprove(batch.id)}
                                      disabled={approving === batch.id}
                                      className="p-1.5 rounded-lg bg-green-500/10 text-green-500 hover:bg-green-500/20 transition-colors disabled:opacity-50"
                                      title="Approve Batch"
                                    >
                                      {approving === batch.id ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                      ) : (
                                        <Send className="w-4 h-4" />
                                      )}
                                    </button>

                                    <button
                                      onClick={() =>
                                        setShowRejectModal(batch.id)
                                      }
                                      disabled={rejecting === batch.id}
                                      className="p-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors disabled:opacity-50"
                                      title="Reject Batch"
                                    >
                                      {rejecting === batch.id ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                      ) : (
                                        <XCircle className="w-4 h-4" />
                                      )}
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Reject Modal */}
      <AnimatePresence>
        {showRejectModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-surface rounded-xl border border-border max-w-md w-full p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-text-primary">
                  Reject Result Batch
                </h2>
                <button
                  onClick={() => {
                    setShowRejectModal(null);
                    setRejectComment("");
                  }}
                  className="p-1 rounded-lg hover:bg-surface-secondary transition-colors"
                >
                  <X className="w-5 h-5 text-text-secondary" />
                </button>
              </div>
              <p className="text-text-secondary mb-4">
                Please provide a reason for rejecting this result batch.
              </p>
              <textarea
                value={rejectComment}
                onChange={(e) => setRejectComment(e.target.value)}
                placeholder="Enter reason for rejection..."
                className="w-full px-3 py-2 rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                rows={4}
                autoFocus
              />
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setShowRejectModal(null);
                    setRejectComment("");
                  }}
                  className="flex-1 px-4 py-2 rounded-lg border border-border text-text-primary hover:bg-surface-secondary transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleReject(showRejectModal)}
                  disabled={
                    !rejectComment.trim() || rejecting === showRejectModal
                  }
                  className="flex-1 px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {rejecting === showRejectModal ? (
                    <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                  ) : (
                    "Confirm Reject"
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </MainLayout>
  );
};

export default ResultApprove;
