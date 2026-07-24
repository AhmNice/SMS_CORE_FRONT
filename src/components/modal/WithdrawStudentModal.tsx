
import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Loader2,
  AlertTriangle,
  LogOut,
  Calendar,
  User,
} from "lucide-react";
import toast from "react-hot-toast";
import { useStudentStore } from "../../store/studentStore";
import type { ErrorResponse } from "../../interface/error";
import { formatErrorMessage } from "../../util/format";

interface WithdrawStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: any;
  onSuccess?: () => void;
}

interface WithdrawData {
  studentId: string;
  reason: string;
  withdrawalDate?: string;
}

const WithdrawStudentModal: React.FC<WithdrawStudentModalProps> = ({
  isOpen,
  onClose,
  student,
  onSuccess,
}) => {
  const { withdrawStudent, errorStudent } = useStudentStore();
  const [submitting, setSubmitting] = useState(false);
  const [apiErrors, setApiErrors] = useState<ErrorResponse[]>([]);
  const [formData, setFormData] = useState<WithdrawData>({
    studentId: "",
    reason: "",
    withdrawalDate: new Date().toISOString().split("T")[0],
  });

  React.useEffect(() => {
    if (isOpen && student) {
      setFormData({
        studentId: student.id,
        reason: "",
        withdrawalDate: new Date().toISOString().split("T")[0],
      });
    }
  }, [isOpen, student]);

  React.useEffect(() => {
    if (errorStudent && errorStudent.length > 0) {
      setApiErrors(errorStudent);
    } else {
      setApiErrors([]);
    }
  }, [errorStudent]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const getFieldError = (fieldName: string): string | null => {
    const error = apiErrors.find((err) => err.field === `body.${fieldName}`);
    return error ? formatErrorMessage(error.message) : null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.reason.trim()) {
      toast.error("Please provide a reason for withdrawal");
      return;
    }

    setSubmitting(true);

    try {
      const response = await withdrawStudent(formData);

      if (response.success) {
        toast.success("Student withdrawn successfully");
        onSuccess?.();
        onClose();
      } else {
        toast.error(response.message || "Failed to withdraw student");
      }
    } catch (error) {
      toast.error("An error occurred while withdrawing the student");
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  if (!student) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex  justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-surface rounded-2xl shadow-xl max-w-md w-full overflow-y-auto"
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-yellow-100">
                    <AlertTriangle className="w-5 h-5 text-yellow-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-text-primary">
                      Withdraw Student
                    </h2>
                    <p className="text-sm text-text-secondary">
                      This action will withdraw the student from the school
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

              {/* Warning Message */}
              <div className="mb-6 p-4 bg-yellow-50 rounded-xl border border-yellow-200">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-yellow-600" />
                  <div>
                    <p className="text-sm font-medium text-yellow-800">
                      Warning: This action cannot be undone
                    </p>
                    <p className="text-xs text-yellow-700 mt-1">
                      The student will be marked as withdrawn and will no longer
                      have access to classes.
                    </p>
                  </div>
                </div>
              </div>

              {/* Student Info */}
              <div className="mb-6 p-4 bg-surface-secondary rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <User className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-text-secondary">Student</p>
                    <p className="text-sm font-semibold text-text-primary">
                      {student.user?.fullName}
                    </p>
                    <p className="text-xs text-text-secondary">
                      Admission: {student.admissionNumber}
                    </p>
                  </div>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Withdrawal Date */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Withdrawal Date <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
                    <input
                      type="date"
                      name="withdrawalDate"
                      value={formData.withdrawalDate}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
                      required
                    />
                  </div>
                </div>

                {/* Reason for Withdrawal */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Reason for Withdrawal <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="reason"
                    value={formData.reason}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary transition-colors resize-none"
                    placeholder="e.g., Transfer to another school, Financial reasons, Academic reasons, etc."
                    required
                  />
                  {getFieldError("reason") && (
                    <p className="text-xs text-red-500 mt-1">
                      {getFieldError("reason")}
                    </p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t border-border">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 px-2 py-2 cursor-pointer rounded-xl bg-yellow-500 text-white font-semibold hover:bg-yellow-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <LogOut className="w-4 h-4" />
                        Confirm Withdrawal
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={submitting}
                    className="flex-1 px-2 py-2 cursor-pointer rounded-xl border border-border text-text-primary font-semibold hover:bg-surface-secondary transition-all disabled:opacity-50"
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

export default WithdrawStudentModal;