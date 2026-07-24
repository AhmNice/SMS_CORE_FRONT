// SubjectModal.tsx
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Loader2, ChevronDown, X, Layers } from "lucide-react";
import { useClassStore, type classInterface } from "../../store/classStore";

interface SubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  editingSubject: any | null;
  formData: {
    name: string;
    classLevelIds: string[];
  };
  onFormDataChange: (data: { name: string; classLevelIds: string[] }) => void;
  submitting: boolean;
  setIdempotencyKey: (key: string) => void;
}

const SubjectModal: React.FC<SubjectModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editingSubject,
  formData,
  onFormDataChange,
  submitting,
  setIdempotencyKey,
}) => {
  const { classes } = useClassStore();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleAddClassLevel = (classId: string) => {
    if (!formData.classLevelIds.includes(classId)) {
      onFormDataChange({
        ...formData,
        classLevelIds: [...formData.classLevelIds, classId],
      });
    }
    setIsDropdownOpen(false);
  };

  const handleRemoveClassLevel = (classId: string) => {
    onFormDataChange({
      ...formData,
      classLevelIds: formData.classLevelIds.filter((id) => id !== classId),
    });
  };

  const handleAssignAllClasses = () => {
    const allClassIds = classes.map((c) => c.id);
    onFormDataChange({
      ...formData,
      classLevelIds: allClassIds,
    });
    setIsDropdownOpen(false);
  };

  const handleClearAllClasses = () => {
    onFormDataChange({
      ...formData,
      classLevelIds: [],
    });
  };

  // Get selected class names for display
  const getSelectedClassNames = () => {
    return formData.classLevelIds
      .map((id) => classes.find((c) => c.id === id)?.name)
      .filter(Boolean)
      .join(", ");
  };

  // Get available classes (not yet selected)
  const availableClasses = classes.filter(
    (c) => !formData.classLevelIds.includes(c.id),
  );

  useEffect(() => {
    if (isOpen) {
      setIdempotencyKey(crypto.randomUUID());
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-surface rounded-2xl shadow-xl max-w-lg w-full"
          >
            <div className="p-6">
              <h2 className="text-xl font-bold text-text-primary mb-4">
                {editingSubject ? "Edit Subject" : "Add New Subject"}
              </h2>

              <form onSubmit={onSubmit} className="space-y-4">
                {/* Subject Name */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Subject Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      onFormDataChange({ ...formData, name: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="e.g., Mathematics, English, Physics"
                    required
                    disabled={submitting}
                  />
                </div>

                {/* Class Levels Dropdown */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Assign to Class Levels
                  </label>

                  {/* Selected Classes */}
                  {formData.classLevelIds.length > 0 && (
                    <div className="mb-3 p-3 rounded-xl bg-primary/5 border border-primary/20">
                      <div className="flex flex-wrap gap-2 items-center">
                        {formData.classLevelIds.map((classId) => {
                          const classItem = classes.find(
                            (c) => c.id === classId,
                          );
                          return classItem ? (
                            <span
                              key={classId}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-primary/10 text-primary text-sm"
                            >
                              {classItem.name}
                              <button
                                type="button"
                                onClick={() => handleRemoveClassLevel(classId)}
                                className="hover:text-red-600 transition-colors ml-1"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ) : null;
                        })}
                        {/* Clear All Button - Only show if there are selected classes */}
                        {formData.classLevelIds.length > 0 && (
                          <button
                            type="button"
                            onClick={handleClearAllClasses}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-red-500/10 text-red-500 text-sm hover:bg-red-500/20 transition-colors ml-auto"
                          >
                            <X className="w-3 h-3" />
                            Clear All
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Dropdown Button */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className="w-full flex items-center justify-between px-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary hover:bg-surface transition-colors"
                    >
                      <span className="text-sm">
                        {availableClasses.length > 0
                          ? "Select class levels..."
                          : "No available class levels"}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          isDropdownOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {/* Dropdown Menu */}
                    <AnimatePresence>
                      {isDropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="absolute z-10 w-full mt-1 bg-surface border border-border rounded-xl shadow-lg max-h-60 overflow-y-auto"
                        >
                          {/* Assign All Button */}
                          {classes.length > 0 && (
                            <button
                              type="button"
                              onClick={handleAssignAllClasses}
                              className="w-full flex items-center gap-2 px-4 py-2 border-b border-border bg-primary/5 hover:bg-primary/10 transition-colors sticky top-0"
                            >
                              <Layers className="w-4 h-4 text-primary" />
                              <span className="text-sm font-medium text-primary">
                                Assign to All Classes ({classes.length})
                              </span>
                            </button>
                          )}

                          {/* Individual Class Options */}
                          {availableClasses.length > 0 ? (
                            availableClasses.map((classItem: classInterface) => (
                              <button
                                key={classItem.id}
                                type="button"
                                onClick={() => handleAddClassLevel(classItem.id)}
                                className="w-full flex items-center justify-between px-4 py-2 text-left hover:bg-surface-secondary transition-colors"
                              >
                                <span className="text-sm text-text-primary">
                                  {classItem.name}
                                </span>
                                {classItem.classArms &&
                                  classItem.classArms.length > 0 && (
                                    <span className="text-xs text-text-secondary">
                                      ({classItem.classArms.length} arms)
                                    </span>
                                  )}
                              </button>
                            ))
                          ) : (
                            <div className="px-4 py-3 text-sm text-text-secondary text-center">
                              All classes already assigned
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Helper Text */}
                  {formData.classLevelIds.length === 0 && (
                    <p className="text-xs text-text-secondary mt-2">
                      Please select at least one class level
                    </p>
                  )}
                </div>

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
                        {editingSubject ? "Updating..." : "Creating..."}
                      </span>
                    ) : editingSubject ? (
                      "Update Subject"
                    ) : (
                      "Create Subject"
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

export default SubjectModal;