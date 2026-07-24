import { useEffect, useState, useCallback } from "react";
import MainLayout from "../Layout/MainLayout";
import { useParams, useNavigate } from "react-router-dom";
import { useResultStore } from "../store/resultStore";
import type {
  SubjectResultInterface,
  SubmissionDetailsInterface,
} from "../interface/result.interface";
import ResultTable from "../components/ResultTable";
import SearchInput from "../components/SearchInput";
import {
  Loader2,
  CheckCircle,
  XCircle,
  ArrowLeft,
  Calendar,
  BookOpen,
  Clock,
  RotateCcw,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import toast from "react-hot-toast";

const ResultDetails = () => {
  const { submissionId } = useParams();
  const navigate = useNavigate();
  const { getSubmissionDetails, reviewSubmission } = useResultStore();
  const [results, setResults] = useState<SubjectResultInterface[]>([]);
  const [submissionDetails, setSubmissionDetails] =
    useState<SubmissionDetailsInterface | null>(null);
  const [displayingResult, setDisplayingResults] = useState<
    SubjectResultInterface[]
  >([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [showRejectModal, setShowRejectModal] = useState<boolean>(false);
  const [rejectComment, setRejectComment] = useState<string>("");

  const fetchData = useCallback(
    async (id: string) => {
      setLoading(true);
      try {
        const response = await getSubmissionDetails(id);
        if (response.success) {
          setResults(response.data.results as SubjectResultInterface[]);
          setDisplayingResults(
            response.data.results as SubjectResultInterface[],
          );
          setSubmissionDetails(response.data as SubmissionDetailsInterface);
        } else {
          toast.error(response.message || "Failed to load submission details");
        }
      } catch (error) {
        console.error("Error fetching submission details:", error);
        toast.error("An error occurred while loading data");
      } finally {
        setLoading(false);
      }
    },
    [getSubmissionDetails],
  );

  useEffect(() => {
    if (submissionId) {
      fetchData(submissionId);
    }
  }, [submissionId, fetchData]);

  const handleApprove = async () => {
    if (!submissionId) return;

    setActionLoading(true);
    try {
      const response = await reviewSubmission(submissionId, {
        action: "APPROVE",
        comment: "",
      });
      if (response.success) {
        setResults(response.data.results as SubjectResultInterface[]);
        setDisplayingResults(response.data.results as SubjectResultInterface[]);
        setSubmissionDetails(response.data as SubmissionDetailsInterface);
      } else {
        toast.error(response.message || "Failed to approve submission");
      }
    } catch (error) {
      console.error("Error approving submission:", error);
      toast.error("An error occurred while approving");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!submissionId) return;

    if (!rejectComment.trim()) {
      toast.error("Please provide a reason for rejection");
      return;
    }

    setActionLoading(true);
    try {
      const response = await reviewSubmission(submissionId, {
        comment: rejectComment,
        action: "REJECT",
      });
      if (response.success) {
        // toast.success("Submission rejected successfully!");
        setShowRejectModal(false);
        setRejectComment("");
        setDisplayingResults(response.data.results);
        setResults(response.data.results);
        setSubmissionDetails(response.data);

        // await fetchData(submissionId);
      } else {
        toast.error(response.message || "Failed to reject submission");
      }
    } catch (error) {
      console.error("Error rejecting submission:", error);
      toast.error("An error occurred while rejecting");
    } finally {
      setActionLoading(false);
    }
  };
  const handleReopen = async () => {
    toast.error("Reopen functionality is not implemented yet.");
  };

  const getStatusConfig = () => {
    switch (submissionDetails?.status) {
      case "APPROVED":
        return {
          icon: CheckCircle,
          color: "text-green-500",
          bgColor: "bg-green-500/10",
          borderColor: "border-green-500/20",
          text: "Approved",
        };
      case "REJECTED":
        return {
          icon: XCircle,
          color: "text-red-500",
          bgColor: "bg-red-500/10",
          borderColor: "border-red-500/20",
          text: "Rejected",
        };
      default:
        return {
          icon: Clock,
          color: "text-yellow-500",
          bgColor: "bg-yellow-500/10",
          borderColor: "border-yellow-500/20",
          text: "Pending",
        };
    }
  };

  const statusConfig = getStatusConfig();
  const StatusIcon = statusConfig.icon;

  // Calculate statistics
  const calculateStats = () => {
    const totalStudents = displayingResult.length;
    const totalScore = displayingResult.reduce((acc, curr) => {
      const total = (curr.test1 || 0) + (curr.test2 || 0) + (curr.exam || 0);
      return acc + total;
    }, 0);
    const averageScore =
      totalStudents > 0 ? (totalScore / totalStudents).toFixed(1) : 0;
    const passCount = displayingResult.filter((result) => {
      const total =
        (result.test1 || 0) + (result.test2 || 0) + (result.exam || 0);
      return total >= 40;
    }).length;
    const passRate =
      totalStudents > 0 ? ((passCount / totalStudents) * 100).toFixed(1) : 0;

    return { totalStudents, averageScore, passCount, passRate };
  };

  const stats = calculateStats();

  return (
    <MainLayout>
      <div className="p-4 md:p-6 space-y-6">
        {/* Header with Back Button */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate(-1)}
              className="p-2 rounded-lg bg-surface-secondary hover:bg-surface transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-text-primary" />
            </motion.button>
            <div>
              <h1 className="text-2xl font-bold text-text-primary">
                Submission Details
              </h1>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                {/* <p className="text-sm text-text-secondary">
                  ID: {submissionId}
                </p> */}
                {submissionDetails && (
                  <>
                    <div className="flex items-center gap-1 text-sm text-text-secondary">
                      <Calendar className="w-3 h-3" />
                      <span>
                        Term: {submissionDetails.termName.replace("_", " ")}
                      </span>
                    </div>
                    <span className="text-text-secondary">•</span>
                    <div className="flex items-center gap-1 text-sm text-text-secondary">
                      <BookOpen className="w-3 h-3" />
                      <span>
                        Session: {submissionDetails.academicSessionName}
                      </span>
                    </div>
                  </>
                )}
                {submissionDetails?.status && (
                  <>
                    <span className="text-text-secondary">•</span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${statusConfig.bgColor} ${statusConfig.color}`}
                    >
                      <StatusIcon className="w-3 h-3" />
                      {statusConfig.text}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        {!loading && results.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-surface-secondary rounded-lg p-4 border border-border">
              <p className="text-sm text-text-secondary">Total Students</p>
              <p className="text-2xl font-bold text-text-primary">
                {stats.totalStudents}
              </p>
            </div>
            <div className="bg-surface-secondary rounded-lg p-4 border border-border">
              <p className="text-sm text-text-secondary">Average Score</p>
              <p className="text-2xl font-bold text-text-primary">
                {stats.averageScore}%
              </p>
            </div>
            <div className="bg-surface-secondary rounded-lg p-4 border border-border">
              <p className="text-sm text-text-secondary">Pass Rate</p>
              <p className="text-2xl font-bold text-green-500">
                {stats.passRate}%
              </p>
            </div>
            <div className="bg-surface-secondary rounded-lg p-4 border border-border">
              <p className="text-sm text-text-secondary">Status</p>
              <div className="flex items-center gap-2 mt-1">
                <StatusIcon className={`w-5 h-5 ${statusConfig.color}`} />
                <p className={`text-xl font-bold ${statusConfig.color}`}>
                  {statusConfig.text}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Search and Action Buttons */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
          <div className="w-full md:w-96">
            <SearchInput
              data={results}
              onFilteredData={(filtered) =>
                setDisplayingResults(filtered as SubjectResultInterface[])
              }
              searchFields={[
                "student.user.fullName",
                "student.user.identifier",
              ]}
              placeholder="Search by student name or admission number..."
              className="w-full"
              minChars={2}
              debounceDelay={300}
              showClearButton={true}
            />
          </div>

          {/* Action Buttons based on status */}
          {!loading && submissionDetails && (
            <div className="flex gap-3">
              {submissionDetails.status === "PENDING" && (
                <>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleApprove}
                    disabled={actionLoading}
                    className="flex items-center cursor-pointer gap-2 px-4 py-2 rounded-lg bg-green-500 text-white hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {actionLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle className="w-4 h-4" />
                    )}
                    Approve All
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowRejectModal(true)}
                    disabled={actionLoading}
                    className="flex items-center cursor-pointer gap-2 px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject All
                  </motion.button>
                </>
              )}

              {(submissionDetails.status === "APPROVED" ||
                submissionDetails.status === "REJECTED") && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleReopen}
                  disabled={actionLoading}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {actionLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <RotateCcw className="w-4 h-4" />
                  )}
                  Reopen Submission
                </motion.button>
              )}
            </div>
          )}
        </div>

        {/* Results Table */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
              <p className="text-text-secondary">
                Loading submission details...
              </p>
            </div>
          </div>
        ) : (
          <>
            {displayingResult.length === 0 ? (
              <div className="text-center py-16 bg-surface-secondary rounded-xl border border-border">
                {results.length === 0 ? (
                  <p className="text-text-secondary">
                    No results found in this submission
                  </p>
                ) : (
                  <p className="text-text-secondary">
                    No results match your search criteria
                  </p>
                )}
              </div>
            ) : (
              <>
                {/* Results count info */}
                {results.length !== displayingResult.length && (
                  <div className="text-sm text-text-secondary">
                    Showing {displayingResult.length} of {results.length}{" "}
                    results
                  </div>
                )}
                <ResultTable
                  withAction={false}
                  displayedResults={displayingResult}
                />
              </>
            )}
          </>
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
              <h2 className="text-xl font-bold text-text-primary mb-4">
                Reject Submission
              </h2>
              <p className="text-text-secondary mb-4">
                Please provide a reason for rejecting this submission. This will
                be sent to the teacher.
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
                    setShowRejectModal(false);
                    setRejectComment("");
                  }}
                  className="flex-1 px-4 text-sm py-2 rounded-lg border border-border text-text-primary hover:bg-surface-secondary transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReject}
                  disabled={actionLoading || !rejectComment.trim()}
                  className="flex-1 px-2 text-sm py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {actionLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                  ) : (
                    "Yes, Reject and Reopen Submission"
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

export default ResultDetails;
