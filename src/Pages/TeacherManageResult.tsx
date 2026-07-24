import { useState, useEffect, useCallback } from "react";
import MainLayout from "../Layout/MainLayout";
import { useSessionStore } from "../store/sessionStore";
import type { ResultSubmissionInterface } from "../interface/result.interface";
import SearchInput from "../components/SearchInput";
import { useResultStore } from "../store/resultStore";
import {
  Eye,
  Loader2,
  Edit,
  RotateCcw,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { useSessionTermsStore } from "../store/sessionTermsStore";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { useAuthStore } from "../store/authStore";

const TeacherManageResult = () => {
  const { sessions, fetchSessions } = useSessionStore();
  const { fetchSessionTerm } = useSessionTermsStore();
  const { getSubmittedResultsTeacher } = useResultStore();
  const [submittedResults, setSubmittedResults] = useState<
    ResultSubmissionInterface[]
  >([]);
  const [displayingResults, setDisplayingResults] = useState<
    ResultSubmissionInterface[]
  >([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string>("");
  const [selectedTermId, setSelectedTermId] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingTerms, setLoadingTerms] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [terms, setTerms] = useState<any[]>([]);
  const navigate = useNavigate();
  const { user } = useAuthStore();

  // Fetch sessions on component mount
  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const runTermFetch = useCallback(async (sessionId: string) => {
    setLoadingTerms(true);
    try {
      const response = await fetchSessionTerm(sessionId);
      if (response.success) {
        setTerms(response.data);
      }
    } catch (error) {
      console.error("Error fetching terms:", error);
      setError("Failed to load terms");
    } finally {
      setLoadingTerms(false);
    }
  }, [fetchSessionTerm]);

  useEffect(() => {
    if (selectedSessionId) {
      runTermFetch(selectedSessionId);
      setSelectedTermId("");
      setError(""); // Clear error when session changes
    }
  }, [selectedSessionId, runTermFetch]);

  // Fetch results when session and term changes
  const fetchResultSubmission = useCallback(async () => {
    if (!selectedSessionId || !selectedTermId) return;

    setLoading(true);
    setError("");
    try {
      const res = await getSubmittedResultsTeacher({
        teacherId: user?.teacher?.id as string,
        academicSessionId: selectedSessionId,
        termId: selectedTermId,
      });
      if (res.success) {
        setSubmittedResults(res.data);
        setDisplayingResults(res.data);
      } else {
        setError(res.message || "Failed to fetch submissions");
        setSubmittedResults([]);
        setDisplayingResults([]);
      }
    } catch (error) {
      console.error("Error fetching submissions:", error);
      setError("An error occurred while fetching submissions");
      setSubmittedResults([]);
      setDisplayingResults([]);
    } finally {
      setLoading(false);
    }
  }, [selectedSessionId, selectedTermId, getSubmittedResultsTeacher, user?.teacher?.id]);

  useEffect(() => {
    fetchResultSubmission();
  }, [fetchResultSubmission]);

  const handleSessionChange = (sessionId: string) => {
    setSelectedSessionId(sessionId);
  };

  const handleTermChange = (termId: string) => {
    setSelectedTermId(termId);
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "APPROVED":
        return {
          icon: CheckCircle,
          color: "text-green-500",
          bgColor: "bg-green-500/10",
          borderColor: "border-green-500/20",
          label: "Approved",
        };
      case "REJECTED":
        return {
          icon: XCircle,
          color: "text-red-500",
          bgColor: "bg-red-500/10",
          borderColor: "border-red-500/20",
          label: "Rejected",
        };
      default:
        return {
          icon: null,
          color: "text-yellow-500",
          bgColor: "bg-yellow-500/10",
          borderColor: "border-yellow-500/20",
          label: "Pending",
        };
    }
  };

  return (
    <MainLayout>
      <div className="p-4 md:p-6 space-y-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-text-primary">
            My Submitted Results
          </h1>
          <p className="text-text-secondary mt-1">
            Track and manage your result submissions
          </p>
        </div>

        {/* Session and Term Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* Session Select */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Select Session
            </label>
            <select
              value={selectedSessionId}
              onChange={(e) => handleSessionChange(e.target.value)}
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

          {/* Term Select */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Select Term
            </label>
            <select
              value={selectedTermId}
              onChange={(e) => handleTermChange(e.target.value)}
              disabled={!selectedSessionId || loadingTerms}
              className="w-full px-3 py-2 rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <option value="">Select a term</option>
              {terms.map((term) => (
                <option key={term.id} value={term.id}>
                  {term.name.replace(/_/g, " ")} {term.isCurrent && "(Current)"}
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

        {/* Error Message */}
        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-sm">
            {error}
          </div>
        )}

        {/* Search Input - Only show if there are results */}
        {submittedResults.length > 0 && !error && (
          <div className="mb-4">
            <SearchInput<ResultSubmissionInterface>
              data={submittedResults}
              onFilteredData={setDisplayingResults}
              searchFields={[
                "classArm.name",
                "classArm.classLevel.name",
                "subject.name",
                "status",
              ]}
              placeholder="Search by class, subject, or status..."
              minChars={2}
              debounceDelay={300}
              showClearButton={true}
            />
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb-3" />
              <p className="text-text-secondary">Loading your submissions...</p>
            </div>
          </div>
        )}

        {/* No Session Selected */}
        {!loading && !selectedSessionId && (
          <div className="text-center py-12 bg-surface-secondary rounded-lg">
            <p className="text-text-secondary">
              Please select a session to view your submissions
            </p>
          </div>
        )}

        {/* No Term Selected */}
        {!loading && selectedSessionId && !selectedTermId && (
          <div className="text-center py-12 bg-surface-secondary rounded-lg">
            <p className="text-text-secondary">
              Please select a term to view your submissions
            </p>
          </div>
        )}

        {/* Display Results */}
        {!loading && selectedSessionId && selectedTermId && !error && (
          <div className="mt-6">
            {/* Results Summary */}
            {submittedResults.length > 0 && (
              <div className="mb-4 flex justify-between items-center flex-wrap gap-2">
                <div className="text-sm text-text-secondary">
                  Total Submissions: {submittedResults.length}
                  {displayingResults.length !== submittedResults.length &&
                    ` | Showing: ${displayingResults.length}`}
                </div>
                <div className="text-sm text-text-secondary flex gap-3">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                    Pending:{" "}
                    {
                      displayingResults.filter((r) => r.status === "PENDING")
                        .length
                    }
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    Approved:{" "}
                    {
                      displayingResults.filter((r) => r.status === "APPROVED")
                        .length
                    }
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                    Rejected:{" "}
                    {
                      displayingResults.filter((r) => r.status === "REJECTED")
                        .length
                    }
                  </span>
                </div>
              </div>
            )}

            {displayingResults.length === 0 ? (
              <div className="text-center py-8 text-text-secondary bg-surface-secondary rounded-lg">
                {submittedResults.length === 0 ? (
                  <div>
                    <p className="mb-2">
                      No submissions found for this{" "}
                      {selectedTermId ? "term" : "session"}
                    </p>
                    <button
                      onClick={() => navigate("/teacher/results/entry")}
                      className="mt-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors"
                    >
                      Create New Submission
                    </button>
                  </div>
                ) : (
                  <p>No results match your search criteria</p>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 auto-rows-fr">
                {displayingResults.map((result, index) => {
                  const StatusIcon = getStatusConfig(result.status).icon;
                  const statusConfig = getStatusConfig(result.status);

                  return (
                    <motion.div
                      key={result.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: index * 0.05 }}
                      className="bg-surface rounded-xl border border-border overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col h-full"
                    >
                      {/* Status Header */}
                      <div
                        className={`px-4 py-3 ${statusConfig.bgColor} border-b border-border`}
                      >
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            {StatusIcon && (
                              <StatusIcon
                                className={`w-4 h-4 ${statusConfig.color}`}
                              />
                            )}
                            <span
                              className={`text-sm font-semibold ${statusConfig.color}`}
                            >
                              {statusConfig.label}
                            </span>
                          </div>
                          <span className="text-xs text-text-secondary">
                            {new Date(result.submittedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-4 space-y-3 flex-grow">
                        {/* Class Info */}
                        <div>
                          <p className="text-xs text-text-secondary mb-1">
                            Class
                          </p>
                          <p className="text-sm font-medium text-text-primary">
                            {result.classArm?.name || "N/A"}
                          </p>
                          <p className="text-xs text-text-secondary">
                            {result.classArm?.classLevel?.name || ""}
                          </p>
                        </div>

                        {/* Subject Info */}
                        <div>
                          <p className="text-xs text-text-secondary mb-1">
                            Subject
                          </p>
                          <p className="text-sm font-medium text-text-primary">
                            {result.subject?.name || "N/A"}
                          </p>
                        </div>



                        {/* Submission Time */}
                        <div className="pt-2 text-xs text-text-secondary border-t border-border">
                          <p>
                            Submitted:{" "}
                            {new Date(result.submittedAt).toLocaleString()}
                          </p>
                        </div>

                        {/* Rejection Comment */}
                        {result.comment && result.status === "REJECTED" && (
                          <div className="p-2 bg-red-500/5 rounded-lg border border-red-500/20">
                            <p className="text-xs text-red-500 font-medium mb-1">
                              Rejection Reason:
                            </p>
                            <p className="text-xs text-red-500">
                              {result.comment}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Actions - Fixed at bottom */}
                      <div className="px-4 py-3 bg-surface-secondary border-t border-border flex gap-2 mt-auto">
                        <button
                          onClick={() => {
                            navigate(`/teacher/results/entry/${result.subjectId}`);
                          }}
                          className="flex-1 cursor-pointer flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-primary text-white hover:bg-primary-hover transition-colors text-sm font-medium"
                        >
                          <Eye className="w-4 h-4" />
                          View Details
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default TeacherManageResult;