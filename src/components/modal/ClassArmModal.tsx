// ClassArmModal.tsx
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Users,
  User,
  Briefcase,
  Loader2,
  CheckCircle,
  AlertCircle,
  Search,
  GraduationCap,
} from "lucide-react";
import toast from "react-hot-toast";
import { useTeacherStore } from "../../store/teacherStore";
import useClassStore from "../../store/classStore";

interface ClassArmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  editingArm: any;
  formData: {
    name: string;
    classLevelId: string;
    formMasterId?: string;
  };
  onFormDataChange: (data: any) => void;
  submitting: boolean;
  setIdempotencyKey?: (key: string) => void;
}

const ClassArmModal: React.FC<ClassArmModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editingArm,
  formData,
  onFormDataChange,
  submitting,
  setIdempotencyKey,
}) => {
  const { teachers, fetchTeachers } = useTeacherStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState<any>(null);
  const [loadingTeachers, setLoadingTeachers] = useState(false);
  const { classes: classLevels, fetchClasses } = useClassStore();

  useEffect(() => {
    const fetchData = async () => {
      await Promise.all([fetchTeachers(), fetchClasses()]);
    };
    if (isOpen) {
      fetchData();
    }
  }, [isOpen, fetchTeachers, fetchClasses]);

  useEffect(() => {
    // Generate idempotency key when modal opens for create
    if (!editingArm && setIdempotencyKey && isOpen) {
      setIdempotencyKey(crypto.randomUUID());
    }
  }, [isOpen, editingArm, setIdempotencyKey]);

  useEffect(() => {
    // Set selected teacher when editing
    if (editingArm?.formMaster && teachers.length > 0) {
      const teacher = teachers.find(
        (t: any) => t.id === editingArm.formMaster.id,
      );
      if (teacher) {
        setSelectedTeacher(teacher);
        setSearchTerm(teacher.user?.fullName || "");
        onFormDataChange({
          ...formData,
          formMasterId: teacher.id,
        });
      }
    }
  }, [editingArm, teachers, onFormDataChange, formData]);

  // Handle escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !submitting) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, submitting]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleClose = () => {
    if (!submitting) {
      onClose();
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && !submitting) {
      handleClose();
    }
  };

  const loadTeachers = async () => {
    setLoadingTeachers(true);
    await fetchTeachers();
    setLoadingTeachers(false);
  };

  const handleFormMasterSelect = (teacher: any) => {
    setSelectedTeacher(teacher);
    onFormDataChange({
      ...formData,
      formMasterId: teacher.id,
    });
    setSearchTerm(teacher.user?.fullName);
  };

  const handleRemoveFormMaster = () => {
    if (!submitting) {
      setSelectedTeacher(null);
      onFormDataChange({
        ...formData,
        formMasterId: "",
      });
      setSearchTerm("");
    }
  };

  // Filter teachers based on search
  const filteredTeachers = teachers.filter((teacher: any) => {
    const fullName = teacher.user?.fullName?.toLowerCase() || "";
    const email = teacher.email?.toLowerCase() || "";
    const employeeNumber = teacher.employeeNumber?.toLowerCase() || "";
    const search = searchTerm.toLowerCase();

    return (
      fullName.includes(search) ||
      email.includes(search) ||
      employeeNumber.includes(search)
    );
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={handleBackdropClick}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-surface rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col"
          >
            {/* Header - Fixed */}
            <div className="p-6 border-b border-border flex-shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded-xl bg-primary/10 flex-shrink-0">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-xl font-bold text-text-primary truncate">
                      {editingArm ? "Edit Class Arm" : "Add New Class Arm"}
                    </h2>
                    <p className="text-sm text-text-secondary truncate">
                      {editingArm
                        ? "Update class arm information"
                        : "Create a new class arm"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  disabled={submitting}
                  className="p-2 rounded-lg hover:bg-surface-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                >
                  <X className="w-5 h-5 text-text-secondary" />
                </button>
              </div>
            </div>

            {/* Content - Scrollable */}
            <div className="flex-1 overflow-y-auto p-6">
              <form onSubmit={onSubmit} className="space-y-5">
                {/* Class Level Selection */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Class Level <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
                    <select
                      value={formData.classLevelId}
                      onChange={(e) =>
                        onFormDataChange({
                          ...formData,
                          classLevelId: e.target.value,
                        })
                      }
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary transition-colors appearance-none"
                      required
                      disabled={submitting}
                    >
                      <option value="">Select Class Level</option>
                      {classLevels.map((level) => (
                        <option key={level.id} value={level.id}>
                          {level.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="text-xs text-text-secondary mt-1">
                    Select the class level this arm belongs to
                  </p>
                </div>

                {/* Class Arm Name */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Class Arm Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Users className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={(e) =>
                        onFormDataChange({ ...formData, name: e.target.value })
                      }
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
                      placeholder="e.g., A, B, C, Gold, Science"
                      required
                      disabled={submitting}
                    />
                  </div>
                  <p className="text-xs text-text-secondary mt-1">
                    Enter the arm identifier (e.g., A, B, C, Science, Art)
                  </p>
                </div>

                {/* Form Master Selection */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Form Master{" "}
                    <span className="text-text-secondary">(Optional)</span>
                  </label>

                  {!selectedTeacher ? (
                    <div className="space-y-3">
                      <div className="relative">
                        <Search className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
                        <input
                          type="text"
                          placeholder="Search for a teacher..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
                          disabled={submitting || loadingTeachers}
                        />
                        {loadingTeachers && (
                          <Loader2 className="absolute right-3 top-3 w-4 h-4 text-primary animate-spin" />
                        )}
                      </div>

                      {/* Teacher List */}
                      {searchTerm && filteredTeachers.length > 0 && (
                        <div className="max-h-48 overflow-y-auto border border-border rounded-xl divide-y divide-border bg-surface">
                          {filteredTeachers.map((teacher: any) => (
                            <button
                              key={teacher.id}
                              type="button"
                              onClick={() => handleFormMasterSelect(teacher)}
                              disabled={submitting}
                              className="w-full p-3 text-left hover:bg-surface-secondary transition-colors flex items-center gap-3 group disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <div className="p-2 rounded-lg bg-primary/10 flex-shrink-0">
                                <User className="w-4 h-4 text-primary" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-text-primary truncate">
                                  {teacher.user?.fullName}
                                </p>
                                <p className="text-xs text-text-secondary truncate">
                                  {teacher.email} • {teacher.department}
                                </p>
                              </div>
                              <CheckCircle className="w-4 h-4 text-text-secondary opacity-0 group-hover:opacity-100 flex-shrink-0" />
                            </button>
                          ))}
                        </div>
                      )}

                      {searchTerm &&
                        filteredTeachers.length === 0 &&
                        !loadingTeachers && (
                          <div className="text-center py-4 bg-surface-secondary rounded-xl">
                            <AlertCircle className="w-8 h-8 text-text-secondary mx-auto mb-2" />
                            <p className="text-sm text-text-secondary">
                              No teachers found matching "{searchTerm}"
                            </p>
                          </div>
                        )}
                    </div>
                  ) : (
                    // Selected Teacher Display
                    <div className="bg-primary/5 rounded-xl p-4 border border-primary/20">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="p-2 rounded-lg bg-primary/10 flex-shrink-0">
                            <User className="w-4 h-4 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-text-primary truncate">
                              {selectedTeacher.user?.fullName}
                            </p>
                            <p className="text-xs text-text-secondary truncate">
                              {selectedTeacher.email} • {selectedTeacher.department}
                            </p>
                            <p className="text-xs text-text-secondary mt-1 truncate">
                              Employee No: {selectedTeacher.employeeNumber}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveFormMaster}
                          disabled={submitting}
                          className="p-1.5 rounded-lg hover:bg-red-500/10 transition-colors text-red-500 disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Preview / Summary */}
                {(formData.name || selectedTeacher) && (
                  <div className="bg-surface-secondary rounded-xl p-4">
                    <p className="text-sm font-semibold text-text-primary mb-2">
                      Summary
                    </p>
                    <div className="space-y-2 text-sm">
                      {formData.classLevelId && (
                        <div className="flex justify-between items-center">
                          <span className="text-text-secondary">Class Level:</span>
                          <span className="text-text-primary font-medium truncate ml-2">
                            {classLevels.find(l => l.id === formData.classLevelId)?.name || 'Selected'}
                          </span>
                        </div>
                      )}
                      {formData.name && (
                        <div className="flex justify-between items-center">
                          <span className="text-text-secondary">Class Arm:</span>
                          <span className="text-text-primary font-medium truncate ml-2">
                            {formData.name}
                          </span>
                        </div>
                      )}
                      {selectedTeacher && (
                        <div className="flex justify-between items-center">
                          <span className="text-text-secondary">Form Master:</span>
                          <span className="text-text-primary font-medium truncate ml-2">
                            {selectedTeacher.user?.fullName}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </form>
            </div>

            {/* Footer - Fixed */}
            <div className="p-6 border-t border-border flex-shrink-0">
              <div className="flex gap-3">
                <button
                  type="submit"
                  onClick={onSubmit}
                  disabled={submitting || !formData.classLevelId || !formData.name}
                  className="flex-1 px-4 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {editingArm ? "Updating..." : "Creating..."}
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      {editingArm ? "Update Class Arm" : "Create Class Arm"}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={submitting}
                  className="flex-1 px-4 py-2 rounded-xl border border-border text-text-primary font-semibold hover:bg-surface-secondary transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ClassArmModal;