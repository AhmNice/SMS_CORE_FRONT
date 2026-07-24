import { AnimatePresence, motion } from "motion/react";
import { useResultPinStore } from "../../store/resultPinStore";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  X,
  Copy,
  CheckCircle,
  Clock,
  Calendar,
  User,
  Hash,
  Key,
  RefreshCw,
  Loader2,
  AlertCircle,
} from "lucide-react";
import type { ResultPin } from "../../Pages/ResultPinView";

interface ViewPinDetailsProps {
  isOpen: boolean;
  pinId: string;
  onClose: () => void;
  onRegenerate?: (pinId: string, newPin: string) => void;
}

const ViewPinDetails = ({
  isOpen,
  pinId,
  onClose,
  onRegenerate,
}: ViewPinDetailsProps) => {
  const { getResultPinDetails, regeneratePin } = useResultPinStore();
  const [pinDetails, setPinDetails] = useState<ResultPin | null>(null);
  const [loading, setLoading] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [showRegenerateConfirm, setShowRegenerateConfirm] = useState(false);
  const [newGeneratedPin, setNewGeneratedPin] = useState<string | null>(null);

  const fetchPinDetails = async () => {
    setLoading(true);
    try {
      const response = await getResultPinDetails(pinId);
      if (response.success) {
        setPinDetails(response.data);
      } else {
        toast.error(response.message || "Failed to fetch PIN details");
      }
    } catch (error) {
      console.error("Error fetching PIN details:", error);
      toast.error("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && pinId) {
      fetchPinDetails();
    }
  }, [isOpen, pinId]);

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      const response = await regeneratePin({
        pinId,
        serialNumber: pinDetails?.serialNumber || "",
      });
      if (response.success) {
        setNewGeneratedPin(response.data.newPin);
        setPinDetails(response.data.updatedData);
        setShowRegenerateConfirm(false);
        toast.success("New PIN generated successfully!");
        if (onRegenerate) {
          onRegenerate(pinId, response.data.updatedData);
        }
      } else {
        toast.error(response.message || "Failed to regenerate PIN");
      }
    } catch (error) {
      console.error("Error regenerating PIN:", error);
      toast.error("An error occurred");
    } finally {
      setRegenerating(false);
    }
  };

  const handleCopyPin = (pin: string) => {
    navigator.clipboard.writeText(pin);
    toast.success("PIN copied to clipboard!");
  };

  const getStatusConfig = () => {
    if (!pinDetails) return null;

    const isExpired = new Date(pinDetails.expiresAt) < new Date();

    if (!pinDetails.isActive) {
      return {
        text: "Inactive",
        color: "text-gray-500",
        bgColor: "bg-gray-500/10",
        icon: X,
      };
    }
    if (pinDetails.isUsed) {
      return {
        text: "Used",
        color: "text-blue-500",
        bgColor: "bg-blue-500/10",
        icon: CheckCircle,
      };
    }
    if (isExpired) {
      return {
        text: "Expired",
        color: "text-red-500",
        bgColor: "bg-red-500/10",
        icon: Clock,
      };
    }
    return {
      text: "Active",
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      icon: CheckCircle,
    };
  };

  const statusConfig = getStatusConfig();
  const StatusIcon = statusConfig?.icon;
  const isExpired = pinDetails && new Date(pinDetails.expiresAt) < new Date();
  const isActive = pinDetails?.isActive && !pinDetails?.isUsed && !isExpired;

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString();
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-surface rounded-xl border border-border max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-xl flex flex-col"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-5 border-b border-border">
                <div>
                  <h2 className="text-lg font-bold text-text-primary">
                    PIN Details
                  </h2>
                  <p className="text-xs text-text-secondary mt-0.5">
                    Serial Number: {pinDetails?.serialNumber}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="p-1 rounded-lg hover:bg-surface-secondary transition-colors"
                >
                  <X className="w-5 h-5 text-text-secondary" />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-auto p-5">
                {loading ? (
                  <div className="flex items-center justify-center py-16">
                    <Loader2 className="w-8 h-8 text-primary animate-spin" />
                  </div>
                ) : pinDetails ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Left Column - PIN Information */}
                    <div className="space-y-4">
                      <h3 className="text-sm font-semibold text-text-primary border-b border-border pb-2">
                        PIN Information
                      </h3>

                      {/* PIN Code */}
                      <div className="bg-primary/5 rounded-lg p-3 border border-primary/20">
                        <div className="flex items-center gap-2 mb-1">
                          <Key className="w-4 h-4 text-primary" />
                          <span className="text-xs text-text-secondary">
                            PIN Code
                          </span>
                        </div>
                        <code className="text-xs text-text-secondary">
                          •••••••• (Encrypted for security)
                        </code>
                      </div>

                      {/* Status */}
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-text-secondary">
                          Status
                        </span>
                        <div
                          className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs ${statusConfig?.bgColor} ${statusConfig?.color}`}
                        >
                          {StatusIcon && <StatusIcon className="w-3 h-3" />}
                          {statusConfig?.text}
                        </div>
                      </div>

                      {/* Usage */}
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-text-secondary">
                          Usage Count
                        </span>
                        <span className="text-sm text-text-primary">
                          {pinDetails.usageCount} / {pinDetails.maxUsages}
                        </span>
                      </div>

                      {/* Is Active */}
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-text-secondary">
                          Is Active
                        </span>
                        <span
                          className={`text-sm ${pinDetails.isActive ? "text-green-500" : "text-red-500"}`}
                        >
                          {pinDetails.isActive ? "Yes" : "No"}
                        </span>
                      </div>

                      {/* Dates */}
                      <div className="space-y-2 pt-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-3.5 h-3.5 text-text-secondary" />
                            <span className="text-sm text-text-secondary">
                              Created
                            </span>
                          </div>
                          <span className="text-sm text-text-primary">
                            {formatDate(pinDetails.createdAt)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-text-secondary" />
                            <span className="text-sm text-text-secondary">
                              Expires
                            </span>
                          </div>
                          <span
                            className={`text-sm ${isExpired ? "text-red-500" : "text-text-primary"}`}
                          >
                            {formatDate(pinDetails.expiresAt)}
                          </span>
                        </div>

                        {pinDetails.usedAt && (
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Clock className="w-3.5 h-3.5 text-text-secondary" />
                              <span className="text-sm text-text-secondary">
                                Used At
                              </span>
                            </div>
                            <span className="text-sm text-text-primary">
                              {formatDate(pinDetails.usedAt)}
                            </span>
                          </div>
                        )}

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-text-secondary" />
                            <span className="text-sm text-text-secondary">
                              Updated
                            </span>
                          </div>
                          <span className="text-sm text-text-primary">
                            {pinDetails.updatedAt
                              ? formatDate(pinDetails.updatedAt)
                              : "No update"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right Column - Assignment Information */}
                    <div className="space-y-4">
                      <h3 className="text-sm font-semibold text-text-primary border-b border-border pb-2">
                        Assignment Information
                      </h3>

                      {/* Student Assignment */}
                      <div className="bg-surface-secondary rounded-lg p-3 border border-border">
                        <div className="flex items-center gap-2 mb-2">
                          <User className="w-4 h-4 text-text-secondary" />
                          <span className="text-xs text-text-secondary">
                            Student Assignment
                          </span>
                        </div>
                        {pinDetails.usedBy ? (
                          <div>
                            <p className="text-sm font-medium text-text-primary">
                              Student: {pinDetails.usedBy.fullName}
                            </p>
                            <p className="text-xs text-text-secondary mt-1">
                              Admission Number:{" "}
                              {pinDetails.usedBy.admissionNumber}
                            </p>
                          </div>
                        ) : (
                          <p className="text-sm text-text-secondary italic">
                            Not assigned to any student
                          </p>
                        )}
                      </div>

                      {/* Batch Information */}
                      <div className="bg-surface-secondary rounded-lg p-3 border border-border">
                        <div className="flex items-center gap-2 mb-2">
                          <Hash className="w-4 h-4 text-text-secondary" />
                          <span className="text-xs text-text-secondary">
                            Batch Information
                          </span>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm text-text-primary">
                            <span className="text-text-secondary">
                              Batch ID:
                            </span>{" "}
                            {pinDetails.resultPinBatchId}
                          </p>
                          {pinDetails.resultBatchId && (
                            <p className="text-sm text-text-primary">
                              <span className="text-text-secondary">
                                Result Batch:
                              </span>{" "}
                              {pinDetails.resultBatchId}
                            </p>
                          )}
                          <p className="text-sm text-text-primary">
                            <span className="text-text-secondary">
                              Session:
                            </span>{" "}
                            {pinDetails.academicSession}
                          </p>
                          <p className="text-sm text-text-primary">
                            <span className="text-text-secondary">Term:</span>{" "}
                            {pinDetails.term.replace(/_/g, " ")}
                          </p>
                        </div>
                      </div>

                      {/* Regenerate Warning */}
                      {isActive && (
                        <div className="bg-yellow-500/10 rounded-lg p-3 border border-yellow-500/20">
                          <div className="flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 text-yellow-500 mt-0.5" />
                            <div>
                              <p className="text-xs text-yellow-500 font-medium">
                                Regenerate PIN
                              </p>
                              <p className="text-xs text-yellow-500/80 mt-1">
                                Regenerating will create a new PIN code. The old
                                PIN will be deactivated immediately.
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-text-secondary">No PIN details found</p>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex justify-end gap-3 p-5 border-t border-border">
                {isActive && (
                  <button
                    onClick={() => setShowRegenerateConfirm(true)}
                    disabled={regenerating}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-yellow-500 text-white hover:bg-yellow-600 transition-colors text-sm"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Regenerate PIN
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="px-4 py-1.5 rounded-lg border border-border text-text-primary hover:bg-surface-secondary transition-colors text-sm"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Regenerate Confirmation Modal */}
      <AnimatePresence>
        {showRegenerateConfirm && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-surface rounded-xl border border-border max-w-md w-full overflow-hidden shadow-xl"
            >
              <div className="flex items-center justify-between p-5 border-b border-border">
                <h2 className="text-lg font-bold text-text-primary">
                  Regenerate PIN?
                </h2>
                <button
                  onClick={() => setShowRegenerateConfirm(false)}
                  className="p-1 rounded-lg hover:bg-surface-secondary transition-colors"
                >
                  <X className="w-5 h-5 text-text-secondary" />
                </button>
              </div>

              <div className="p-5">
                <div className="bg-yellow-500/10 rounded-lg p-4 border border-yellow-500/20">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-yellow-500 mt-0.5" />
                    <div>
                      <p className="text-sm text-yellow-500 font-medium mb-2">
                        Are you sure?
                      </p>
                      <p className="text-sm text-text-secondary">
                        This action will:
                      </p>
                      <ul className="text-xs text-text-secondary mt-2 space-y-1 list-disc list-inside">
                        <li>Generate a brand new PIN code</li>
                        <li>Deactivate the current PIN immediately</li>
                        <li>The old PIN will no longer work</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 p-5 border-t border-border">
                <button
                  onClick={() => setShowRegenerateConfirm(false)}
                  className="px-4 py-1.5 rounded-lg border border-border text-text-primary hover:bg-surface-secondary transition-colors text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRegenerate}
                  disabled={regenerating}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-yellow-500 text-white hover:bg-yellow-600 transition-colors text-sm disabled:opacity-50"
                >
                  {regenerating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  Confirm Regenerate
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Success Modal with New PIN */}
      <AnimatePresence>
        {newGeneratedPin && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-surface rounded-xl border border-border max-w-md w-full overflow-hidden shadow-xl"
            >
              <div className="flex items-center justify-between p-5 border-b border-border">
                <h2 className="text-lg font-bold text-green-500">
                  PIN Regenerated!
                </h2>
                <button
                  onClick={() => setNewGeneratedPin(null)}
                  className="p-1 rounded-lg hover:bg-surface-secondary transition-colors"
                >
                  <X className="w-5 h-5 text-text-secondary" />
                </button>
              </div>

              <div className="p-5 text-center">
                <div className="bg-green-500/10 rounded-lg p-4 border border-green-500/20">
                  <p className="text-xs text-text-secondary mb-2">
                    New PIN Code
                  </p>
                  <code className="text-2xl font-mono font-bold text-primary tracking-wider">
                    {newGeneratedPin}
                  </code>
                  <button
                    onClick={() => handleCopyPin(newGeneratedPin)}
                    className="mt-3 flex items-center gap-1.5 mx-auto px-3 py-1 rounded-lg border border-primary text-primary hover:bg-primary/10 transition-colors text-sm"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy PIN
                  </button>
                </div>
                <p className="text-xs text-text-secondary mt-4">
                  The new PIN has been generated. The old PIN has been
                  deactivated.
                </p>
              </div>

              <div className="flex justify-end p-5 border-t border-border">
                <button
                  onClick={() => {
                    setNewGeneratedPin(null);
                    onClose();
                  }}
                  className="px-4 py-1.5 rounded-lg bg-primary text-white hover:bg-primary-hover transition-colors text-sm"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ViewPinDetails;
