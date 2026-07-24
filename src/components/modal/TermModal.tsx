// TermModal.tsx
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Loader2, AlertCircle, X } from "lucide-react";
import { useSessionStore } from "../../store/sessionStore";
import { useSessionTermsStore } from "../../store/sessionTermsStore";
import { formatEnumError } from "../../util/format";

interface TermModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  editingTerm: any | null;
  formData: {
    name: string;
    academicSessionId: string;
  };
  onFormDataChange: (data: { name: string; academicSessionId: string }) => void;
  submitting: boolean;
  setIdempotencyKey: (key: string) => void;
}

interface ErrorResponse {
  field: string;
  message: string;
}

const TermModal: React.FC<TermModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editingTerm,
  formData,
  onFormDataChange,
  submitting,
  setIdempotencyKey,
}) => {
  const { sessions } = useSessionStore();
  const { errors } = useSessionTermsStore();


  const [apiErrors, setApiErrors] = useState<ErrorResponse[]>([]);
  const [touchedFields, setTouchedFields] = useState({
    name: false,
    academicSessionId: false,
  });

  useEffect(() => {
    if (isOpen) {
      setIdempotencyKey(crypto.randomUUID());
      setApiErrors([]);
      setTouchedFields({ name: false, academicSessionId: false });
    }
  }, [isOpen, setIdempotencyKey]);

  useEffect(() => {
    if (errors && errors.length > 0) {
      setApiErrors(errors);
    }
  }, [errors]);

  const getFieldError = (fieldName: string) => {
    const error = apiErrors.find((err) => err.field === `body.${fieldName}`);
    return error ? formatEnumError(error.message) : null;
  };

  const clearFieldError = (fieldName: string) => {
    setApiErrors(prev => prev.filter(err => err.field !== `body.${fieldName}`));
  };

  const handleFieldChange = (field: string, value: string) => {
    onFormDataChange({ ...formData, [field]: value });
    clearFieldError(field);
    setTouchedFields({ ...touchedFields, [field]: true });
  };

   const handleInputFieldChange = (field: string, value: string) => {
    onFormDataChange({
      ...formData,
      [field]: value.replace(" ", "_").toUpperCase(),
    });
    clearFieldError(field);
    setTouchedFields({ ...touchedFields, [field]: true });
  };

  const handleBlur = (field: string) => {
    setTouchedFields({ ...touchedFields, [field]: true });
  };

  const nameError = getFieldError("name") || (touchedFields.name && !formData.name.trim() ? "Term name is required" : null);
  const sessionError = getFieldError("academicSessionId") || (touchedFields.academicSessionId && !formData.academicSessionId ? "Please select an academic session" : null);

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
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-text-primary">
                  {editingTerm ? "Edit Term" : "Add New Term"}
                </h2>
                <button
                  onClick={onClose}
                  className="p-1 rounded-lg hover:bg-surface-secondary transition-colors"
                >
                  <X className="w-5 h-5 text-text-secondary" />
                </button>
              </div>

              <form onSubmit={onSubmit} className="space-y-4">
                {/* Term Name */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Term Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputFieldChange("name", e.target.value)}
                    onBlur={() => handleBlur("name")}
                    className={`w-full px-4 py-2 rounded-xl bg-surface-secondary border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary transition-colors ${
                      nameError
                        ? "border-red-500 focus:ring-red-500"
                        : "border-border focus:ring-primary"
                    }`}
                    placeholder="e.g., First Term, Second Term, Third Term"
                    disabled={submitting}
                  />
                  {nameError && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-xs text-red-500 mt-1 flex items-center gap-1"
                    >
                      <AlertCircle className="w-3 h-3" />
                      {nameError}
                    </motion.p>
                  )}
                </div>

                {/* Academic Session Dropdown */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Academic Session <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.academicSessionId}
                    onChange={(e) => handleFieldChange("academicSessionId", e.target.value)}
                    onBlur={() => handleBlur("academicSessionId")}
                    className={`w-full px-4 py-2 rounded-xl bg-surface-secondary border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary transition-colors ${
                      sessionError
                        ? "border-red-500 focus:ring-red-500"
                        : "border-border focus:ring-primary"
                    }`}
                    disabled={submitting || sessions.length === 0}
                  >
                    <option value="">Select Academic Session</option>
                    {sessions.map((session) => (
                      <option key={session.id} value={session.id}>
                        {session.name}
                      </option>
                    ))}
                  </select>
                  {sessionError && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-xs text-red-500 mt-1 flex items-center gap-1"
                    >
                      <AlertCircle className="w-3 h-3" />
                      {sessionError}
                    </motion.p>
                  )}
                  {sessions.length === 0 && !sessionError && (
                    <p className="text-xs text-amber-500 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      No academic sessions available. Please create a session first.
                    </p>
                  )}
                </div>

                {/* Error Summary - Shows all API errors at once */}
                {apiErrors.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-3 rounded-xl bg-red-500/10 border border-red-500/20"
                  >
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-red-500 mb-1">
                          Please fix the following errors:
                        </p>
                        <ul className="text-xs text-red-400 space-y-1 list-disc list-inside">
                          {apiErrors.map((error, index) => (
                            <li key={index}>{error.message}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Info Box */}
                <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-text-primary">
                        Terms are typically created for each academic session.
                        Each term represents a specific period within the
                        academic year.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={submitting}
                    className="flex-1 px-4 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {editingTerm ? "Updating..." : "Creating..."}
                      </span>
                    ) : editingTerm ? (
                      "Update Term"
                    ) : (
                      "Create Term"
                    )}
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={onClose}
                    disabled={submitting}
                    className="flex-1 px-4 py-2 rounded-xl border border-border text-text-primary font-semibold hover:bg-surface-secondary transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </motion.button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default TermModal;