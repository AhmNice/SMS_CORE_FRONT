import React from "react";
import { AnimatePresence, motion } from "motion/react";
import { X, Loader2, User, Mail, Hash, Briefcase } from "lucide-react";

interface TeacherModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  editingTeacher: any;
  formData: {
    fullName: string;
    email: string;
    employeeNumber: string;
    department: string;
  };
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  submitting: boolean;
}

const TeacherModal: React.FC<TeacherModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editingTeacher,
  formData,
  setFormData,
  submitting,
}) => {
  const handleClose = () => {
    if (!submitting) {
      onClose();
    }
  };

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
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-text-primary">
                  {editingTeacher ? "Edit Teacher" : "Add New Teacher"}
                </h2>
                <button
                  onClick={handleClose}
                  className="p-1 rounded-lg hover:bg-surface-secondary transition-colors"
                >
                  <X className="w-5 h-5 text-text-secondary" />
                </button>
              </div>

              <form onSubmit={onSubmit} className="space-y-4">
                {/* Full Name */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-3.5 w-4 h-4 text-text-secondary" />
                    <input
                      type="text"
                      value={formData.fullName}
                      onChange={(e) =>
                        setFormData({ ...formData, fullName: e.target.value })
                      }
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="Enter teacher's full name"
                      required
                      disabled={submitting}
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3.5 w-4 h-4 text-text-secondary" />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="teacher@school.com"
                      required
                      disabled={submitting}
                    />
                  </div>
                </div>

                {/* Employee Number */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Employee Number
                  </label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-3.5 w-4 h-4 text-text-secondary" />
                    <input
                      type="text"
                      value={formData.employeeNumber}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          employeeNumber: e.target.value,
                        })
                      }
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="EMP-001"
                      disabled={submitting}
                    />
                  </div>
                </div>

                {/* Department */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Department
                  </label>
                  <div className="relative flex items-center">
                    <Briefcase className="absolute left-3 top-3.5 w-4 h-4 text-text-secondary" />
                    <input
                      type="text"
                      value={formData.department}
                      onChange={(e) =>
                        setFormData({ ...formData, department: e.target.value })
                      }
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="e.g., Science, Arts, Mathematics"
                      required
                      disabled={submitting}
                    />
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
                        {editingTeacher ? "Updating..." : "Creating..."}
                      </span>
                    ) : editingTeacher ? (
                      "Update Teacher"
                    ) : (
                      "Create Teacher"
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

export default TeacherModal;
