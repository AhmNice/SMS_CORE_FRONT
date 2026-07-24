import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Upload,
  Loader2,
  FileText,
  CheckCircle,
  AlertCircle,
  Download,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";

interface UploadStudentCSVModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

interface UploadProgress {
  fileName: string;
  progress: number;
  status: "uploading" | "processing" | "completed" | "failed";
  total?: number;
  processed?: number;
  succeeded?: number;
  failed?: number;
}

interface ValidationError {
  row: number;
  field: string;
  message: string;
}

const UploadStudentCSVModal: React.FC<UploadStudentCSVModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      resetState();
    }
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !uploading) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, uploading]);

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

  const resetState = () => {
    setSelectedFile(null);
    setUploadProgress(null);
    setValidationErrors([]);
    setUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClose = () => {
    if (!uploading) {
      resetState();
      onClose();
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && !uploading) {
      handleClose();
    }
  };

  const handleFileSelect = (file: File) => {
    // Validate file type
    const validTypes = [
      "text/csv",
      "application/vnd.ms-excel",
      ".csv",
    ];

    if (!validTypes.includes(file.type) && !file.name.endsWith(".csv")) {
      toast.error("Please upload a valid CSV file");
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size must be less than 10MB");
      return;
    }

    setSelectedFile(file);
    setValidationErrors([]);
    setUploadProgress(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const removeFile = () => {
    if (!uploading) {
      setSelectedFile(null);
      setValidationErrors([]);
      setUploadProgress(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const downloadTemplate = () => {
    // CSV template headers
    const headers = [
      "fullName",
      "admissionNumber",
      "age",
      "gender",
      "guardianName",
      "guardianContact",
      "classArm",
      "session",
      "term",
    ];

    // Sample data row
    const sampleRow = [
      "John Doe",
      "2024001",
      "15",
      "MALE",
      "Jane Doe",
      "+1234567890",
      "JSS 1A",
      "2016/2017",
      "FIRST TERM",
    ];

    const csvContent = [
      headers.join(","),
      sampleRow.join(","),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "student_upload_template.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success("Template downloaded successfully");
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select a file to upload");
      return;
    }

    setUploading(true);
    setUploadProgress({
      fileName: selectedFile.name,
      progress: 0,
      status: "uploading",
    });

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("type", "students");

      // Simulate upload progress (replace with actual upload logic)
      // const response = await uploadStudentsCSV(formData);

      // TODO: Replace with actual API call
      const response = {
        success: true,
        message: "Students uploaded successfully",
        data: {
          total: 100,
          processed: 100,
          succeeded: 95,
          failed: 5,
          errors: [
            { row: 10, field: "email", message: "Invalid email format" },
            { row: 25, field: "age", message: "Age must be between 1 and 100" },
          ]
        }
      };

      if (response.success) {
        // Simulate progress completion
        for (let i = 0; i <= 100; i += 10) {
          await new Promise(resolve => setTimeout(resolve, 100));
          setUploadProgress(prev => prev ? { ...prev, progress: i } : null);
        }

        setUploadProgress({
          fileName: selectedFile.name,
          progress: 100,
          status: "completed",
          total: response.data?.total || 0,
          processed: response.data?.processed || 0,
          succeeded: response.data?.succeeded || 0,
          failed: response.data?.failed || 0,
        });

        toast.success(response.message || "Students uploaded successfully");

        // Show validation errors if any
        if (response.data?.errors && response.data.errors.length > 0) {
          setValidationErrors(response.data.errors);
          toast.error(`${response.data.errors.length} rows had errors`);
        } else {
          setTimeout(() => {
            onSuccess?.();
            handleClose();
          }, 2000);
        }
      } else {
        throw new Error(response.message || "Upload failed");
      }
    } catch (error: any) {
      setUploadProgress({
        fileName: selectedFile.name,
        progress: 0,
        status: "failed",
      });

      // Handle validation errors from backend
      if (error.errors && Array.isArray(error.errors)) {
        setValidationErrors(error.errors);
        toast.error("Please fix the validation errors");
      } else {
        toast.error(error.message || "Failed to upload students");
      }
    } finally {
      setUploading(false);
    }
  };

  const getStatusIcon = () => {
    if (!uploadProgress) return null;

    switch (uploadProgress.status) {
      case "uploading":
      case "processing":
        return <Loader2 className="w-8 h-8 text-primary animate-spin" />;
      case "completed":
        return <CheckCircle className="w-8 h-8 text-green-500" />;
      case "failed":
        return <AlertCircle className="w-8 h-8 text-red-500" />;
      default:
        return null;
    }
  };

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
            className="bg-surface rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col"
          >
            {/* Header - Fixed */}
            <div className="p-6 border-b border-border flex-shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded-xl bg-primary/10 flex-shrink-0">
                    <Upload className="w-5 h-5 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-xl font-bold text-text-primary truncate">
                      Upload Students
                    </h2>
                    <p className="text-sm text-text-secondary truncate">
                      Bulk upload students using CSV file
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  disabled={uploading}
                  className="p-2 rounded-lg hover:bg-surface-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                >
                  <X className="w-5 h-5 text-text-secondary" />
                </button>
              </div>
            </div>

            {/* Content - Scrollable */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-6">
                {/* Template Download */}
                <div className="bg-primary/5 rounded-xl p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <FileText className="w-8 h-8 text-primary flex-shrink-0" />
                      <div className="min-w-0">
                        <h3 className="font-semibold text-text-primary truncate">
                          CSV Template
                        </h3>
                        <p className="text-sm text-text-secondary">
                          Download the template to see the required format
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={downloadTemplate}
                      disabled={uploading}
                      className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                    >
                      <Download className="w-4 h-4" />
                      Download Template
                    </button>
                  </div>
                </div>

                {/* File Upload Area */}
                {!uploadProgress && (
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => !uploading && fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                      !uploading ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'
                    } ${
                      isDragging
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileInputChange}
                      accept=".csv"
                      disabled={uploading}
                      className="hidden"
                    />
                    <Upload className="w-12 h-12 text-text-secondary mx-auto mb-3" />
                    <p className="text-text-primary font-medium mb-1">
                      {uploading ? "Upload in progress..." : "Click or drag CSV file here"}
                    </p>
                    <p className="text-text-secondary text-sm">
                      Supported format: .csv (Max 10MB)
                    </p>
                  </div>
                )}

                {/* Selected File Info */}
                {selectedFile && !uploadProgress && (
                  <div className="bg-surface-secondary rounded-xl p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText className="w-8 h-8 text-primary flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="font-medium text-text-primary truncate">
                            {selectedFile.name}
                          </p>
                          <p className="text-sm text-text-secondary">
                            {(selectedFile.size / 1024).toFixed(2)} KB
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={removeFile}
                        disabled={uploading}
                        className="p-2 rounded-lg hover:bg-red-100 text-red-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Upload Progress */}
                {uploadProgress && (
                  <div className="bg-surface-secondary rounded-xl p-4">
                    <div className="flex items-center gap-3 mb-3">
                      {getStatusIcon()}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-text-primary truncate">
                          {uploadProgress.fileName}
                        </p>
                        <p className="text-sm text-text-secondary capitalize">
                          {uploadProgress.status}
                        </p>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    {uploadProgress.status === "uploading" && (
                      <div className="w-full h-2 bg-surface rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary transition-all duration-300"
                          style={{ width: `${uploadProgress.progress}%` }}
                        />
                      </div>
                    )}

                    {/* Summary Stats */}
                    {uploadProgress.status === "completed" && (
                      <div className="grid grid-cols-3 gap-3 mt-3 pt-3 border-t border-border">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-text-primary">
                            {uploadProgress.total || 0}
                          </p>
                          <p className="text-xs text-text-secondary">Total</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-green-500">
                            {uploadProgress.succeeded || 0}
                          </p>
                          <p className="text-xs text-text-secondary">Success</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-red-500">
                            {uploadProgress.failed || 0}
                          </p>
                          <p className="text-xs text-text-secondary">Failed</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Validation Errors */}
                {validationErrors.length > 0 && (
                  <div className="bg-red-50 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                      <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                      <h3 className="font-semibold text-red-700">
                        Validation Errors
                      </h3>
                      <span className="text-sm text-red-600">
                        ({validationErrors.length} errors)
                      </span>
                    </div>
                    <div className="max-h-48 overflow-y-auto space-y-2">
                      {validationErrors.map((error, index) => (
                        <div
                          key={index}
                          className="text-sm bg-white rounded-lg p-2 border border-red-200"
                        >
                          <span className="font-medium text-red-700">
                            Row {error.row}:
                          </span>{" "}
                          <span className="text-red-600">
                            {error.field} - {error.message}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* CSV Format Requirements */}
                <div className="bg-blue-50 rounded-xl p-4">
                  <h3 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
                    <FileText className="w-4 h-4 flex-shrink-0" />
                    CSV Format Requirements
                  </h3>
                  <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
                    <li>First row must contain column headers</li>
                    <li>Required columns: fullName, admissionNumber, age, gender</li>
                    <li>Gender must be: MALE, FEMALE, or OTHER</li>
                    <li>Age must be between 1 and 100</li>
                    <li>Guardian contact should be a valid phone number</li>
                    <li>Class Arm, Session, and Term must exist in the system</li>
                    <li>Any columns without value should be filled with NIL</li>
                    <li>Any additional columns will be ignored</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Footer - Fixed */}
            <div className="p-6 border-t border-border flex-shrink-0">
              {/* Action Buttons */}
              {!uploadProgress && (
                <div className="flex gap-3">
                  <button
                    onClick={handleUpload}
                    disabled={!selectedFile || uploading}
                    className="flex-1 px-4 py-2 cursor-pointer rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <Upload className="w-4 h-4" />
                    Upload Students
                  </button>
                  <button
                    onClick={handleClose}
                    disabled={uploading}
                    className="flex-1 px-4 py-2 cursor-pointer rounded-xl border border-border text-text-primary font-semibold hover:bg-surface-secondary transition-all disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              )}

              {/* Close Button for Completed State */}
              {uploadProgress?.status === "completed" && (
                <button
                  onClick={() => {
                    onSuccess?.();
                    handleClose();
                  }}
                  className="w-full px-4 py-2 cursor-pointer rounded-xl bg-green-500 text-white font-semibold hover:bg-green-600 transition-all"
                >
                  Done
                </button>
              )}

              {/* Retry Button for Failed State */}
              {uploadProgress?.status === "failed" && (
                <div className="flex gap-3">
                  <button
                    onClick={handleUpload}
                    className="flex-1 px-4 py-2 cursor-pointer rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all flex items-center justify-center gap-2"
                  >
                    <Upload className="w-4 h-4" />
                    Retry Upload
                  </button>
                  <button
                    onClick={resetState}
                    className="flex-1 px-4 py-2 cursor-pointer rounded-xl border border-border text-text-primary font-semibold hover:bg-surface-secondary transition-all"
                  >
                    Upload New File
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default UploadStudentCSVModal;