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

interface TransferStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: any;
  onSuccess?: () => void;
}

interface TransferData {
  studentId: string;
  fromClassArmId: string;
  toClassArmId: string;
  reason?: string;
}

const TransferStudentModal: React.FC<TransferStudentModalProps> = ({
  isOpen,
  onClose,
  student,
  onSuccess,
}) => {
  const { transferStudent, errorStudent } = useStudentStore();
  const { fetchClassArms, classArms } = useClassArmStore();

  const [submitting, setSubmitting] = useState(false);
  const [apiErrors, setApiErrors] = useState<ErrorResponse[]>([]);
  const [availableClassArms, setAvailableClassArms] = useState<any[]>([]);
  const [formData, setFormData] = useState<TransferData>({
    studentId: "",
    fromClassArmId: "",
    toClassArmId: "",
    reason: "",
  });

  // Get current active enrollment
  const currentEnrollment = student?.enrollments?.find(
    (e: any) => e.status === "ACTIVE",
  );
  const currentClass = currentEnrollment?.classArm;
  const currentClassLevelId = currentClass?.classLevel?.id;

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
    }
  }, [isOpen, student]);

  // Filter class arms for the current class level only
  useEffect(() => {
    if (classArms && currentClassLevelId) {
      const filtered = classArms.filter(
        (arm: any) => arm.classLevelId === currentClassLevelId,
      );
      setAvailableClassArms(filtered);
    }
  }, [classArms, currentClassLevelId]);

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
    setApiErrors([]);
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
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
      prev.filter((err) => err.field !== `body.${fieldName}`),
    );
  };

  const getFieldError = (fieldName: string): string | null => {
    const error = apiErrors.find((err) => err.field === `body.${fieldName}`);
    return error ? formatErrorMessage(error.message) : null;
  };

  const validateForm = (): boolean => {
    if (!formData.toClassArmId) {
      toast.error("Please select a destination class");
      return false;
    }
    if (formData.toClassArmId === formData.fromClassArmId) {
      toast.error("Destination class cannot be the same as current class");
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
      const transferData = {
        studentId: formData.studentId,
        fromClassArmId: formData.fromClassArmId,
        toClassArmId: formData.toClassArmId,
        reason: formData.reason || undefined,
      };

      const response = await transferStudent(
        formData.studentId,
        formData.toClassArmId,
      );

      if (response.success) {
        onSuccess?.();
        onClose();
      }
    } catch (error) {
      toast.error("An error occurred while transferring the student");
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
                      Transfer Student
                    </h2>
                    <p className="text-sm text-text-secondary">
                      Move student to a different class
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
                {/* Destination Class */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Select New Class <span className="text-red-500">*</span>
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
                    {availableClassArms.map((arm: any) => (
                      <option key={arm.id} value={arm.id}>
                        {arm.classLevel?.name} {arm.name}
                        {arm.id === currentEnrollment?.classArmId &&
                          " (Current)"}
                      </option>
                    ))}
                  </select>
                  {availableClassArms.length === 0 && (
                    <p className="text-xs text-amber-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      No other classes available for this class level
                    </p>
                  )}
                  {getFieldError("toClassArmId") && (
                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {getFieldError("toClassArmId")}
                    </p>
                  )}
                </div>

                {/* Transfer Reason */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Reason for Transfer{" "}
                    <span className="text-text-secondary">(Optional)</span>
                  </label>
                  <textarea
                    name="reason"
                    value={formData.reason}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary transition-colors resize-none"
                    placeholder="e.g., Academic promotion, Class change request, etc."
                    disabled={submitting}
                  />
                </div>

                {/* Transfer Summary */}
                {formData.toClassArmId && (
                  <div className="bg-primary/5 rounded-xl p-4 border border-primary/20">
                    <p className="text-sm font-semibold text-text-primary mb-2 flex items-center gap-2">
                      <ArrowRight className="w-4 h-4 text-primary" />
                      Transfer Summary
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
                          {
                            availableClassArms.find(
                              (a: any) => a.id === formData.toClassArmId,
                            )?.classLevel?.name
                          }{" "}
                          {
                            availableClassArms.find(
                              (a: any) => a.id === formData.toClassArmId,
                            )?.name
                          }
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t border-border">
                  <button
                    type="submit"
                    disabled={submitting || availableClassArms.length === 0}
                    className="flex-1 px-4 py-2 cursor-pointer rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Transferring...
                      </>
                    ) : (
                      <>
                        <ArrowRight className="w-4 h-4" />
                        Transfer Student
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

export default TransferStudentModal;
