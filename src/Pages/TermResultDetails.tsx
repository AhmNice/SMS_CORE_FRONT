import React, { useState, useEffect } from "react";
import MainLayout from "../Layout/MainLayout";
import { useParams, useNavigate } from "react-router-dom";
import { useResultStore } from "../store/resultStore";
import {
  ArrowLeft,
  Loader2,
  Trophy,
  Users,
  BookOpen,
  Calendar,
  Award,
  Download,
  Printer,
  CheckCircle,
  Send,
  RefreshCw,
  XCircle,
  Clock,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import toast from "react-hot-toast";

interface TermResultDetail {
  id: string;
  enrollmentId: string;
  totalScore: number;
  average: number;
  position: number;
  teacherRemark: string;
  student: {
    id: string;
    admissionNumber: string;
    user: {
      id: string;
      fullName: string;
    };
  };
}

interface BatchInfo {
  id: string;
  term: {
    name: string;
  };
  session: {
    name: string;
  };
  classArm: {
    name: string;
    classLevel?: {
      name: string;
    };
  };
  status?: "GENERATED_PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "PUBLISHED";
  totalStudents?: number;
  averageScore?: number;
}

const TermResultDetails = () => {
  const { batchId } = useParams();
  const navigate = useNavigate();
  const { getTermResultDetails, reviewResultBatch } = useResultStore();

  const [results, setResults] = useState<TermResultDetail[]>([]);
  const [batchInfo, setBatchInfo] = useState<BatchInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [approving, setApproving] = useState<boolean>(false);
  const [rejecting, setRejecting] = useState<boolean>(false);
  const [showRejectModal, setShowRejectModal] = useState<boolean>(false);
  const [rejectComment, setRejectComment] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");

  useEffect(() => {
    if (batchId) {
      fetchTermResultDetails();
    }
  }, [batchId]);

  const fetchTermResultDetails = async () => {
    setLoading(true);
    try {
      const response = await getTermResultDetails(batchId as string);
      if (response.success) {
        setResults(response.data.results || response.data);
        if (response.data.batchInfo) {
          setBatchInfo(response.data.batchInfo);
        }
      } else {
        toast.error(response.message || "Failed to fetch term result details");
      }
    } catch (error) {
      console.error("Error fetching term result details:", error);
      toast.error("An error occurred while fetching details");
    } finally {
      setLoading(false);
    }
  };

  const handleApproveBatch = async () => {
    if (!batchId) return;

    setApproving(true);
    try {
      const response = await reviewResultBatch(batchId, {
        action: "APPROVE",
        comments: "",
      });
      if (response.success) {
        toast.success("Term results batch approved successfully!");
        setBatchInfo((prev) => (prev ? { ...prev, status: "APPROVED" } : null));
      } else {
        toast.error(response.message || "Failed to approve batch");
      }
    } catch (error) {
      console.error("Error approving batch:", error);
      toast.error("An error occurred while approving");
    } finally {
      setApproving(false);
    }
  };

  const handleRejectBatch = async () => {
    if (!batchId) return;

    if (!rejectComment.trim()) {
      toast.error("Please provide a reason for rejection");
      return;
    }

    setRejecting(true);
    try {
      const response = await reviewResultBatch(batchId, {
        action: "REJECT",
        comments: rejectComment,
      });
      if (response.success) {
        toast.success("Term results batch rejected successfully!");
        setShowRejectModal(false);
        setRejectComment("");
        setBatchInfo((prev) => (prev ? { ...prev, status: "REJECTED" } : null));
        setTimeout(() => {
          navigate("/admin/results/approve");
        }, 1500);
      } else {
        toast.error(response.message || "Failed to reject batch");
      }
    } catch (error) {
      console.error("Error rejecting batch:", error);
      toast.error("An error occurred while rejecting");
    } finally {
      setRejecting(false);
    }
  };

  const handleRefresh = () => {
    fetchTermResultDetails();
  };

  // Filter results by search term
  const filteredResults = results.filter(
    (result) =>
      result.student.user.fullName
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      result.student.admissionNumber
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
  );

  const getPositionColor = (position: number) => {
    if (position === 1)
      return "text-yellow-500 bg-yellow-500/10 border-yellow-500/20";
    if (position === 2)
      return "text-gray-400 bg-gray-400/10 border-gray-400/20";
    if (position === 3)
      return "text-amber-600 bg-amber-600/10 border-amber-600/20";
    return "text-text-secondary bg-surface-secondary border-border";
  };

  const getGrade = (average: number) => {
    if (average >= 70) return { grade: "A", color: "text-green-500" };
    if (average >= 60) return { grade: "B", color: "text-blue-500" };
    if (average >= 50) return { grade: "C", color: "text-yellow-500" };
    if (average >= 40) return { grade: "D", color: "text-orange-500" };
    return { grade: "F", color: "text-red-500" };
  };

  const getRemark = (average: number) => {
    if (average >= 70) return "Excellent";
    if (average >= 60) return "Very Good";
    if (average >= 50) return "Good";
    if (average >= 40) return "Credit";
    return "Needs Improvement";
  };

  const handleExport = () => {
    toast.success("Export feature coming soon");
  };

  const handlePrint = () => {
    window.print();
  };

  // Calculate statistics
  const totalStudents = results.length;
  const averageScore =
    results.reduce((sum, r) => sum + r.average, 0) / totalStudents || 0;
  const passCount = results.filter((r) => r.average >= 40).length;
  const passRate = (passCount / totalStudents) * 100;

  const isPending = batchInfo?.status === "GENERATED_PENDING_APPROVAL";
  const isApproved =
    batchInfo?.status === "APPROVED" || batchInfo?.status === "PUBLISHED";
  const isRejected = batchInfo?.status === "REJECTED";

  return (
    <MainLayout>
      <div className="p-4 md:p-6 space-y-6">
        {/* Header with Back Button */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-1.5 rounded-lg bg-surface-secondary hover:bg-surface transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-text-primary" />
            </button>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-text-primary">
                Term Result Details
              </h1>
              {batchInfo && (
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <p className="text-text-secondary text-sm">
                    {batchInfo.classArm.name} •{" "}
                    {batchInfo.term.name.replace(/_/g, " ")} •{" "}
                    {batchInfo.session.name}
                  </p>
                  {batchInfo.status && (
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        batchInfo.status === "GENERATED_PENDING_APPROVAL"
                          ? "bg-yellow-500/10 text-yellow-500"
                          : batchInfo.status === "APPROVED" ||
                              batchInfo.status === "PUBLISHED"
                            ? "bg-green-500/10 text-green-500"
                            : "bg-red-500/10 text-red-500"
                      }`}
                    >
                      {batchInfo.status === "GENERATED_PENDING_APPROVAL"
                        ? "Pending Approval"
                        : batchInfo.status === "APPROVED"
                          ? "Approved"
                          : batchInfo.status === "PUBLISHED"
                            ? "Published"
                            : "Rejected"}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-1.5">
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border text-text-primary hover:bg-surface-secondary transition-colors text-sm"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span className="text-sm hidden sm:inline">Reload</span>
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border text-text-primary hover:bg-surface-secondary transition-colors text-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="text-sm hidden sm:inline">Print</span>
            </button>
            <button
              onClick={handleExport}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border text-text-primary hover:bg-surface-secondary transition-colors text-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="text-sm hidden sm:inline">Export</span>
            </button>
          </div>
        </div>

        {/* Statistics Cards */}
        {!loading && results.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="bg-surface-secondary rounded-lg p-3 border border-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-text-secondary">Total Students</p>
                  <p className="text-xl font-bold text-text-primary">
                    {totalStudents}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="w-4 h-4 text-primary" />
                </div>
              </div>
            </div>

            <div className="bg-surface-secondary rounded-lg p-3 border border-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-text-secondary">Class Average</p>
                  <p className="text-xl font-bold text-primary">
                    {averageScore.toFixed(1)}%
                  </p>
                </div>
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <BookOpen className="w-4 h-4 text-primary" />
                </div>
              </div>
            </div>

            <div className="bg-surface-secondary rounded-lg p-3 border border-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-text-secondary">Pass Rate</p>
                  <p className="text-xl font-bold text-green-500">
                    {passRate.toFixed(1)}%
                  </p>
                </div>
                <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center">
                  <Award className="w-4 h-4 text-green-500" />
                </div>
              </div>
            </div>

            <div className="bg-surface-secondary rounded-lg p-3 border border-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-text-secondary">Top Position</p>
                  <p className="text-xl font-bold text-yellow-500">
                    {results[0]?.position || 0}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-full bg-yellow-500/10 flex items-center justify-center">
                  <Trophy className="w-4 h-4 text-yellow-500" />
                </div>
              </div>
            </div>

            <div className="bg-surface-secondary rounded-lg p-3 border border-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-text-secondary">Status</p>
                  <p
                    className={`text-xl font-bold ${
                      isPending
                        ? "text-yellow-500"
                        : isApproved
                          ? "text-green-500"
                          : "text-red-500"
                    }`}
                  >
                    {isPending
                      ? "Pending"
                      : isApproved
                        ? "Approved"
                        : "Rejected"}
                  </p>
                </div>
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    isPending
                      ? "bg-yellow-500/10"
                      : isApproved
                        ? "bg-green-500/10"
                        : "bg-red-500/10"
                  }`}
                >
                  {isPending ? (
                    <Clock className="w-4 h-4 text-yellow-500" />
                  ) : isApproved ? (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-500" />
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Search Bar and Action Buttons */}
        {!loading && results.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 bg-surface rounded-lg border border-border ">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by student name or admission number..."
                className="w-full px-3 py-1.5 text-sm rounded-md bg-surface-secondary border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            {/* Action Buttons - Only show if pending */}
            {isPending && (
              <div className="flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleApproveBatch}
                  disabled={approving}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500 text-white font-medium hover:bg-green-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  {approving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Approving...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-3.5 h-3.5" />
                      Approve
                    </>
                  )}
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowRejectModal(true)}
                  disabled={rejecting}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500 text-white font-medium hover:bg-red-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  Reject
                </motion.button>
              </div>
            )}

            {/* Show approved badge if already approved */}
            {isApproved && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500/10 text-green-500 border border-green-500/20 text-sm">
                <CheckCircle className="w-3.5 h-3.5" />
                <span className="text-sm font-medium">Approved</span>
              </div>
            )}

            {/* Show rejected badge if already rejected */}
            {isRejected && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 text-red-500 border border-red-500/20 text-sm">
                <XCircle className="w-3.5 h-3.5" />
                <span className="text-sm font-medium">Rejected</span>
              </div>
            )}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
              <p className="text-text-secondary">
                Loading term result details...
              </p>
            </div>
          </div>
        )}

        {/* No Results */}
        {!loading && results.length === 0 && (
          <div className="text-center py-16 bg-surface-secondary rounded-xl border border-border">
            <Calendar className="w-16 h-16 text-text-tertiary mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-text-primary mb-2">
              No Results Found
            </h3>
            <p className="text-text-secondary">
              No student results found for this batch.
            </p>
          </div>
        )}

        {/* Results Table */}
        {!loading && results.length > 0 && (
          <div className="bg-surface rounded-xl border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-surface-secondary border-b border-border">
                    <th className="px-3 py-2 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                      Pos
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                      Student Name
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                      Admission No.
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                      Total Score
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                      Average (%)
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                      Grade
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                      Remark
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredResults.map((result) => {
                    const { grade, color } = getGrade(result.average);
                    const remark = getRemark(result.average);

                    return (
                      <motion.tr
                        key={result.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="hover:bg-surface-secondary transition-colors"
                      >
                        <td className="px-3 py-2">
                          <div
                            className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold border ${getPositionColor(result.position)}`}
                          >
                            {result.position}
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          <p className="text-sm font-medium text-text-primary">
                            {result.student.user.fullName}
                          </p>
                        </td>
                        <td className="px-3 py-2 text-xs text-text-secondary">
                          {result.student.admissionNumber}
                        </td>
                        <td className="px-3 py-2 text-sm font-semibold text-text-primary">
                          {result.totalScore}
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <div className="w-12 bg-surface-secondary rounded-full h-1.5">
                              <div
                                className="bg-primary h-1.5 rounded-full"
                                style={{ width: `${result.average}%` }}
                              />
                            </div>
                            <span className="text-xs font-medium text-text-primary">
                              {result.average.toFixed(1)}%
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          <span className={`text-sm font-bold ${color}`}>
                            {grade}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-xs text-text-secondary">
                          {result.teacherRemark || remark}
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
                <tfoot className="bg-surface-secondary border-t border-border">
                  <tr>
                    <td colSpan={7} className="px-3 py-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-text-secondary">
                          Showing {filteredResults.length} of {results.length}{" "}
                          students
                        </span>
                        <span className="text-text-secondary">
                          Class Average: {averageScore.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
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
              className="bg-surface rounded-xl border border-border max-w-md w-full p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold text-text-primary">
                  Reject Result Batch
                </h2>
                <button
                  onClick={() => {
                    setShowRejectModal(false);
                    setRejectComment("");
                  }}
                  className="p-1 rounded-lg hover:bg-surface-secondary transition-colors"
                >
                  <XCircle className="w-4 h-4 text-text-secondary" />
                </button>
              </div>
              <p className="text-sm text-text-secondary mb-3">
                Please provide a reason for rejecting this result batch.
              </p>
              <textarea
                value={rejectComment}
                onChange={(e) => setRejectComment(e.target.value)}
                placeholder="Enter reason for rejection..."
                className="w-full px-3 py-1.5 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                rows={3}
                autoFocus
              />
              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => {
                    setShowRejectModal(false);
                    setRejectComment("");
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-border text-text-primary hover:bg-surface-secondary transition-colors text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRejectBatch}
                  disabled={!rejectComment.trim() || rejecting}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  {rejecting ? (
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

export default TermResultDetails;
