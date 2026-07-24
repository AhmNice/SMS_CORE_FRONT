import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AlertTriangle, Loader2, X } from "lucide-react";

interface ConfirmModalProps {
  action: "delete" | "archive" | "restore" | "deactivate" | "activate";
  title?: string;
  message?: string;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  itemName?: string;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  action,
  title,
  message,
  isOpen,
  onClose,
  onConfirm,
  itemName,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getActionConfig = () => {
    switch (action) {
      case "delete":
        return {
          title: title || "Delete Item",
          message: message || `Are you sure you want to delete ${itemName ? `"${itemName}"` : "this item"}? This action cannot be undone.`,
          icon: <AlertTriangle className="w-6 h-6 text-red-500" />,
          buttonText: "Yes, Delete",
          buttonColor: "bg-red-600 hover:bg-red-700",
          confirmButtonClass: "bg-red-600 hover:bg-red-700",
        };
      case "archive":
        return {
          title: title || "Archive Item",
          message: message || `Are you sure you want to archive ${itemName ? `"${itemName}"` : "this item"}? Archived items can be restored later.`,
          icon: <AlertTriangle className="w-6 h-6 text-amber-500" />,
          buttonText: "Yes, Archive",
          buttonColor: "bg-amber-600 hover:bg-amber-700",
          confirmButtonClass: "bg-amber-600 hover:bg-amber-700",
        };
      case "restore":
        return {
          title: title || "Restore Item",
          message: message || `Are you sure you want to restore ${itemName ? `"${itemName}"` : "this item"}?`,
          icon: <AlertTriangle className="w-6 h-6 text-green-500" />,
          buttonText: "Yes, Restore",
          buttonColor: "bg-green-600 hover:bg-green-700",
          confirmButtonClass: "bg-green-600 hover:bg-green-700",
        };
      case "deactivate":
        return {
          title: title || "Deactivate Item",
          message: message || `Are you sure you want to deactivate ${itemName ? `"${itemName}"` : "this item"}? Deactivated items will not be accessible.`,
          icon: <AlertTriangle className="w-6 h-6 text-orange-500" />,
          buttonText: "Yes, Deactivate",
          buttonColor: "bg-orange-600 hover:bg-orange-700",
          confirmButtonClass: "bg-orange-600 hover:bg-orange-700",
        };
      case "activate":
        return {
          title: title || "Activate Item",
          message: message || `Are you sure you want to activate ${itemName ? `"${itemName}"` : "this item"}?`,
          icon: <AlertTriangle className="w-6 h-6 text-blue-500" />,
          buttonText: "Yes, Activate",
          buttonColor: "bg-blue-600 hover:bg-blue-700",
          confirmButtonClass: "bg-blue-600 hover:bg-blue-700",
        };
      default:
        return {
          title: title || "Confirm Action",
          message: message || "Are you sure you want to perform this action?",
          icon: <AlertTriangle className="w-6 h-6 text-amber-500" />,
          buttonText: "Confirm",
          buttonColor: "bg-primary hover:bg-primary-hover",
          confirmButtonClass: "bg-primary hover:bg-primary-hover",
        };
    }
  };

  const config = getActionConfig();

  const handleConfirm = async () => {
    setError(null);
    setLoading(true);
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
      setError(null);
    }
  };

  // Function to render message with bold item name
  const renderMessage = () => {
    if (message) return message;

    const baseMessage = config.message;
    if (!itemName) return baseMessage;

    // Split the message to bold the item name
    const parts = baseMessage.split(`"${itemName}"`);
    if (parts.length === 1) return baseMessage;

    return (
      <>
        {parts[0]}
        <strong className="font-bold text-text-primary">{itemName}</strong>
        {parts[1]}
      </>
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-surface rounded-2xl shadow-xl max-w-md w-full"
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-surface-secondary">
                    {config.icon}
                  </div>
                  <h2 className="text-xl font-bold text-text-primary">
                    {config.title}
                  </h2>
                </div>
                <button
                  onClick={handleClose}
                  disabled={loading}
                  className="p-1 rounded-lg hover:bg-surface-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <X className="w-5 h-5 text-text-secondary" />
                </button>
              </div>

              {/* Message */}
              <div className="mb-6">
                <p className="text-text-primary mb-2">
                  {renderMessage()}
                </p>
                {action === "delete" && (
                  <p className="text-xs text-red-400 mt-2 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    This action is permanent and cannot be reversed.
                  </p>
                )}
              </div>

              {/* Error Message */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20"
                >
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                    <p className="text-sm text-red-500">{error}</p>
                  </div>
                </motion.div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={handleConfirm}
                  disabled={loading}
                  className={`flex-1 px-4 py-2 rounded-xl text-white font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${config.buttonColor}`}
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {config.buttonText}ing...
                    </span>
                  ) : (
                    config.buttonText
                  )}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={handleClose}
                  disabled={loading}
                  className="flex-1 px-4 py-2 rounded-xl border border-border text-text-primary font-semibold hover:bg-surface-secondary transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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

export default ConfirmModal;