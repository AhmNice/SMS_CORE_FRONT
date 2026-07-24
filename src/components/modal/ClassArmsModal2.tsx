// ClassArmsModal.tsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Layers, Plus, X } from "lucide-react";
import toast from "react-hot-toast";
import type { classArmInterface, classInterface } from "../../store/classStore";


interface ClassArmsModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedClass: classInterface | null;
  onCreateArm: (classId: string, name: string) => Promise<any>;
  onDeleteArm: (classId: string, armId: string) => Promise<void>;
  onRefresh: () => Promise<void>;
}

const ClassArmsModal: React.FC<ClassArmsModalProps> = ({
  isOpen,
  onClose,
  selectedClass,
  onCreateArm,
  onDeleteArm,
  onRefresh,
}) => {
  const [newArmName, setNewArmName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleAddClassArm = async () => {
    if (!selectedClass || !newArmName.trim()) {
      toast.error("Please enter a class arm name");
      return;
    }

    setSubmitting(true);
    try {
      const response = await onCreateArm(selectedClass.id, newArmName.trim());
      if (response.success) {

        setNewArmName("");
        await onRefresh();
      }
    }  finally {
      setSubmitting(false);
    }
  };

  const handleDeleteClassArm = async (armId: string, armName: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete class arm "${armName}"?`,
    );
    if (!confirmed || !selectedClass) return;

    try {
      await onDeleteArm(selectedClass.id, armId);
      toast.success("Class arm deleted successfully");
      await onRefresh();
    } catch (error) {
      toast.error("Failed to delete class arm");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && selectedClass && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-surface rounded-2xl shadow-xl max-w-md w-full"
          >
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-full bg-primary/10">
                  <Layers className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-text-primary">
                    Manage Class Arms
                  </h2>
                  <p className="text-sm text-text-secondary">
                    {selectedClass.name}
                  </p>
                </div>
              </div>

              {/* Existing Arms */}
              {selectedClass.classArms && selectedClass.classArms.length > 0 && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Existing Class Arms ({selectedClass.classArms.length})
                  </label>
                  <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-1">
                    {selectedClass.classArms.map((arm: classArmInterface) => (
                      <span
                        key={arm.id}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-secondary border border-border text-text-primary text-sm"
                      >
                        {arm.name}
                        <button
                          onClick={() => handleDeleteClassArm(arm.id, arm.name)}
                          className="ml-1 p-0.5 rounded-full hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors"
                          disabled={submitting}
                        >
                          <X className="w-3 h-3 text-text-secondary hover:text-red-600" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Add New Arm */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Add New Class Arm
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newArmName}
                    onChange={(e) => setNewArmName(e.target.value)}
                    placeholder="e.g., A, B, Gold, Silver"
                    className="flex-1 px-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
                    disabled={submitting}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddClassArm();
                      }
                    }}
                  />
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleAddClassArm}
                    disabled={!newArmName.trim() || submitting}
                    className="px-4 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      "Add"
                    )}
                  </motion.button>
                </div>
                <p className="text-xs text-text-secondary mt-2">
                  Press Enter to add quickly
                </p>
              </div>

              {/* Info Box */}
              {(!selectedClass.classArms ||
                selectedClass.classArms.length === 0) && (
                <div className="mb-4 p-3 rounded-xl bg-primary/5 border border-primary/20">
                  <p className="text-xs text-text-primary">
                    Class arms help you organize students within the same class
                    level. Examples: A, B, C or Gold, Silver, Bronze.
                  </p>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() => {
                    onClose();
                    setNewArmName("");
                  }}
                  className="flex-1 px-4 py-2 rounded-xl border border-border text-text-primary font-semibold hover:bg-surface-secondary transition-all"
                >
                  Close
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ClassArmsModal;