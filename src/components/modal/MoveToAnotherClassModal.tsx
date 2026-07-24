// MoveToAnotherClassModal.tsx
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Loader2,
  GraduationCap,
  BookOpen,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import toast from "react-hot-toast";
import { useStudentStore } from "../../store/studentStore";
import { useClassArmStore } from "../../store/classArmStore";
import type { ErrorResponse } from "../../interface/error";
import { formatErrorMessage } from "../../util/format";

interface MoveToAnotherClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: any;
  onSuccess?: () => void;
}

interface MoveData {
  studentId: string;
  fromClassArmId: string;
  toClassArmId: string;
  reason?: string;
}

const MoveToAnotherClassModal: React.FC<MoveToAnotherClassModalProps> = ({
  isOpen,
  onClose,
  student,
  onSuccess,
}) => {
  const { moveStudentToAnotherClass, errorStudent } = useStudentStore();
  const { fetchClassArms, classArms } = useClassArmStore();

  const [submitting, setSubmitting] = useState(false);
  const [apiErrors, setApiErrors] = useState<ErrorResponse[]>([]);
  const [selectedClassLevel, setSelectedClassLevel] = useState<string>("");
  const [filteredClassArms, setFilteredClassArms] = useState<any[]>([]);
  const [formData, setFormData] = useState<MoveData>({
    studentId: "",
    fromClassArmId: "",
    toClassArmId: "",
    reason: "",
  });

  // Get current active enrollment
  const currentEnrollment = student?.enrollments?.find((e: any) => e.status === "ACTIVE");
  const currentClass = currentEnrollment?.classArm;

  // Fetch class arms when modal opens
  useEffect(() => {
    if (isOpen && student) {
      fetchClassArms();
      setFormData({
        studentId: student.id,
        fromClassArmId: currentEnrollment?.classArmId || "",
        toClassArmId: "",
        reason: "",
      });
      setSelectedClassLevel("");
    }
  }, [isOpen, student]);

  // Filter class arms when class level is selected (excluding current class level)
  useEffect(() => {
    if (selectedClassLevel && classArms) {
      const filtered = classArms.filter(
        (arm: any) => arm.classLevelId === selectedClassLevel
      );
      setFilteredClassArms(filtered);
    } else {
      setFilteredClassArms([]);
    }
  }, [selectedClassLevel, classArms]);

  // Get unique class levels from class arms (excluding current class level)
  const classLevels = classArms
    ? Array.from(
        new Map(
          classArms
            .filter((arm: any) => arm.classLevelId !== currentClass?.classLevel?.id)
            .map((arm: any) => [
              arm.classLevel?.id,
              { id: arm.classLevel?.id, name: arm.classLevel?.name },
            ])
        ).values()
      )
    : [];

  // Handle API errors
  useEffect(() => {
    if (errorStudent && errorStudent.length > 0) {
      setApiErrors(errorStudent);
    } else {
      setApiErrors([]);
    }
  }, [errorStudent]);

  const resetForm = () => {
    setFormData({
      studentId: student?.id || "",
      fromClassArmId: currentEnrollment?.classArmId || "",
      toClassArmId: "",
      reason: "",
    });
    setSelectedClassLevel("");
    setFilteredClassArms([]);
    setApiErrors([]);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    if (apiErrors.length > 0) {
      clearErrors(name);
    }
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const clearErrors = (fieldName: string) => {
    setApiErrors((prev) =>
      prev.filter((err) => err.field !== `body.${fieldName}`)
    );
  };

  const getFieldError = (fieldName: string): string | null => {
    const error = apiErrors.find((err) => err.field === `body.${fieldName}`);
    return error ? formatErrorMessage(error.message) : null;
  };

  const validateForm = (): boolean => {
    if (!selectedClassLevel) {
      toast.error("Please select a class level");
      return false;
    }
    if (!formData.toClassArmId) {
      toast.error("Please select a destination class");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const moveData = {
        studentId: formData.studentId,
        fromClassArmId: formData.fromClassArmId,
        toClassArmId: formData.toClassArmId,
        reason: formData.reason || undefined,
      };

      const response = await moveStudentToAnotherClass(moveData);

      if (response.success) {
        toast.success("Student moved to new class successfully");
        onSuccess?.();
        onClose();
      } else {
        toast.error(response.message || "Failed to move student");
      }
    } catch (error) {
      toast.error("An error occurred while moving the student");
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  if (!student) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-surface rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-primary/10">
                    <GraduationCap className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-text-primary">
                      Move to Another Class
                    </h2>
                    <p className="text-sm text-text-secondary">
                      Move student to a different class level
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  disabled={submitting}
                  className="p-2 rounded-lg hover:bg-surface-secondary transition-colors"
                >
                  <X className="w-5 h-5 text-text-secondary" />
                </button>
              </div>

              {/* Current Class Info */}
              <div className="mb-6 p-4 bg-primary/5 rounded-xl border border-primary/20">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <BookOpen className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-text-secondary">Current Class</p>
                    <p className="text-sm font-semibold text-text-primary">
                      {currentClass?.classLevel?.name} {currentClass?.name}
                    </p>
                    <p className="text-xs text-text-secondary mt-1">
                      Class Level: {currentClass?.classLevel?.name}
                    </p>
                  </div>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* New Class Level */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    New Class Level <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={selectedClassLevel}
                    onChange={(e) => setSelectedClassLevel(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
                    disabled={submitting}
                    required
                  >
                    <option value="">Select Class Level</option>
                    {classLevels.map((level: any) => (
                      <option key={level.id} value={level.id}>
                        {level.name}
                      </option>
                    ))}
                  </select>
                  {classLevels.length === 0 && (
                    <p className="text-xs text-amber-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      No other class levels available
                    </p>
                  )}
                </div>

                {/* New Class */}
                {selectedClassLevel && (
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">
                      New Class <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="toClassArmId"
                      value={formData.toClassArmId}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-2 rounded-xl bg-surface-secondary border text-text-primary focus:outline-none focus:ring-2 transition-colors ${
                        getFieldError("toClassArmId")
                          ? "border-red-500 focus:ring-red-500"
                          : "border-border focus:ring-primary"
                      }`}
                      disabled={submitting}
                      required
                    >
                      <option value="">Select Class</option>
                      {filteredClassArms.map((arm: any) => (
                        <option key={arm.id} value={arm.id}>
                          {arm.classLevel?.name} {arm.name}
                        </option>
                      ))}
                    </select>
                    {getFieldError("toClassArmId") && (
                      <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {getFieldError("toClassArmId")}
                      </p>
                    )}
                  </div>
                )}

                {/* Reason for Move */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Reason for Move <span className="text-text-secondary">(Optional)</span>
                  </label>
                  <textarea
                    name="reason"
                    value={formData.reason}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary transition-colors resize-none"
                    placeholder="e.g., Academic promotion, Class level change, etc."
                    disabled={submitting}
                  />
                </div>

                {/* Move Summary */}
                {formData.toClassArmId && (
                  <div className="bg-primary/5 rounded-xl p-4 border border-primary/20">
                    <p className="text-sm font-semibold text-text-primary mb-2 flex items-center gap-2">
                      <ArrowRight className="w-4 h-4 text-primary" />
                      Move Summary
                    </p>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-text-secondary">From:</span>
                        <span className="text-text-primary font-medium">
                          {currentClass?.classLevel?.name} {currentClass?.name}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-secondary">To:</span>
                        <span className="text-text-primary font-medium">
                          {filteredClassArms.find((a: any) => a.id === formData.toClassArmId)?.classLevel?.name}{" "}
                          {filteredClassArms.find((a: any) => a.id === formData.toClassArmId)?.name}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t border-border">
                  <button
                    type="submit"
                    disabled={submitting || classLevels.length === 0}
                    className="flex-1 px-4 py-2 cursor-pointer rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Moving...
                      </>
                    ) : (
                      <>
                        <ArrowRight className="w-4 h-4" />
                        Move Student
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      onClose();
                    }}
                    disabled={submitting}
                    className="flex-1 px-4 py-2 cursor-pointer rounded-xl border border-border text-text-primary font-semibold hover:bg-surface-secondary transition-all disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default MoveToAnotherClassModal;