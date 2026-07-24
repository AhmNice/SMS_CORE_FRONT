import React, { useState, useEffect } from "react";
import MainLayout from "../Layout/MainLayout";
import { useSessionStore } from "../store/sessionStore";
import { useSessionTermsStore } from "../store/sessionTermsStore";
import { useResultStore } from "../store/resultStore";
import {
  Globe,
  GlobeLock,
  Loader2,
  Calendar,
  BookOpen,
  CheckCircle,
  AlertCircle,
  Clock,
  Users,
  FileText,
  Settings,
  Power,
  PowerOff,
  ChevronDown,
  ChevronUp,
  Send,
  Eye,
  Lock,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import toast from "react-hot-toast";

interface ClassArmResult {
  batchId: string;
  id: string;
  name: string;
  classLevel: string;
  totalStudents: number;
  isPublished: boolean;
  lastPublished?: string | null;
  status: "PENDING" | "GENERATED" | "PUBLISHED" | "APPROVED";
}

// API Response type
interface TermResultBatch {
  id: string;
  status: string;
  createdAt: string;
  totalStudents: number;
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
  };
}

const ResultPublish = () => {
  const { sessions, fetchSessions } = useSessionStore();
  const { fetchSessionTerm } = useSessionTermsStore();
  const {
    getTermResultsBySessionAndTerm,
    reviewResultBatch,
    reviewResultChecking,
    getPublishStatus,
  } = useResultStore();

  const [selectedSessionId, setSelectedSessionId] = useState<string>("");
  const [selectedTermId, setSelectedTermId] = useState<string>("");
  const [terms, setTerms] = useState<any[]>([]);
  const [loadingTerms, setLoadingTerms] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [publishing, setPublishing] = useState<string | null>(null);
  const [publishingAll, setPublishingAll] = useState<boolean>(false);
  const [classArms, setClassArms] = useState<ClassArmResult[]>([]);
  const [isResultCheckingActive, setIsResultCheckingActive] =
    useState<boolean>(false);
  const [expandedClass, setExpandedClass] = useState<string | null>(null);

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
          toast.error("Failed to load terms");
        } finally {
          setLoadingTerms(false);
        }
      };
      loadTerms();
      setSelectedTermId("");
      setClassArms([]);
    }
  }, [selectedSessionId, fetchSessionTerm]);

  // Fetch class arm results when session and term are selected
  useEffect(() => {
    if (selectedSessionId && selectedTermId) {
      fetchClassArmResults();
      checkResultCheckingStatus();
    }
  }, [selectedSessionId, selectedTermId]);

  const fetchClassArmResults = async () => {
    setLoading(true);
    try {
      const response = await getTermResultsBySessionAndTerm({
        academicSessionId: selectedSessionId,
        termId: selectedTermId,
      });

      if (response.success) {
        // Map API response to ClassArmResult interface
        const mappedResults: ClassArmResult[] = response.data.map(
          (item: TermResultBatch) => ({
            batchId: item.id,
            id: item.classArm.id,
            name: item.classArm.name,
            totalStudents: item.totalStudents || 0,
            isPublished: item.status === "PUBLISHED",
            lastPublished: item.status === "PUBLISHED" ? item.createdAt : null,
            status: mapStatus(item.status),
          }),
        );
        setClassArms(mappedResults);
      }
    } catch (error) {
      console.error("Error fetching class arm results:", error);
      toast.error("Failed to fetch class arm results");
    } finally {
      setLoading(false);
    }
  };

  const checkResultCheckingStatus = async () => {
    try {
      const response = await getPublishStatus({
        academicSessionId: selectedSessionId,
        termId: selectedTermId,
      });
      if (response.success) {
        setIsResultCheckingActive(response.data.isActive);
      }
    } catch (error) {
      console.error("Error checking publish status:", error);
    }
  };

  const handleActivateResultChecking = async () => {
    // Check if all classes are approved before publishing all
    const hasUnapproved = classArms.some(
      (c) => c.status !== "APPROVED" && c.status !== "PUBLISHED",
    );
    if (!isResultCheckingActive && hasUnapproved) {
      toast.error(
        "Cannot activate result checking. Some classes have not been approved.",
      );
      return;
    }

    setPublishingAll(true);
    try {
      const response = await reviewResultChecking({
        academicSessionId: selectedSessionId,
        termId: selectedTermId,
        action: isResultCheckingActive ? "DEACTIVATE" : "ACTIVATE",
      });
      if (response.success) {
        toast.success(
          `Results ${isResultCheckingActive ? "unpublished" : "published"} successfully!`,
        );
        setIsResultCheckingActive(response.data.isActive);
      } else {
        toast.error(response.message || "Failed to update publish status");
      }
    } catch (error) {
      console.error("Error publishing all results:", error);
      toast.error("An error occurred");
    } finally {
      setPublishingAll(false);
    }
  };

  const handleToggleClassPublish = async (
    batchId: string,
    classArmId: string,
    currentStatus: boolean,
  ) => {
    console.log(batchId)
    setPublishing(classArmId);
    try {
      const response = await reviewResultBatch(batchId, {
        action: currentStatus ? "REJECT" : "PUBLISH",
        comments: currentStatus
          ? "Unpublishing result"
          : "Publishing result for students to view",
      });
      if (response.success) {
        toast.success(
          `Results ${currentStatus ? "unpublished" : "published"} for this class`,
        );
        await fetchClassArmResults();
      } else {
        toast.error(
          response.message || "Failed to update class publish status",
        );
      }
    } catch (error) {
      console.error("Error publishing class result:", error);
      toast.error("An error occurred");
    } finally {
      setPublishing(null);
    }
  };

  const toggleExpand = (classId: string) => {
    setExpandedClass(expandedClass === classId ? null : classId);
  };

  const selectedSession = sessions.find((s) => s.id === selectedSessionId);
  const selectedTerm = terms.find((t) => t.id === selectedTermId);

  const mapStatus = (
    status: string,
  ): "PENDING" | "GENERATED" | "PUBLISHED" | "APPROVED" => {
    switch (status) {
      case "PUBLISHED":
        return "PUBLISHED";
      case "APPROVED":
        return "APPROVED";
      case "GENERATED_PENDING_APPROVAL":
        return "GENERATED";
      case "GENERATED":
        return "GENERATED";
      default:
        return "PENDING";
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PUBLISHED":
        return {
          text: "Published",
          color: "text-green-500",
          bgColor: "bg-green-500/10",
          icon: Globe,
        };
      case "APPROVED":
        return {
          text: "Approved",
          color: "text-blue-500",
          bgColor: "bg-blue-500/10",
          icon: CheckCircle,
        };
      case "GENERATED":
        return {
          text: "Generated",
          color: "text-yellow-500",
          bgColor: "bg-yellow-500/10",
          icon: Clock,
        };
      default:
        return {
          text: "Pending",
          color: "text-gray-500",
          bgColor: "bg-gray-500/10",
          icon: AlertCircle,
        };
    }
  };

  const publishedCount = classArms.filter((c) => c.isPublished).length;
  const totalCount = classArms.length;

  // Check if all classes are approved
  const allApproved = classArms.every(
    (c) => c.status === "APPROVED" || c.status === "PUBLISHED",
  );

  return (
    <MainLayout>
      <div className="p-4 md:p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-text-primary">
            Result Publish
          </h1>
          <p className="text-text-secondary mt-1">
            Manage result publishing for different classes
          </p>
        </div>

        {/* Session and Term Selection */}
        <div className="bg-surface rounded-xl border border-border p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">
                Academic Session *
              </label>
              <select
                value={selectedSessionId}
                onChange={(e) => setSelectedSessionId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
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
              <label className="block text-sm font-medium text-text-primary mb-1.5">
                Term *
              </label>
              <select
                value={selectedTermId}
                onChange={(e) => setSelectedTermId(e.target.value)}
                disabled={!selectedSessionId || loadingTerms}
                className="w-full px-3 py-2 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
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
        </div>

        {/* Global Publish Toggle */}
        {selectedSessionId && selectedTermId && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-surface rounded-xl border border-border p-5"
          >
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex items-center gap-3">
                {isResultCheckingActive ? (
                  <Globe className="w-6 h-6 text-green-500" />
                ) : (
                  <GlobeLock className="w-6 h-6 text-yellow-500" />
                )}
                <div>
                  <h2 className="text-lg font-semibold text-text-primary">
                    Result Checking
                  </h2>
                  <p className="text-sm text-text-secondary">
                    {isResultCheckingActive
                      ? "Students can access their results"
                      : "Students cannot access their results"}
                  </p>
                  {!allApproved && !isResultCheckingActive && (
                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      Some classes need approval before publishing
                    </p>
                  )}
                </div>
              </div>

              <button
                onClick={handleActivateResultChecking}
                disabled={
                  publishingAll || (!isResultCheckingActive && !allApproved)
                }
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-white font-medium transition-all ${
                  isResultCheckingActive
                    ? "bg-red-500 hover:bg-red-600"
                    : "bg-green-500 hover:bg-green-600"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {publishingAll ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : isResultCheckingActive ? (
                  <>
                    <PowerOff className="w-4 h-4" />
                    Deactivate Result Checking
                  </>
                ) : (
                  <>
                    <Power className="w-4 h-4" />
                    Activate Result Checking
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}

        {/* Class Arms List */}
        {selectedSessionId && selectedTermId && (
          <div className="space-y-4">
            {/* Header with stats */}
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-text-primary">
                Class Results
              </h2>
              <div className="flex gap-3 text-sm text-text-secondary">
                <span>
                  Published: {publishedCount}/{totalCount}
                </span>
                {!loading && totalCount > 0 && (
                  <button
                    onClick={() => {
                      toast.error("Feature not implemented yet");
                    }}
                    disabled={publishingAll}
                    className="text-primary hover:text-primary-hover transition-colors"
                  >
                    Publish All Approved
                  </button>
                )}
              </div>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
              </div>
            )}

            {/* Class Cards */}
            {!loading && (
              <div className="space-y-3">
                {classArms.length === 0 ? (
                  <div className="bg-surface-secondary rounded-xl border border-border p-8 text-center">
                    <FileText className="w-12 h-12 text-text-tertiary mx-auto mb-3" />
                    <p className="text-text-secondary">
                      No class results found
                    </p>
                  </div>
                ) : (
                  classArms.map((classArm) => {
                    console.log(classArm);
                    const statusConfig = getStatusBadge(classArm.status);
                    const StatusIcon = statusConfig.icon;
                    const isExpanded = expandedClass === classArm.id;
                    const isApproved =
                      classArm.status === "APPROVED" ||
                      classArm.status === "PUBLISHED";
                    const canPublish = isApproved;

                    return (
                      <motion.div
                        key={classArm.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-surface rounded-xl border border-border overflow-hidden hover:shadow-sm transition-shadow"
                      >
                        <div
                          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 p-4 cursor-pointer hover:bg-surface-secondary/50 transition-colors"
                          onClick={() => toggleExpand(classArm.id)}
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                              <Users className="w-4 h-4 text-text-secondary" />
                              <div>
                                <h3 className="font-medium text-text-primary">
                                  {classArm.name}
                                </h3>
                                <p className="text-xs text-text-secondary">
                                  {classArm.totalStudents} students
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            {/* Status Badge */}
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.bgColor} ${statusConfig.color}`}
                            >
                              <StatusIcon className="w-3 h-3" />
                              {statusConfig.text}
                            </span>

                            {/* Publish Toggle - Disabled if not approved */}
                            {classArm.isPublished ? (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  console.log(classArm)
                                  handleToggleClassPublish(
                                    classArm.batchId,
                                    classArm.id,
                                    classArm.isPublished,
                                  );
                                }}
                                disabled={publishing === classArm.id}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {publishing === classArm.id ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <>
                                    <GlobeLock className="w-3 h-3" />
                                    Unpublish
                                  </>
                                )}
                              </button>
                            ) : canPublish ? (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleClassPublish(
                                    classArm.batchId,
                                    classArm.id,
                                    classArm.isPublished,
                                  );
                                }}
                                disabled={publishing === classArm.id}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-green-500/10 text-green-500 hover:bg-green-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {publishing === classArm.id ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <>
                                    <Globe className="w-3 h-3" />
                                    Publish
                                  </>
                                )}
                              </button>
                            ) : (
                              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-500/10 text-gray-500 cursor-not-allowed">
                                <Lock className="w-3 h-3" />
                                Not Approved
                              </div>
                            )}

                            {/* Expand Button */}
                            <button
                              className="p-1 hover:bg-surface-secondary rounded-lg transition-colors"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleExpand(classArm.id);
                              }}
                            >
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4 text-text-secondary" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-text-secondary" />
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Expanded Content */}
                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="px-4 py-3 bg-surface-secondary/50 border-t border-border space-y-2">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                  <div>
                                    <p className="text-xs text-text-secondary">
                                      Class
                                    </p>
                                    <p className="text-sm font-medium text-text-primary">
                                      {classArm.name}
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-text-secondary">
                                      Students
                                    </p>
                                    <p className="text-sm font-medium text-text-primary">
                                      {classArm.totalStudents}
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-text-secondary">
                                      Status
                                    </p>
                                    <p
                                      className={`text-sm font-medium ${statusConfig.color}`}
                                    >
                                      {statusConfig.text}
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-text-secondary">
                                      Last Published
                                    </p>
                                    <p className="text-sm font-medium text-text-primary">
                                      {classArm.lastPublished
                                        ? new Date(
                                            classArm.lastPublished,
                                          ).toLocaleDateString()
                                        : "Never"}
                                    </p>
                                  </div>
                                </div>
                                {!canPublish && (
                                  <div className="flex items-center gap-2 p-2 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                                    <AlertCircle className="w-3.5 h-3.5 text-yellow-500" />
                                    <p className="text-xs text-yellow-500">
                                      This class needs to be approved before it
                                      can be published
                                    </p>
                                  </div>
                                )}
                                <div className="flex gap-2 pt-2">
                                  <button
                                    onClick={() => {
                                      toast(
                                        `Viewing details for ${classArm.name}`,
                                      );
                                    }}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-text-primary hover:bg-surface-secondary transition-colors text-sm"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    View Details
                                  </button>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        )}

        {/* Info Section */}
        <div className="bg-primary/5 rounded-xl border border-primary/20 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-primary mb-1">
                About Result Publishing
              </h3>
              <p className="text-xs text-text-secondary">
                Only classes with{" "}
                <span className="font-medium text-primary">Approved</span>{" "}
                status can be published. Classes with{" "}
                <span className="font-medium text-yellow-500">Generated</span>{" "}
                or <span className="font-medium text-gray-500">Pending</span>{" "}
                status need to be approved first.
              </p>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default ResultPublish;
