
import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { AlertCircle } from "lucide-react";

interface ActivateTermModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  selectedTerm: any | null;
  activeTerm: any | null;
}

const ActivateTermModal: React.FC<ActivateTermModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  selectedTerm,
  activeTerm,
}) => {
  return (
    <AnimatePresence>
      {isOpen && selectedTerm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-surface rounded-2xl shadow-xl max-w-md w-full"
          >
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-full bg-yellow-500/15 border border-yellow-500/30">
                  <AlertCircle className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                </div>
                <h2 className="text-xl font-bold text-text-primary">
                  Activate Term
                </h2>
              </div>

              <p className="text-text-secondary mb-6">
                Are you sure you want to activate{" "}
                <strong className="text-text-primary">
                  {selectedTerm?.name?.replace("_", " ")}
                </strong>{" "}
                as the current academic term?
                {activeTerm && (
                  <span className="block mt-2 text-sm text-yellow-600 dark:text-yellow-400">
                    Note: This will deactivate the current active term (
                    {activeTerm.name.replace("_", " ")}).
                  </span>
                )}
              </p>

              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onConfirm}
                  className="flex-1 px-4 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all"
                >
                  Yes, Activate
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onClose}
                  className="flex-1 px-4 py-2 rounded-xl border border-border text-text-primary font-semibold hover:bg-surface-secondary transition-all"
                >
                  Cancel
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ActivateTermModal;