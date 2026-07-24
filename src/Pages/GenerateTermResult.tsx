import React, { useState, useEffect, useCallback } from "react";
import MainLayout from "../Layout/MainLayout";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  FileBarChart,
  CheckCircle,
  AlertCircle,
  XCircle,
  Clock,
  Eye,
  Send,
} from "lucide-react";
import { useSessionStore } from "../store/sessionStore";
import { useSessionTermsStore } from "../store/sessionTermsStore";
import useClassStore from "../store/classStore";
import { useResultStore } from "../store/resultStore";
import { motion } from "motion/react";
import toast from "react-hot-toast";

interface Subject {
  id: string;
  name: string;
}

interface TermResultResponse {
  ready: boolean;
  totalSubjects: number;
  approvedSubjects: number;
  pendingSubjects: Subject[];
  missingSubjects: Subject[];
  id?: string;
}

const GenerateTermResult = () => {
  const navigate = useNavigate();
  const { sessions, fetchSessions } = useSessionStore();
  const { fetchSessionTerm } = useSessionTermsStore();
  const { fetchClassArms, classArms } = useClassStore();
  const { generateTermResult } = useResultStore();

  const [selectedSessionId, setSelectedSessionId] = useState<string>("");
  const [selectedTermId, setSelectedTermId] = useState<string>("");
  const [selectedClassArmId, setSelectedClassArmId] = useState<string>("");
  const [terms, setTerms] = useState<any[]>([]);
  const [loadingTerms, setLoadingTerms] = useState<boolean>(false);
  const [generating, setGenerating] = useState<boolean>(false);
  const [approving, setApproving] = useState<boolean>(false);
  const [preview, setPreview] = useState<TermResultResponse | null>(null);
  const [error, setError] = useState<string>("");
  const [errorData, setErrorData] = useState<TermResultResponse | null>(null);

  // Fetch sessions on mount
  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // Fetch class arms when component mounts
  useEffect(() => {
    fetchClassArms();
  }, [fetchClassArms]);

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
      setPreview(null);
      setError("");
      setErrorData(null);
    }
  }, [selectedSessionId, runTermFetch]);

  // Generate/Check term results - this single API call does both
  const handleGenerate = async () => {
    if (!selectedSessionId) {
      toast.error("Please select a session");
      return;
    }
    if (!selectedTermId) {
      toast.error("Please select a term");
      return;
    }
    if (!selectedClassArmId) {
      toast.error("Please select a class");
      return;
    }

    setGenerating(true);
    setError("");
    setErrorData(null);
    try {
      const response = await generateTermResult({
        academicSessionId: selectedSessionId,
        termId: selectedTermId,
        classArmId: selectedClassArmId,
      });

      if (response.success) {
        setPreview(response.data);
      } else {
        setPreview(null);
        setErrorData(response.data[0]);
        setError(response.message || "Failed to generate term results");
      }
    } catch (error: any) {
      console.error("Error processing results:", error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "An error occurred while processing results";
      setError(errorMessage);
      setPreview(null);
    } finally {
      setGenerating(false);
    }
  };

  // Approve term results (when already generated)

  const selectedSession = sessions.find((s) => s.id === selectedSessionId);
  const selectedTerm = terms.find((t) => t.id === selectedTermId);
  const selectedClass = classArms.find((c) => c.id === selectedClassArmId);

  // Status flags based on API response
  const isGenerated = preview?.ready === true;
  const hasProblems =
    errorData &&
    !errorData.ready &&
    (errorData.pendingSubjects?.length > 0 ||
      errorData.missingSubjects?.length > 0);
  const hasPendingSubjects =
    errorData && errorData?.pendingSubjects?.length > 0;
  const hasMissingSubjects =
    errorData && errorData?.missingSubjects?.length > 0;

  return (
    <MainLayout>
      <div className="p-4 md:p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-lg bg-surface-secondary hover:bg-surface transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-text-primary" />
            </button>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-text-primary">
                Term Result Management
              </h1>
              <p className="text-text-secondary text-sm">
                Generate and approve term results for students
              </p>
            </div>
          </div>
        </div>

        {/* Selection Form */}
        <div className="bg-surface rounded-xl border border-border p-6">
          <h2 className="text-lg font-semibold text-text-primary mb-4">
            Select Criteria
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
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

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Class *
              </label>
              <select
                value={selectedClassArmId}
                onChange={(e) => setSelectedClassArmId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
              >
                <option value="">Select a class</option>
                {classArms.map((classArm) => (
                  <option key={classArm.id} value={classArm.id}>
                      {classArm.classLevel?.name || ""}{classArm.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedSessionId && selectedTermId && selectedClassArmId && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-surface-secondary rounded-lg border border-border mb-6"
            >
              <h3 className="text-sm font-semibold text-text-primary mb-2">
                Selection Summary
              </h3>
              <div className="space-y-1 text-sm text-text-secondary">
                <p>
                  • Session:{" "}
                  <span className="text-text-primary font-medium">
                    {selectedSession?.name}
                  </span>
                </p>
                <p>
                  • Term:{" "}
                  <span className="text-text-primary font-medium">
                    {selectedTerm?.name?.replace(/_/g, " ")}
                  </span>
                </p>
                <p>
                  • Class:{" "}
                  <span className="text-text-primary font-medium">
                    {selectedClass?.name} - {selectedClass?.classLevel?.name}
                  </span>
                </p>
              </div>
            </motion.div>
          )}

          <div className="flex justify-end">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleGenerate}
              disabled={
                !selectedSessionId ||
                !selectedTermId ||
                !selectedClassArmId ||
                generating
              }
              className="flex items-center gap-2 px-6 py-2 rounded-lg bg-primary text-white font-medium hover:bg-primary-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <FileBarChart className="w-4 h-4" />
                  Generate Term Results
                </>
              )}
            </motion.button>
          </div>
        </div>

        {/* Error Display with Missing Subjects List */}
        {(error || errorData) && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-500/10 rounded-xl border border-red-500/20 overflow-hidden"
          >
            <div className="p-4 bg-red-500/5 border-b border-red-500/20">
              <div className="flex items-start gap-3">
                <XCircle className="w-5 h-5 text-red-500 mt-0.5" />
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-red-500">
                    Cannot Generate Term Results
                  </h3>
                  <p className="text-sm text-red-500/80 mt-1">
                    {error ||
                      "Please resolve the issues below before generating term results"}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setError("");
                    setErrorData(null);
                  }}
                  className="text-red-500 hover:text-red-600 transition-colors"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Statistics in Error State */}
            {errorData && (
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-surface-secondary rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-text-primary">
                      {errorData.totalSubjects}
                    </p>
                    <p className="text-xs text-text-secondary">
                      Total Subjects
                    </p>
                  </div>
                  <div className="bg-surface-secondary rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-green-500">
                      {errorData.approvedSubjects}
                    </p>
                    <p className="text-xs text-text-secondary">Approved</p>
                  </div>
                  <div className="bg-surface-secondary rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-yellow-500">
                      {errorData.pendingSubjects?.length || 0}
                    </p>
                    <p className="text-xs text-text-secondary">Pending</p>
                  </div>
                </div>

                {/* Missing Subjects List */}
                {hasMissingSubjects && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <XCircle className="w-4 h-4 text-red-500" />
                      <h3 className="text-sm font-semibold text-red-500">
                        Missing Subjects ({errorData.missingSubjects.length})
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                      {errorData.missingSubjects.map((subject) => (
                        <div
                          key={subject.id}
                          className="flex items-center gap-2 p-2 bg-red-500/10 rounded-lg border border-red-500/20"
                        >
                          <XCircle className="w-3 h-3 text-red-500" />
                          <span className="text-sm text-red-500">
                            {subject.name}
                          </span>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-red-500/80 mt-2">
                      ⚠️ Teachers need to submit results for these subjects
                      before term results can be generated.
                    </p>
                  </div>
                )}

                {/* Pending Subjects List */}
                {hasPendingSubjects && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-yellow-500" />
                      <h3 className="text-sm font-semibold text-yellow-500">
                        Pending Approval ({errorData.pendingSubjects.length})
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                      {errorData.pendingSubjects.map((subject) => (
                        <div
                          key={subject.id}
                          className="flex items-center gap-2 p-2 bg-yellow-500/10 rounded-lg border border-yellow-500/20"
                        >
                          <Clock className="w-3 h-3 text-yellow-500" />
                          <span className="text-sm text-yellow-500">
                            {subject.name}
                          </span>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-yellow-500/80 mt-2">
                      ⏳ These subjects have been submitted but need your
                      approval.
                    </p>
                  </div>
                )}

                {/* Action Button */}
                <div className="flex justify-end pt-4 border-t border-red-500/20">
                  <button
                    onClick={() => navigate("/admin/results-manage")}
                    className="px-6 py-2 rounded-lg bg-yellow-500 text-white font-medium hover:bg-yellow-600 transition-all"
                  >
                    Review Pending Subjects
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Response Preview - Shows after successful generation */}
        {preview && preview.ready && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-surface rounded-xl border border-border overflow-hidden"
          >
            {/* Status Header */}
            <div className="px-6 py-4 bg-blue-500/10 border-b border-blue-500/20">
              <div className="flex items-center gap-3">
                <Clock className="w-6 h-6 text-blue-500" />
                <div>
                  <h2 className="text-lg font-semibold text-text-primary">
                    Results Generated - Pending Approval
                  </h2>
                  <p className="text-sm text-text-secondary mt-0.5">
                    Term results have been generated and are waiting for your
                    approval
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-surface-secondary rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-text-primary">
                    {preview.totalSubjects}
                  </p>
                  <p className="text-xs text-text-secondary">Total Subjects</p>
                </div>
                <div className="bg-surface-secondary rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-green-500">
                    {preview.approvedSubjects}
                  </p>
                  <p className="text-xs text-text-secondary">Approved</p>
                </div>
                <div className="bg-surface-secondary rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-yellow-500">
                    {preview.pendingSubjects?.length || 0}
                  </p>
                  <p className="text-xs text-text-secondary">Pending</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-border">
                <button
                  onClick={() => navigate(`/admin/results/term/${preview.id}`)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-text-primary hover:bg-surface-secondary transition-colors"
                >
                  <Eye className="w-4 h-4" />
                  View Results
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Information Card */}
        <div className="bg-primary/5 rounded-xl border border-primary/20 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-primary mb-1">
                How It Works
              </h3>
              <div className="text-xs text-text-secondary space-y-1">
                <p>1. Select session, term, and class</p>
                <p>
                  2. Click "Generate Term Results" - system automatically checks
                  all subjects
                </p>
                <p>
                  3. If issues exist, you'll see missing/pending subjects listed
                </p>
                <p>
                  4. If all subjects are ready, results are generated
                  immediately
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default GenerateTermResult;
