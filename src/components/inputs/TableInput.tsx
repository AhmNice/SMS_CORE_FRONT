import React, { useState } from "react";
import { motion } from "motion/react";
import { formatErrorMessage } from "../../util/format";
import type { ErrorResponse } from "../../interface/error";
import { AlertCircle } from "lucide-react";

interface ClassStudentInterface {
  id: string;
  admissionNumber: string;
  student: {
    id: string;
    user: {
      fullName: string;
      identifier: string;
    };
  };
}

interface TableInputProps {
  setFormData: (data: any) => void;
  students: ClassStudentInterface[];
  apiErrors: ErrorResponse[];
  setApiErrors: React.Dispatch<React.SetStateAction<ErrorResponse[]>>;
  onSave: () => void;
  lastIndex: number;
  formData: {
    termId: string;
    classArmId: string;
    academicSessionId: string;
    subjectId: string;
    studentId: string;
    test1: number | null;
    test2: number | null;
    exam: number | null;
  };
}

const TableInput = ({
  setFormData,
  students,
  onSave,
  lastIndex,
  formData,
  apiErrors,
  setApiErrors,
}: TableInputProps) => {
  const [searchTerm, setSearchTerm] = React.useState("");
  const [showDropdown, setShowDropdown] = React.useState(false);
  const [touchedFields, setTouchedFields] = React.useState<
    Record<string, boolean>
  >({});
  const [selectedAdmissionNumber, setSelectedAdmissionNumber] = useState("");
  const [filteredStudents, setFilteredStudents] = React.useState<
    ClassStudentInterface[]
  >([]);

  const getFieldError = (fieldName: string): string | null => {
    const error = apiErrors.find((err) => err.field === `body.${fieldName}`);
    return error ? formatErrorMessage(error.message) : null;
  };

  const clearErrors = (fieldName: string) => {
    setApiErrors((prev: ErrorResponse[]) =>
      prev.filter((err: ErrorResponse) => err.field !== `body.${fieldName}`),
    );
  };

  const handleBlur = (field: string) => {
    setTouchedFields((prev) => ({ ...prev, [field]: true }));
  };

  React.useEffect(() => {
    setFilteredStudents(
      students.filter(
        (student) =>
          student.student?.user?.fullName
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          student.student?.user?.identifier
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()),
      ),
    );
  }, [searchTerm, students]);

  const getTotal = () => {
    const test1 = formData.test1 || null;
    const test2 = formData.test2 || null;
    const exam = formData.exam || null;
    return (test1 || 0) + (test2 || 0) + (exam || 0);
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
        return "Fail";
    }
  };

  const handleStudentSelect = (student: ClassStudentInterface) => {
    setSearchTerm(student.student.user.fullName);
    setSelectedAdmissionNumber(student.student.user.identifier);
    setFormData((prev: any) => ({
      ...prev,
      studentId: student.student.id,
    }));
    clearErrors("studentId");
    setShowDropdown(false);
  };

  const handleChange = (field: string, value: number | null) => {
    setFormData((prev: any) => ({
      ...prev,
      [field]: value,
    }));
    clearErrors(field);
  };

  const total = getTotal();
  const grade = getGrade(total);
  const remark = getRemark(grade);

  const studentError = getFieldError("studentId");
  const test1Error = getFieldError("test1");
  const test2Error = getFieldError("test2");
  const examError = getFieldError("exam");

  return (
    <motion.tr
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="hover:bg-surface-secondary transition-colors"
    >
      <td className="px-4 py-3 text-xs text-text-secondary">{lastIndex + 1}</td>

      {/* Student Name with Dropdown */}
      <td className="px-4 py-3 text-xs text-text-secondary relative">
        <div className="relative w-full min-w-[200px]">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
            onBlur={() => {
              setTimeout(() => setShowDropdown(false), 200);
            }}
            placeholder="Search student..."
            className={`w-full px-2 py-1.5 text-xs border rounded-lg focus:outline-none focus:ring-2 bg-surface text-text-primary ${
              studentError && touchedFields.studentId
                ? "border-red-500 focus:ring-red-500"
                : "border-border focus:ring-primary"
            }`}
          />
          {studentError && touchedFields.studentId && (
            <p className="text-[10px] text-red-500 mt-1 flex items-center gap-1">
              <AlertCircle className="w-2.5 h-2.5" />
              {studentError}
            </p>
          )}

          {/* Dropdown */}
          {showDropdown && (
            <div className="absolute top-full left-0 mt-1 w-full bg-surface border border-border rounded-lg shadow-lg z-[100]">
              {filteredStudents.length > 0 ? (
                <div className="max-h-60 overflow-y-auto">
                  {filteredStudents.map((student) => (
                    <div
                      key={student.id}
                      onClick={() => handleStudentSelect(student)}
                      className="px-3 py-1.5 hover:bg-surface-secondary cursor-pointer transition-colors border-b border-border last:border-0"
                    >
                      <div className="font-medium text-text-primary text-xs">
                        {student.student?.user?.fullName || "N/A"}
                      </div>
                      <div className="text-[10px] text-text-secondary">
                        {student.student?.user?.identifier || "N/A"}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                searchTerm && (
                  <div className="px-3 py-2 text-center text-text-secondary text-xs">
                    No students found
                  </div>
                )
              )}
            </div>
          )}
        </div>
      </td>

      {/* Admission Number Display */}
      <td className="px-4 py-3 text-xs text-text-secondary">
        {selectedAdmissionNumber || (formData.studentId ? "Loading..." : "N/A")}
      </td>

      <td className="px-4 py-3 text-xs text-text-secondary">
        <input
          type="number"
          min="0"
          max="20"
          value={formData.test1 !== null ? formData.test1 : ""}
          onChange={(e) => handleChange("test1", parseInt(e.target.value) || null)}
          onBlur={() => handleBlur("test1")}
          placeholder="Test 1"
          className={`w-full px-2 py-1.5 text-xs border rounded-lg focus:outline-none focus:ring-2 bg-surface text-text-primary ${
            test1Error && touchedFields.test1
              ? "border-red-500 focus:ring-red-500"
              : "border-border focus:ring-primary"
          }`}
        />
        {test1Error && touchedFields.test1 && (
          <p className="text-[10px] text-red-500 mt-1 flex items-center gap-1">
            <AlertCircle className="w-2.5 h-2.5" />
            {test1Error}
          </p>
        )}
      </td>

      <td className="px-4 py-3 text-xs text-text-secondary">
        <input
          type="number"
          min="0"
          max="20"
          value={formData.test2 !== null ? formData.test2 : ""}
          onChange={(e) => handleChange("test2", parseInt(e.target.value) || null)}
          onBlur={() => handleBlur("test2")}
          placeholder="Test 2"
          className={`w-full px-2 py-1.5 text-xs border rounded-lg focus:outline-none focus:ring-2 bg-surface text-text-primary ${
            test2Error && touchedFields.test2
              ? "border-red-500 focus:ring-red-500"
              : "border-border focus:ring-primary"
          }`}
        />
        {test2Error && touchedFields.test2 && (
          <p className="text-[10px] text-red-500 mt-1 flex items-center gap-1">
            <AlertCircle className="w-2.5 h-2.5" />
            {test2Error}
          </p>
        )}
      </td>

      <td className="px-4 py-3 text-xs text-text-secondary">
        <input
          type="number"
          min="0"
          max="60"
          value={formData.exam !== null ? formData.exam : ""}
          onChange={(e) => handleChange("exam", parseInt(e.target.value) || null)}
          onBlur={() => handleBlur("exam")}
          placeholder="Exam"
          className={`w-full px-2 py-1.5 text-xs border rounded-lg focus:outline-none focus:ring-2 bg-surface text-text-primary ${
            examError && touchedFields.exam
              ? "border-red-500 focus:ring-red-500"
              : "border-border focus:ring-primary"
          }`}
        />
        {examError && touchedFields.exam && (
          <p className="text-[10px] text-red-500 mt-1 flex items-center gap-1">
            <AlertCircle className="w-2.5 h-2.5" />
            {examError}
          </p>
        )}
      </td>

      <td className="px-4 py-3">
        <span className="font-semibold text-text-primary text-xs">{total}</span>
      </td>

      <td className="px-4 py-3">
        <span
          className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium ${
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

      <td className="px-4 py-3">
        <span className="text-text-primary text-xs">{remark}</span>
      </td>

      <td className="px-4 py-3">
        <button
          onClick={onSave}
          disabled={!formData.studentId}
          className="px-3 py-1 rounded-lg bg-primary text-white hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-xs"
        >
          Save
        </button>
      </td>
    </motion.tr>
  );
};

export default TableInput;