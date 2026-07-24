import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Loader2,
  User,
  FileText,
  CheckCircle,
  School,
  Printer,
  Key,
  AlertCircle,
  Eye,
  EyeOff,
  Trophy,
  Star,
  BookOpen,
  Book,
  FileX,
  Award,
  Hash,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import toast from "react-hot-toast";
import { useResultStore } from "../store/resultStore";
import { useSessionStore } from "../store/sessionStore";
import { useSessionTermsStore } from "../store/sessionTermsStore";
import schoolData from "../config/school.info";
import { usePrintStore } from "../store/printStore";

interface ResultData {
  id: string;
  studentName: string;
  classArmId: string;
  admissionNumber: string;
  className: string;
  term: string;
  session: string;
  totalScore: number;
  average: number;
  position: number;
  grade: string;
  principalRemark: string;
  teacherRemark: string;
  subjects: {
    subjectName: string;
    score: number;
    grade: string;
  }[];
}

const ResultChecker = () => {
  const navigate = useNavigate();
  const { sessions, fetchSessions } = useSessionStore();
  const { fetchSessionTerm } = useSessionTermsStore();
  const { checkStudentResultWithPin } = useResultStore();

  const [admissionNumber, setAdmissionNumber] = useState<string>("");
  const [serialNumber, setSerialNumber] = useState<string>("");
  const [pin, setPin] = useState<string>("");
  const [showPin, setShowPin] = useState<boolean>(false);
  const [checking, setChecking] = useState<boolean>(false);
  const [result, setResult] = useState<ResultData | null>(null);
  const [showResult, setShowResult] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [currentSession, setCurrentSession] = useState<string>("");
  const [currentTerm, setCurrentTerm] = useState<string>("");
  const [sessionName, setSessionName] = useState<string>("");
  const [termName, setTermName] = useState<string>("");
  const [loadingTerm, setLoadingTerm] = useState<boolean>(false);
  const { getReportCard } = usePrintStore();
  // Fetch sessions on mount
  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // Fetch current term when session changes
  const fetchCurrentTerm = useCallback(
    async (sessionId: string) => {
      setLoadingTerm(true);
      try {
        const response = await fetchSessionTerm(sessionId);
        if (response.success) {
          const currentTerm = response.data.find((term: any) => term.isCurrent);
          if (currentTerm) {
            setCurrentTerm(currentTerm.id);
            setTermName(currentTerm.name.replace(/_/g, " "));
          } else if (response.data.length > 0) {
            // If no current term, use the first one
            setCurrentTerm(response.data[0].id);
            setTermName(response.data[0].name.replace(/_/g, " "));
          }
        }
      } catch (error) {
        console.error("Error fetching terms:", error);
      } finally {
        setLoadingTerm(false);
      }
    },
    [fetchSessionTerm],
  );

  // Auto-determine current session
  useEffect(() => {
    if (sessions.length > 0) {
      const current = sessions.find((s) => s.isCurrent);
      if (current) {
        setCurrentSession(current.id);
        setSessionName(current.name);
        fetchCurrentTerm(current.id);
      } else if (sessions.length > 0) {
        setCurrentSession(sessions[0].id);
        setSessionName(sessions[0].name);
        fetchCurrentTerm(sessions[0].id);
      }
    }
  }, [sessions, fetchCurrentTerm]);

  const handleCheckResult = async () => {
    // Validate inputs
    if (!admissionNumber.trim()) {
      setError("Please enter your admission number");
      toast.error("Please enter your admission number");
      return;
    }
    if (!serialNumber.trim()) {
      setError("Please enter your serial number");
      toast.error("Please enter your serial number");
      return;
    }
    if (!pin.trim()) {
      setError("Please enter your result PIN");
      toast.error("Please enter your result PIN");
      return;
    }
    if (pin.length < 8) {
      setError("PIN must be at least 8 characters");
      toast.error("PIN must be at least 8 characters");
      return;
    }
    if (!currentSession) {
      setError("No active session found. Please contact the school.");
      toast.error("No active session found");
      return;
    }

    setChecking(true);
    setError("");
    setResult(null);
    setShowResult(false);

    try {
      const response = await checkStudentResultWithPin({
        admissionNumber: admissionNumber.trim().toUpperCase(),
        serialNumber: serialNumber.trim().toUpperCase(),
        pin: pin.trim().toUpperCase(),
        academicSessionId: currentSession,
        termId: currentTerm,
      });

      if (response.success) {
        setResult(response.data);
        setShowResult(true);
        if (response.data.term) {
          setTermName(response.data.term);
        }
      } else {
        setError(
          response.message || "Invalid admission number, serial number, or PIN",
        );
        setResult(null);
        setShowResult(false);
      }
    } catch (error) {
      console.error("Error checking result:", error);
      setError(
        "An error occurred while checking your result. Please try again.",
      );
      toast.error("An error occurred. Please try again.");
    } finally {
      setChecking(false);
    }
  };
const [printing, setPrinting] = useState<boolean>(false);
  const handlePrint = async() => {
    if (!result) return;
    setPrinting(true)
   try{
    await getReportCard({
      admissionNumber: result.admissionNumber,
      academicSessionId: currentSession,
      termId: currentTerm,
      classArmId: result.classArmId,
    });
   }catch(error){
    toast.error("Failed to fetch report card. Please try again.");
   }finally{
    setPrinting(false)
   }
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case "A":
        return "text-green-500 bg-green-500/10 border-green-500/20";
      case "B":
        return "text-blue-500 bg-blue-500/10 border-blue-500/20";
      case "C":
        return "text-yellow-500 bg-yellow-500/10 border-yellow-500/20";
      case "D":
        return "text-orange-500 bg-orange-500/10 border-orange-500/20";
      case "F":
        return "text-red-500 bg-red-500/10 border-red-500/20";
      default:
        return "text-gray-500 bg-gray-500/10 border-gray-500/20";
    }
  };

  const getGradeIcon = (grade: string) => {
    switch (grade) {
      case "A":
        return Trophy;
      case "B":
        return Star;
      case "C":
        return BookOpen;
      case "D":
        return Book;
      case "F":
        return FileX;
      default:
        return Award;
    }
  };

  const GradeIcon = result ? getGradeIcon(result.grade) : Award;

  return (
    <div className="min-h-screen bg-surface-secondary p-4 md:p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header with School Name */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <School className="w-8 h-8 text-primary" />
            <h1 className="text-2xl md:text-3xl font-bold text-primary">
              {schoolData.name}
            </h1>
          </div>
          <div className="w-20 h-1 bg-primary/30 mx-auto rounded-full mb-3"></div>
          <h2 className="text-xl md:text-2xl font-bold text-text-primary">
            Check Your Results
          </h2>
          <p className="text-text-secondary mt-1 text-sm">
            Enter your admission number, serial number, and PIN to view your
            results
          </p>
          {sessionName && (
            <p className="text-xs text-text-secondary mt-1">
              Current Session:{" "}
              <span className="font-medium text-text-primary">
                {sessionName}
              </span>
            </p>
          )}
        </div>

        {/* Search Form */}
        <div className="bg-surface rounded-xl border border-border p-5 md:p-6 shadow-sm">
          <div className="space-y-4">
            {/* Session Info - Read-only display */}
            {currentSession && (
              <div className="bg-primary/5 rounded-lg p-2 px-3 border border-primary/20 flex items-center justify-center gap-2">
                <School className="w-4 h-4 text-primary" />
                <span className="text-sm text-text-secondary">
                  Checking results for:{" "}
                  <span className="font-medium text-text-primary">
                    {sessionName}
                  </span>
                </span>
                <span className="text-xs text-text-secondary">•</span>
                <span className="text-sm text-text-secondary">
                  Term:{" "}
                  <span className="font-medium text-text-primary">
                    {loadingTerm ? (
                      <Loader2 className="w-3 h-3 animate-spin inline" />
                    ) : (
                      termName.replace("_", " ") || "Current"
                    )}
                  </span>
                </span>
              </div>
            )}

            {/* Admission Number */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">
                Admission Number *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
                <input
                  type="text"
                  value={admissionNumber}
                  onChange={(e) =>
                    setAdmissionNumber(e.target.value.toUpperCase())
                  }
                  placeholder="Enter your admission number..."
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
                  onKeyDown={(e) => e.key === "Enter" && handleCheckResult()}
                  autoFocus
                />
              </div>
            </div>

            {/* Serial Number */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">
                Serial Number *
              </label>
              <div className="relative">
                <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
                <input
                  type="text"
                  value={serialNumber}
                  onChange={(e) =>
                    setSerialNumber(e.target.value.toUpperCase())
                  }
                  placeholder="Enter your serial number..."
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
                  onKeyDown={(e) => e.key === "Enter" && handleCheckResult()}
                />
              </div>
              <p className="text-xs text-text-secondary mt-1.5">
                Your serial number is printed on your result slip
              </p>
            </div>

            {/* PIN */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">
                Result PIN *
              </label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
                <input
                  type={showPin ? "text" : "password"}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.toUpperCase())}
                  placeholder="Enter your result PIN..."
                  className="w-full pl-9 pr-12 py-2.5 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
                  onKeyDown={(e) => e.key === "Enter" && handleCheckResult()}
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-text-secondary hover:text-text-primary transition-colors"
                >
                  {showPin ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-xs text-text-secondary mt-1.5">
                Enter the PIN provided by your school to access your results
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-500/10 rounded-lg p-3 border border-red-500/20 flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                <p className="text-sm text-red-500">{error}</p>
              </motion.div>
            )}

            {/* Check Button */}
            <button
              onClick={handleCheckResult}
              disabled={
                checking ||
                !admissionNumber.trim() ||
                !serialNumber.trim() ||
                !pin.trim() ||
                !currentSession ||
                loadingTerm
              }
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-primary text-white font-medium hover:bg-primary-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {checking ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Checking Result...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  Check Result
                </>
              )}
            </button>
          </div>

          {/* Help Text */}
          <div className="mt-4 pt-4 border-t border-border text-center">
            <p className="text-xs text-text-secondary">
              Your serial number and PIN were provided by the school. If you
              don't have them, please contact the school administration.
            </p>
          </div>
        </div>

        {/* Result Display */}
        <AnimatePresence>
          {showResult && result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-surface rounded-xl border border-border overflow-hidden shadow-sm"
            >
              {/* Result Header with School Name */}
              <div className="p-4 bg-primary/5 border-b border-border text-center">
                <h3 className="text-sm font-semibold text-primary">
                  {schoolData.name}
                </h3>
                <p className="text-xs text-text-secondary">
                  Student Result Report
                </p>
                <p className="text-xs text-text-secondary mt-1">
                  {result.term} • {result.session}
                </p>
              </div>

              {/* Student Header */}
              <div className="p-5 border-b border-border">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-text-primary flex items-center gap-2">
                      {result.studentName}
                      <span
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-full border ${getGradeColor(result.grade)}`}
                      >
                        <GradeIcon className="w-4 h-4" />
                      </span>
                    </h2>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      <span className="text-sm text-text-secondary">
                        <span className="font-medium">Admission:</span>{" "}
                        {result.admissionNumber}
                      </span>
                      <span className="w-1 h-1 rounded-full bg-text-secondary"></span>
                      <span className="text-sm text-text-secondary">
                        <span className="font-medium">Class:</span>{" "}
                        {result.className}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-5 border-b border-border">
                <div className="bg-surface-secondary rounded-lg p-3 text-center border border-border">
                  <p className="text-xs text-text-secondary">Total Score</p>
                  <p className="text-xl font-bold text-text-primary">
                    {result.totalScore}
                  </p>
                </div>
                <div className="bg-surface-secondary rounded-lg p-3 text-center border border-border">
                  <p className="text-xs text-text-secondary">Average</p>
                  <p className="text-xl font-bold text-primary">
                    {result.average}%
                  </p>
                </div>
                <div className="bg-surface-secondary rounded-lg p-3 text-center border border-border">
                  <p className="text-xs text-text-secondary">Position</p>
                  <p className="text-xl font-bold text-yellow-500">
                    #{result.position}
                  </p>
                </div>
                <div className="bg-surface-secondary rounded-lg p-3 text-center border border-border">
                  <p className="text-xs text-text-secondary">Grade</p>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold border ${getGradeColor(result.grade)}`}
                  >
                    <GradeIcon className="w-3.5 h-3.5" />
                    {result.grade}
                  </span>
                </div>
              </div>

              {/* Subjects Table */}
              <div className="p-5">
                <h3 className="text-sm font-semibold text-text-primary mb-3 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-text-secondary" />
                  Subject Scores
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-surface-secondary border-b border-border">
                        <th className="px-3 py-2.5 text-left text-xs font-semibold text-text-primary">
                          #
                        </th>
                        <th className="px-3 py-2.5 text-left text-xs font-semibold text-text-primary">
                          Subject
                        </th>
                        <th className="px-3 py-2.5 text-center text-xs font-semibold text-text-primary">
                          Score
                        </th>
                        <th className="px-3 py-2.5 text-center text-xs font-semibold text-text-primary">
                          Grade
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {result.subjects.map((subject, index) => {
                        const SubjectGradeIcon = getGradeIcon(subject.grade);
                        return (
                          <motion.tr
                            key={index}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="hover:bg-surface-secondary transition-colors"
                          >
                            <td className="px-3 py-2.5 text-sm text-text-secondary">
                              {index + 1}
                            </td>
                            <td className="px-3 py-2.5 text-sm text-text-primary font-medium">
                              {subject.subjectName}
                            </td>
                            <td className="px-3 py-2.5 text-center text-sm font-medium text-text-primary">
                              {subject.score}
                            </td>
                            <td className="px-3 py-2.5 text-center">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold border ${getGradeColor(subject.grade)}`}
                              >
                                <SubjectGradeIcon className="w-3 h-3" />
                                {subject.grade}
                              </span>
                            </td>
                          </motion.tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="bg-surface-secondary border-t border-border">
                        <td
                          colSpan={4}
                          className="px-3 py-2.5 text-right text-sm font-medium text-text-primary"
                        >
                          Total: {result.totalScore}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Remark */}
              <div className="px-5 py-3 bg-surface-secondary border-t border-border flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                <p className="text-sm text-text-primary">
                  <span className="font-medium">Principal Remark:</span>{" "}
                  {result.principalRemark}
                </p>

                <p className="text-sm text-text-primary">
                  <span className="font-medium">Teacher Remark:</span>{" "}
                  {result.teacherRemark}
                </p>
              </div>

              {/* Print Button */}
              <div className="px-5 py-3 border-t border-border flex justify-end">
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-text-primary hover:bg-surface-secondary transition-colors text-sm"
                >
                  {printing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Printing...</span>
                    </>
                  ) : (
                    <>
                      <Printer className="w-4 h-4" />
                      <span>Print Result</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* No Result Found / Initial State */}
        {!checking && !showResult && !error && (
          <div className="bg-surface-secondary rounded-xl border border-border p-8 text-center">
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-text-primary mb-2">
                Enter Your Details
              </h3>
              <p className="text-text-secondary text-sm max-w-md">
                Enter your admission number, serial number, and the PIN provided
                by your school to view your results.
              </p>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center text-xs text-text-secondary border-t border-border pt-4 mt-4">
          <p>
            © {new Date().getFullYear()} {schoolData.name}. All rights reserved.
          </p>
          <p className="mt-1 text-text-tertiary">Powered by ghostware System</p>
        </div>
      </div>
    </div>
  );
};

export default ResultChecker;
