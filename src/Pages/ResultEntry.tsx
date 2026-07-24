import React, { useEffect, useState } from "react";
import MainLayout from "../Layout/MainLayout";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useSessionStore } from "../store/sessionStore";
import {
  type TermInterface,
  useSessionTermsStore,
} from "../store/sessionTermsStore";
import useClassStore from "../store/classStore";
import { Loader2, Save, Edit, Plus, X, ArrowLeft, Send } from "lucide-react";
import { useResultStore } from "../store/resultStore";
import { AnimatePresence, motion } from "motion/react";
import toast from "react-hot-toast";
import TableInput from "../components/inputs/TableInput";
import type { ErrorResponse } from "../interface/error";
import { useAuthStore } from "../store/authStore";
import type { SubjectResultInterface } from "../interface/result.interface";
import SearchInput from "../components/SearchInput";

const ResultEntry = () => {
  const location = useLocation();
  const { subjectId } = useParams();
  const [metaData, setMetaData] = React.useState<{
    subjectId: string;
    classArmId: string;
    subjectName: string;
    className: string;
    timestamp: string;
  } | null>(null);
  const [selectedSession, setSelectedSession] = React.useState<string>("");
  const [selectedTerm, setSelectedTerm] = React.useState<string>("");
  const [terms, setTerms] = useState<TermInterface[] | null>(null);
  const [loadingTerm, setLoadingTerm] = useState<boolean>(false);
  const [loadingResult, setLoadingResult] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [editingRow, setEditingRow] = useState<string | null>(null);
  const [editedResults, setEditedResults] = useState<Record<string, any>>({});
  const [showAddRow, setShowAddRow] = useState<boolean>(false);
  const [results, setResults] = useState<SubjectResultInterface[]>([]);
  const [displayedResults, setDisplayedResults] = useState<
    SubjectResultInterface[]
  >([]);
  const [error, setError] = useState<{
    error: boolean;
    message: string | null;
  }>({ error: false, message: null });

  const getMetaData = (key: string) => {
    if (subjectId) {
      const data = localStorage.getItem(`${key}_${subjectId}`);
      return data ? JSON.parse(data) : null;
    }
    return null;
  };

  // Reset all state when subjectId changes
  const resetState = () => {
    setSelectedSession("");
    setSelectedTerm("");
    setTerms(null);
    setEditingRow(null);
    setEditedResults({});
    setShowAddRow(false);
    setApiErrors([]);
    setFormData({
      termId: "",
      classArmId: "",
      academicSessionId: "",
      subjectId: "",
      studentId: "",
      test1: 0,
      test2: 0,
      exam: 0,
    });
  };

  useEffect(() => {
    if (location.state?.subjectId) {
      localStorage.setItem(
        `key_${location.state.subjectId}`,
        JSON.stringify(location.state),
      );
      setMetaData(location.state);
      resetState();
      return;
    }

    if (subjectId) {
      const stored = localStorage.getItem(`key_${subjectId}`);
      if (stored) {
        setMetaData(JSON.parse(stored));
        resetState();
      }
    }
  }, [location.state, subjectId]);

  const {
    subjectId: stateSubjectId,
    classArmId,
    subjectName,
    className,
  } = metaData || {};

  const { fetchSessions, sessions } = useSessionStore();
  const { fetchSessionTerm } = useSessionTermsStore();
  const { fetchClassStudents } = useClassStore();
  const [mutable, setMutable] = useState<boolean>(true);
  const navigate = useNavigate();
  const {
    subjectResult,
    fetchSubjectResults,
    createSubjectResult,
    submitResultBatch,
    clearSubjectResult,
  } = useResultStore();
  const { user } = useAuthStore();
  const [classStudent, setClassStudent] = React.useState<any[]>([]);
  useEffect(() => {
    setResults(subjectResult);
  }, [subjectResult]);
  const handleBatchSubmit = async () => {
    if (results.length === 0) {
      return toast.error("No result to submit");
    }
    const resultIds = results.map((r) => r.id);
    await submitResultBatch({
      userId: user?.id || "",
      resultIds,
    });
  };

  const loadData = async () => {
    await Promise.all([
      fetchSessions(),
      fetchClassStudents(classArmId || ""),
    ]).then(([sessionRes, studentsRes]) => {
      if (studentsRes.success) {
        setClassStudent(studentsRes.data);
      }
    });
  };

  useEffect(() => {
    if (stateSubjectId && classArmId) {
      clearSubjectResult();
      setLoading(true);
      try {
        loadData();
      } finally {
        setLoading(false);
      }
    }
  }, [stateSubjectId, classArmId]);

  const runTermFetch = async (sessionId: string) => {
    setLoadingTerm(true);
    try {
      const response = await fetchSessionTerm(sessionId);
      if (response.success) {
        setTerms(response.data);
      }
    } finally {
      setLoadingTerm(false);
    }
  };

  useEffect(() => {
    if (selectedSession) {
      runTermFetch(selectedSession);
    }
  }, [selectedSession]);

  const fetchResults = async () => {
    if (selectedTerm && stateSubjectId && classArmId && selectedSession) {
      setLoadingResult(true);
      try {
        const res = await fetchSubjectResults({
          subjectId: stateSubjectId,
          termId: selectedTerm,
          academicSessionId: selectedSession,
          classArmId: classArmId,
        });
        if (res.success) {
          setError({ error: false, message: null });
          setResults(res.data as SubjectResultInterface[]);
          setDisplayedResults(res.data as SubjectResultInterface[]);
        } else {
          setError({ error: true, message: res.message });
        }
      } catch (error) {
        console.error("Failed to fetch results:", error);
      } finally {
        setLoadingResult(false);
      }
    }
  };

  useEffect(() => {
    fetchResults();
  }, [
    selectedTerm,
    stateSubjectId,
    classArmId,
    selectedSession,
    fetchSubjectResults,
  ]);

  useEffect(() => {
    if (results.length > 0) {
      const allSaved = results.every(
        (r) =>
          r.status == "SAVED" ||
          r.status === "REJECTED" 
      );
      setMutable(allSaved);
    }
  }, [results]);

  interface FormDataInterface {
    termId: string;
    classArmId: string;
    academicSessionId: string;
    subjectId: string;
    studentId: string;
    test1: number | null;
    test2: number | null;
    exam: number | null;
  }

  const [apiErrors, setApiErrors] = useState<ErrorResponse[]>([]);
  const [formData, setFormData] = useState<FormDataInterface>({
    termId: "",
    classArmId: "",
    academicSessionId: "",
    subjectId: "",
    studentId: "",
    test1: null,
    test2: null,
    exam: null,
  });

  const handleAddRecordRow = () => {
    setFormData({
      termId: selectedTerm,
      classArmId: classArmId || "",
      academicSessionId: selectedSession,
      subjectId: stateSubjectId || "",
      studentId: "",
      test1: null,
      test2: null,
      exam: null,
    });
    setShowAddRow(true);
  };

  const handleSaveNewRecord = async () => {
    if (!formData.studentId) {
      toast.error("Please select a student");
      return;
    }
    if (!selectedTerm || !selectedSession) {
      toast.error("Please select session and term");
      return;
    }

    if (!formData.test1 && !formData.test2 && !formData.exam) {
      toast.error("Please enter at least one score");
      return;
    }

    try {
      const res = await createSubjectResult({
        studentId: formData.studentId,
        subjectId: stateSubjectId!,
        termId: selectedTerm,
        academicSessionId: selectedSession,
        classArmId: classArmId!,
        score: {
          test1: formData.test1!,
          test2: formData.test2!,
          exam: formData.exam!,
        },
      });
      if (res.success) {
        setShowAddRow(false);
        setFormData({
          termId: "",
          classArmId: "",
          academicSessionId: "",
          subjectId: "",
          studentId: "",
          test1: null,
          test2: null,
          exam: null,
        });
      } else {
        setApiErrors(res.errors || []);
      }
    } catch (error) {
      toast.error("Failed to add result");
    }
  };

  const handleCancelNewRecord = () => {
    setShowAddRow(false);
    setFormData({
      termId: "",
      classArmId: "",
      academicSessionId: "",
      subjectId: "",
      studentId: "",
      test1: null,
      test2: null,
      exam: null,
    });
    setApiErrors([]);
  };

  const getTotal = (result: any) => {
    const test1 = result.test1 || null;
    const test2 = result.test2 || null;
    const exam = result.exam || null;
    if (test1 !== null && test2 !== null && exam !== null) {
      return (test1 || 0) + (test2 || 0) + (exam || 0);
    }
  };

  const getGrade = (total: number) => {
    if (total >= 70) return "A";
    if (total >= 60) return "B";
    if (total >= 50) return "C";
    if (total >= 40) return "D";
    if (total >= 30) return "E";
    if (!total) return "N/A";
    return "F";
  };

  const getRemark = (grade: string) => {
    switch (grade) {
      case "A":
        return "Excellent";
      case "B":
        return "Very Good";
      case "C":
        return "Good";
      case "D":
        return "Credit";
      case "E":
        return "Pass";
      default:
        return "N/A";
    }
  };

  const handleEdit = (result: any) => {
    setEditingRow(result.id);
    setEditedResults({
      [result.id]: {
        test1: result.test1 || "",
        test2: result.test2 || "",
        exam: result.exam || "",
      },
    });
  };

  const handleSave = async (resultId: string) => {
    const updates = editedResults[resultId];
    if (!updates) {
      toast.error("No changes made");
      return;
    }

    try {
      const toSubmit = {
        studentId: results.find((r) => r.id === resultId)?.student.id || "",
        subjectId: stateSubjectId!,
        termId: selectedTerm,
        academicSessionId: selectedSession,
        classArmId: classArmId!,
        score: {
          test1: updates.test1,
          test2: updates.test2,
          exam: updates.exam,
        },
      };
      await createSubjectResult(toSubmit);
    } catch (error) {
      toast.error("Failed to update result");
    } finally {
      setEditingRow(null);
      setEditedResults({});
    }
  };

  const handleChange = (resultId: string, field: string, value: number) => {
    setEditedResults((prev) => ({
      ...prev,
      [resultId]: {
        ...prev[resultId],
        [field]: value,
      },
    }));
  };

  const getStudentsWithoutResults = () => {
    const existingStudentIds = new Set(results.map((r) => r.student.id));
    return classStudent.filter(
      (student) => !existingStudentIds.has(student.student.id),
    );
  };

  const studentsWithoutResults = getStudentsWithoutResults();

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-text-primary mb-2">
              Loading Result Data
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
      <div className="p-4 md:p-6 space-y-3">
        {/* Header Section - Reduced spacing */}
        <div className="mb-2">
          <div className="flex items-center justify-start mb-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/teacher/results")}
              className="p-1.5 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-primary" />
            </motion.button>
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-text-primary">
            {subjectName || "Result Entry"}
          </h1>
          {className && (
            <p className="text-text-secondary text-sm mt-0.5">
              Class: {className}
            </p>
          )}
        </div>

        {/* Session and Term Dropdowns */}
        <div className="flex flex-col md:flex-row gap-3 w-full">
          <div className="w-full">
            <label className="block text-xs font-medium text-text-primary mb-1">
              Select Session
            </label>
            <select
              value={selectedSession}
              onChange={(e) => {
                setSelectedSession(e.target.value);
                setSelectedTerm("");
                setShowAddRow(false);
              }}
              className="w-full px-3 py-1.5 text-sm cursor-pointer rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select a session</option>
              {sessions.map((session) => (
                <option key={session.id} value={session.id}>
                  {session.name} {session.isCurrent && "(Current)"}
                </option>
              ))}
            </select>
          </div>

          <div className="w-full relative">
            <label className="block text-xs font-medium text-text-primary mb-1">
              Select Term
            </label>
            <select
              value={selectedTerm}
              disabled={loadingTerm || !selectedSession}
              onChange={(e) => {
                setSelectedTerm(e.target.value);
                setShowAddRow(false);
              }}
              className={`w-full px-3 py-1.5 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary ${
                loadingTerm || !selectedSession
                  ? "cursor-not-allowed opacity-50"
                  : "cursor-pointer"
              }`}
            >
              <option value="">Select a Term</option>
              {terms &&
                terms.map((term) => (
                  <option key={term.id} value={term.id}>
                    {term.name.replace(/_/g, " ")}{" "}
                    {term.isCurrent && "(Current)"}
                  </option>
                ))}
            </select>
            {loadingTerm && (
              <span className="absolute top-7 right-3">
                <Loader2 className="animate-spin h-3.5 w-3.5 text-primary" />
              </span>
            )}
          </div>
        </div>

        {/* Results Table */}
        {loadingResult && (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb-3" />
              <h2 className="text-lg font-semibold text-text-primary mb-1">
                Fetching Result Data
              </h2>
              <p className="text-text-secondary text-sm">
                Please wait while we fetch your data...
              </p>
            </div>
          </div>
        )}

        {!loadingResult && (
          <div>
            {/* Action Buttons - Reduced margin */}

            {
              <div className="flex justify-between mb-2">
                <SearchInput
                  data={results}
                  searchFields={[
                    "student.user.fullName",
                    "student.user.identifier",
                  ]}
                  onFilteredData={(filtered) =>
                    setDisplayedResults(filtered as SubjectResultInterface[])
                  }
                  placeholder="Search by student name or admission number"
                  className="max-w-sm"
                />

                {!showAddRow &&
                  mutable &&
                  studentsWithoutResults.length > 0 &&
                  selectedTerm && (
                    <div className="flex justify-end mb-2">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleAddRecordRow}
                        className="px-2.5 py-1 rounded-lg bg-primary text-white font-medium hover:bg-primary-hover transition-all flex items-center gap-1.5 text-xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Record
                      </motion.button>
                    </div>
                  )}
                {mutable &&
                  studentsWithoutResults.length === 0 &&
                  results.length > 0 && (
                    <div className="flex justify-end mb-2">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleBatchSubmit}
                        className="px-2.5 py-1 rounded-lg bg-primary text-white font-medium hover:bg-primary-hover transition-all flex items-center gap-1.5 text-xs"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Submit Results
                      </motion.button>
                    </div>
                  )}
              </div>
            }

            <div className="bg-surface rounded-xl border border-border overflow-x-auto">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-surface-secondary border-b border-border">
                      <th className="px-2 py-1.5 text-left text-[10px] font-semibold text-text-primary uppercase tracking-wider">
                        S/No
                      </th>
                      <th className="px-2 py-1.5 text-left text-[10px] font-semibold text-text-primary uppercase tracking-wider">
                        Student Name
                      </th>
                      <th className="px-2 py-1.5 text-left text-[10px] font-semibold text-text-primary uppercase tracking-wider">
                        Admission No.
                      </th>
                      <th className="px-2 py-1.5 text-left text-[10px] font-semibold text-text-primary uppercase tracking-wider">
                        CA 1
                      </th>
                      <th className="px-2 py-1.5 text-left text-[10px] font-semibold text-text-primary uppercase tracking-wider">
                        CA 2
                      </th>
                      <th className="px-2 py-1.5 text-left text-[10px] font-semibold text-text-primary uppercase tracking-wider">
                        Exam
                      </th>
                      <th className="px-2 py-1.5 text-left text-[10px] font-semibold text-text-primary uppercase tracking-wider">
                        Total
                      </th>
                      <th className="px-2 py-1.5 text-left text-[10px] font-semibold text-text-primary uppercase tracking-wider">
                        Grade
                      </th>
                      <th className="px-2 py-1.5 text-left text-[10px] font-semibold text-text-primary uppercase tracking-wider">
                        Remark
                      </th>
                      <th className="px-2 py-1.5 text-left text-[10px] font-semibold text-text-primary uppercase tracking-wider">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <AnimatePresence mode="wait">
                      {/* Existing Results */}
                      {displayedResults.map((result, index) => {
                        const isEditing = editingRow === result.id;
                        const editedData = editedResults[result.id];
                        const test1 = isEditing
                          ? editedData?.test1
                          : result.test1;
                        const test2 = isEditing
                          ? editedData?.test2
                          : result.test2;
                        const exam = isEditing ? editedData?.exam : result.exam;
                        const total = getTotal({ test1, test2, exam });
                        const grade = getGrade(total);
                        const remark = getRemark(grade);

                        return (
                          <motion.tr
                            key={result.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                            className="hover:bg-surface-secondary transition-colors"
                          >
                            <td className="px-2 py-1.5 text-[11px] text-text-secondary">
                              {index + 1}
                            </td>
                            <td className="px-2 py-1.5 text-[11px] font-medium text-text-primary">
                              {result.student?.user?.fullName || "N/A"}
                            </td>
                            <td className="px-2 py-1.5 text-[11px] text-text-secondary">
                              {result.student?.user?.identifier || "N/A"}
                            </td>
                            <td className="px-1 py-1.5">
                              <input
                                type="number"
                                value={test1 || ""}
                                onChange={(e) =>
                                  handleChange(
                                    result.id,
                                    "test1",
                                    parseInt(e.target.value) || 0,
                                  )
                                }
                                disabled={!isEditing}
                                className={`w-14 px-1 py-0.5 rounded bg-surface text-text-primary focus:outline-none focus:ring-1 focus:ring-primary text-[11px] ${
                                  !isEditing
                                    ? "opacity-70 border border-border"
                                    : ""
                                }`}
                                placeholder="CA 1"
                                min="0"
                                max="20"
                              />
                            </td>
                            <td className="px-1 py-1.5">
                              <input
                                type="number"
                                value={test2 || ""}
                                onChange={(e) =>
                                  handleChange(
                                    result.id,
                                    "test2",
                                    parseInt(e.target.value) || 0,
                                  )
                                }
                                disabled={!isEditing}
                                className={`w-14 px-1 py-0.5 rounded bg-surface text-text-primary focus:outline-none focus:ring-1 focus:ring-primary text-[11px] ${
                                  !isEditing
                                    ? "opacity-70 border border-border"
                                    : ""
                                }`}
                                placeholder="CA 2"
                                min="0"
                                max="20"
                              />
                            </td>
                            <td className="px-1 py-1.5">
                              <input
                                type="number"
                                value={exam || ""}
                                onChange={(e) =>
                                  handleChange(
                                    result.id,
                                    "exam",
                                    parseInt(e.target.value) || 0,
                                  )
                                }
                                disabled={!isEditing}
                                className={`w-14 px-1 py-0.5 rounded bg-surface text-text-primary focus:outline-none focus:ring-1 focus:ring-primary text-[11px] ${
                                  !isEditing
                                    ? "opacity-70 border border-border"
                                    : ""
                                }`}
                                placeholder="Exam"
                                min="0"
                                max="60"
                              />
                            </td>
                            <td className="px-2 py-1.5 text-[11px] font-semibold text-text-primary">
                              {total}
                            </td>
                            <td className="px-2 py-1.5">
                              <span
                                className={`inline-flex px-1.5 py-0.5 rounded-full text-[9px] font-medium ${
                                  grade === "A" || grade === "B"
                                    ? "bg-green-500/10 text-green-500"
                                    : grade === "C" || grade === "D"
                                      ? "bg-blue-500/10 text-blue-500"
                                      : grade === "E"
                                        ? "bg-yellow-500/10 text-yellow-500"
                                        : "bg-red-500/10 text-red-500"
                                }`}
                              >
                                {grade}
                              </span>
                            </td>
                            <td className="px-2 py-1.5 text-[11px] text-text-secondary">
                              {remark}
                            </td>
                            <td className="px-2 py-1.5">
                              {isEditing ? (
                                <div className="flex items-center gap-0.5">
                                  <button
                                    onClick={() => handleSave(result.id)}
                                    className="p-0.5 rounded bg-green-500/10 text-green-500 hover:bg-green-500/20 transition-colors"
                                    title="Save"
                                  >
                                    <Save className="w-3 h-3" />
                                  </button>
                                  <button
                                    onClick={() => setEditingRow(null)}
                                    className="p-0.5 rounded bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors"
                                    title="Cancel"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => handleEdit(result)}
                                  disabled={!mutable}
                                  className={`p-0.5 rounded ${mutable ? "cursor-pointer bg-primary/10 text-primary hover:bg-primary/20" : "bg-disabled cursor-not-allowed text-text-tertiary"} transition-colors`}
                                  title="Edit"
                                >
                                  <Edit className="w-3 h-3" />
                                </button>
                              )}
                            </td>
                          </motion.tr>
                        );
                      })}

                      {/* Add New Record Row */}
                      {showAddRow && (
                        <TableInput
                          formData={formData}
                          setFormData={setFormData}
                          students={studentsWithoutResults}
                          onSave={handleSaveNewRecord}
                          lastIndex={results.length}
                          apiErrors={apiErrors}
                          setApiErrors={setApiErrors}
                        />
                      )}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Cancel button when adding */}
            {showAddRow && (
              <div className="flex justify-end mt-2">
                <button
                  onClick={handleCancelNewRecord}
                  className="px-2.5 py-1 rounded-lg border border-border text-text-primary hover:bg-surface-secondary transition-colors flex items-center gap-1.5 text-xs"
                >
                  <X className="w-3.5 h-3.5" />
                  Cancel
                </button>
              </div>
            )}

            {/* Fetch failed message */}
            {error.error && !results.length && selectedTerm && (
              <div className="flex flex-col items-center justify-center gap-3 mt-6 p-4 bg-red-500/10 rounded-xl border border-red-500/20">
                <div className="text-center">
                  <p className="text-red-500 text-xs mb-2">
                    {error.message || "Failed to fetch results for this term"}
                  </p>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={fetchResults}
                    className="px-3 py-1 rounded-lg bg-primary text-white hover:bg-primary-hover transition-colors text-xs"
                  >
                    Retry
                  </motion.button>
                </div>
              </div>
            )}

            {/* No Results Message */}
            {results.length === 0 &&
              studentsWithoutResults.length === 0 &&
              selectedTerm &&
              !error.error && (
                <div className="flex items-center justify-center h-48">
                  <div className="text-center">
                    <p className="text-text-secondary text-sm">
                      No results found for this term
                    </p>
                  </div>
                </div>
              )}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default ResultEntry;
