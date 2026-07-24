import {
  Camera,
  Trash2,
  User,
  X,
  Mail,
  Phone,
  Calendar,
  Briefcase,
  RotateCcw,
  RefreshCw,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import React, { useRef, useState, useEffect } from "react";
import toast from "react-hot-toast";
import { formatErrorMessage } from "../../util/format";
import type { ErrorResponse } from "../../interface/error";
import { useClassArmStore } from "../../store/classArmStore";
import { useSessionStore } from "../../store/sessionStore";
import { useStudentStore } from "../../store/studentStore";
import { useUploadStore } from "../../store/uploadStore";
import { useSessionTermsStore } from "../../store/sessionTermsStore";

interface StudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  formData?: createStudentDTO;
  editingStudent?: any;
  onSubmit?: (data: createStudentDTO) => void;
}

export interface createStudentDTO {
  passportUrl?: string;
  fullName: string;
  age: number;
  gender: string;
  classArmId: string;
  sessionId: string;
  termId: string;
  guardianName: string;
  guardianContact: string;
  admissionNumber?: string;
}

const StudentModal: React.FC<StudentModalProps> = ({
  isOpen,
  onClose,
  editingStudent,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [apiErrors, setApiErrors] = useState<ErrorResponse[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [uploadRetryCount, setUploadRetryCount] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const MAX_RETRIES = 3;
  const [formData, setFormData] = useState<createStudentDTO>({
    fullName: "",
    age: 0,
    gender: "",
    classArmId: "",
    sessionId: "",
    termId: "",
    guardianName: "",
    guardianContact: "",
    admissionNumber: "",
    passportUrl: "",
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { fetchClassArms: getClassArms, classArms } = useClassArmStore();
  const { fetchSessions, sessions, sessionTerm } = useSessionStore();
  const { fetchSessionTerm } = useSessionTermsStore();
  const { createStudent, errorStudent } = useStudentStore();
  const [idempotentKey, setIdempotentKey] = useState<string>("");
  const prevEditingIdRef = useRef<string | number | null>(null);
  const { getCloudinarySignature, uploadImageToCloudinary } = useUploadStore();
  const [uploadingImage, setUploadingImage] = useState(false);
  const [terms, setTerms] = useState<any[]>([]);

  useEffect(() => {
    if (errorStudent) {
      setApiErrors(errorStudent);
    }
  }, [errorStudent]);

  useEffect(() => {
    if (isOpen) {
      const newIdempotentKey = crypto.randomUUID();
      setIdempotentKey(newIdempotentKey);
    }
  }, [isOpen]);

  useEffect(() => {
    const fetchData = () => {
      Promise.all([getClassArms(), fetchSessions()]);
    };
    fetchData();
  }, []);

  useEffect(() => {
    const getTerm = async () => {
      if (formData.sessionId) {
        const res = await fetchSessionTerm(formData.sessionId);
        if (res.success) {
          setTerms(res.data);
        }
      }
    };
    getTerm();
  }, [formData.sessionId]);

  // Populate form when editing — only when the editing target actually changes
  useEffect(() => {
    if (!editingStudent) {
      prevEditingIdRef.current = null;
      return;
    }

    const incomingId =
      (editingStudent as any).id ??
      (editingStudent as any).admissionNumber ??
      JSON.stringify(editingStudent);
    if (prevEditingIdRef.current === incomingId) return;
    prevEditingIdRef.current = incomingId;

    setFormData({
      fullName: editingStudent.user.fullName || "",
      age: editingStudent.age || 0,
      gender: editingStudent.gender || "",
      classArmId: editingStudent.classArmId || "",
      sessionId: editingStudent.sessionId || "",
      termId: editingStudent.termId || "",
      guardianName: editingStudent.guardianName || "",
      guardianContact: editingStudent.guardianContact || "",
      admissionNumber: editingStudent.admissionNumber || "",
      passportUrl: editingStudent.passportUrl || "",
    });

    if (editingStudent.passportUrl) {
      setPreviewUrl(editingStudent.passportUrl);
    }
  }, [editingStudent]);

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen]);

  const resetForm = () => {
    setFormData({
      fullName: "",
      age: 0,
      gender: "",
      classArmId: "",
      sessionId: "",
      termId: "",
      guardianName: "",
      guardianContact: "",
      admissionNumber: "",
      passportUrl: "",
    });
    setSelectedFile(null);
    setPreviewUrl("");
    setApiErrors([]);
    setUploadError(null);
    setUploadRetryCount(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleImagePick = () => {
    fileInputRef.current?.click();
  };

  const uploadImageWithRetry = async (
    file: File,
    retryCount = 0,
  ): Promise<string | null> => {
    try {
      setUploadError(null);
      const response = await getCloudinarySignature("student_passports");

      if (!response) {
        throw new Error("Failed to get upload signature");
      }

      const uploadedResult = await uploadImageToCloudinary(file, response);

      if (uploadedResult && uploadedResult.success && uploadedResult.url) {
        setUploadRetryCount(0);
        return uploadedResult.url;
      } else {
        throw new Error("Upload failed");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Upload failed";

      if (retryCount < MAX_RETRIES) {
        const nextRetry = retryCount + 1;
        setUploadRetryCount(nextRetry);
        toast.loading(
          `Retrying upload... (Attempt ${nextRetry}/${MAX_RETRIES})`,
          {
            id: "upload-retry",
          },
        );

        // Wait before retrying (exponential backoff)
        const delay = Math.pow(2, retryCount) * 1000;
        await new Promise((resolve) => setTimeout(resolve, delay));

        // Recursive retry
        return uploadImageWithRetry(file, nextRetry);
      } else {
        setUploadError(errorMessage);
        toast.error(
          `Image upload failed after ${MAX_RETRIES} attempts. Please try again.`,
          {
            id: "upload-failed",
          },
        );
        return null;
      }
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (apiErrors.length > 0) {
      clearErrors("passportUrl");
    }
    if (file) {
      const validTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
      if (!validTypes.includes(file.type)) {
        toast.error(
          "Please upload a valid image file (JPEG, PNG, GIF, or WebP)",
        );
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size must be less than 5MB");
        return;
      }
      setSelectedFile(file);
      const preview = URL.createObjectURL(file);
      setPreviewUrl(preview);
      setUploadingImage(true);
      setUploadError(null);
      setUploadRetryCount(0);

      try {
        const uploadedUrl = await uploadImageWithRetry(file);

        if (uploadedUrl) {
          setFormData((prev) => ({
            ...prev,
            passportUrl: uploadedUrl,
          }));
          toast.success("Image uploaded successfully", {
            id: "upload-success",
          });
        } else {
          // Keep the preview but mark the upload as failed
          setUploadError(
            "Image upload failed. Please try again or submit without image.",
          );
        }
      } catch (error) {
        console.error("Image upload error:", error);
        setUploadError("Failed to upload image");
      } finally {
        setUploadingImage(false);
      }
    }
  };

  const handleRetryUpload = async () => {
    if (!selectedFile) {
      toast.error("No file to upload");
      return;
    }

    setUploadingImage(true);
    setUploadError(null);
    setUploadRetryCount(0);

    try {
      const uploadedUrl = await uploadImageWithRetry(selectedFile);

      if (uploadedUrl) {
        setFormData((prev) => ({
          ...prev,
          passportUrl: uploadedUrl,
        }));
        toast.success("Image uploaded successfully");
      } else {
        setUploadError("Image upload failed. Please try again.");
      }
    } catch (error) {
      console.error("Retry upload error:", error);
      setUploadError("Failed to upload image");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = () => {
    setPreviewUrl("");
    setSelectedFile(null);
    setFormData((prev) => ({ ...prev, passportUrl: "" }));
    setUploadError(null);
    setUploadRetryCount(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;
    if (apiErrors.length > 0) {
      clearErrors(name);
    }
    setFormData((prev) => ({
      ...prev,
      [name]: name === "age" ? parseInt(value) || 0 : value,
    }));
  };

  const handleReset = () => {
    resetForm();
    toast.success("Form has been reset");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Check if there's an upload error and the user is trying to submit
    if (uploadError && selectedFile) {
      toast.error(
        "Please wait for image upload to complete or remove the image",
      );
      return;
    }

    setSubmitting(true);

    try {
      let passportUrl = formData.passportUrl;

      // If image is selected but not uploaded, try one more time
      if (selectedFile && !passportUrl) {
        toast.loading("Attempting final image upload...", {
          id: "final-upload",
        });
        const uploadedUrl = await uploadImageWithRetry(selectedFile);
        if (uploadedUrl) {
          passportUrl = uploadedUrl;
          toast.success("Image uploaded successfully", { id: "final-upload" });
        } else {
          toast.error(
            "Image upload failed. Please remove image or try again.",
            {
              id: "final-upload",
            },
          );
          return;
        }
      }

      const submitData = {
        ...formData,
        passportUrl,
      };

      const response = await createStudent(submitData, idempotentKey);
      if (response.success) {
        resetForm();
        onClose();
      } else {
        console.log(response);
        toast.error(response.message || "Failed to save student");
      }
    } catch (error) {
      toast.error("Failed to save student");
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const getFieldError = (fieldName: string) => {
    const error = apiErrors.find((err) => err.field === `body.${fieldName}`);
    return error ? formatErrorMessage(error.message) : null;
  };

  const clearErrors = (fieldName: string) => {
    setApiErrors((prev) =>
      prev.filter((err) => err.field !== `body.${fieldName}`),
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
            className="bg-surface rounded-2xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              {/* header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-text-primary">
                  {editingStudent ? "Edit Student" : "Enroll New Student"}
                </h2>
                <div className="flex items-center gap-2">
                  {/* Reset Button */}
                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={submitting}
                    className="p-2 rounded-lg hover:bg-surface-secondary transition-colors text-text-secondary hover:text-primary"
                    title="Reset Form"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  {/* Close Button */}
                  <button
                    onClick={onClose}
                    disabled={submitting}
                    className="p-2 rounded-lg hover:bg-surface-secondary transition-colors"
                  >
                    <X className="w-5 h-5 text-text-secondary" />
                  </button>
                </div>
              </div>

              {/* content */}
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Image Upload Section */}
                <div className="flex flex-col items-center gap-3">
                  {previewUrl ? (
                    <div className="relative group">
                      <img
                        alt="Student Passport"
                        className="w-32 h-32 rounded-full object-cover border-2 border-primary"
                        src={previewUrl}
                      />
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="absolute -top-2 -right-2 cursor-pointer p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div
                      onClick={handleImagePick}
                      className="cursor-pointer flex flex-col items-center justify-center rounded-full w-32 h-32 border-2 border-dashed border-border text-text-primary bg-surface-secondary hover:bg-surface-secondary/80 transition-colors"
                    >
                      <input
                        type="file"
                        hidden
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/jpeg,image/png,image/gif,image/webp"
                      />
                      <Camera className="text-text-secondary h-6 w-6 mb-2" />
                      <p className="text-text-secondary text-xs text-center px-2">
                        Upload photo
                      </p>
                    </div>
                  )}

                  {/* Upload Status Messages */}
                  {uploadingImage && (
                    <div className="flex items-center gap-2 text-sm text-primary">
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary border-t-transparent"></div>
                      <span>
                        Uploading image...{" "}
                        {uploadRetryCount > 0 &&
                          `(Retry ${uploadRetryCount}/${MAX_RETRIES})`}
                      </span>
                    </div>
                  )}

                  {uploadError && (
                    <div className="flex flex-col items-center gap-2 w-full">
                      <p className="text-sm text-red-500">{uploadError}</p>
                      {selectedFile && (
                        <button
                          type="button"
                          onClick={handleRetryUpload}
                          disabled={uploadingImage}
                          className="flex items-center gap-2 px-3 py-1 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                        >
                          <RefreshCw className="w-4 h-4" />
                          Retry Upload
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Basic Information */}
                <div className="space-y-4">
                  <h3 className="text-md font-semibold text-text-primary flex items-center gap-2 pb-2 border-b border-border">
                    <User className="w-4 h-4 text-primary" />
                    Basic Information
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Full Name */}
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="absolute h-4 w-4 left-3 top-3 text-text-secondary" />
                        <input
                          type="text"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleInputChange}
                          className={`w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border text-text-primary focus:outline-none focus:ring-2 transition-colors ${
                            getFieldError("fullName")
                              ? "border-red-500 focus:ring-red-500"
                              : "border-border focus:ring-primary"
                          }`}
                          placeholder="Enter full name"
                          required
                        />
                      </div>
                      {getFieldError("fullName") && (
                        <p className="text-xs text-red-500 mt-1">
                          {getFieldError("fullName")}
                        </p>
                      )}
                    </div>

                    {/* Age */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Age <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Calendar className="absolute h-4 w-4 left-3 top-3 text-text-secondary" />
                        <input
                          type="number"
                          name="age"
                          value={formData.age || ""}
                          onChange={handleInputChange}
                          className={`w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border text-text-primary focus:outline-none focus:ring-2 transition-colors ${
                            getFieldError("age")
                              ? "border-red-500 focus:ring-red-500"
                              : "border-border focus:ring-primary"
                          }`}
                          placeholder="Enter age"
                          min="1"
                          max="100"
                          required
                        />
                      </div>
                      {getFieldError("age") && (
                        <p className="text-xs text-red-500 mt-1">
                          {getFieldError("age")}
                        </p>
                      )}
                    </div>

                    {/* Gender */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Gender <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="gender"
                        value={formData.gender}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-2 rounded-xl bg-surface-secondary border text-text-primary focus:outline-none focus:ring-2 transition-colors ${
                          getFieldError("gender")
                            ? "border-red-500 focus:ring-red-500"
                            : "border-border focus:ring-primary"
                        }`}
                        required
                      >
                        <option value="">Select Gender</option>
                        <option value="MALE">Male</option>
                        <option value="FEMALE">Female</option>
                        <option value="OTHER">Other</option>
                      </select>
                      {getFieldError("gender") && (
                        <p className="text-xs text-red-500 mt-1">
                          {getFieldError("gender")}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Academic Information */}
                <div className="space-y-4">
                  <h3 className="text-md font-semibold text-text-primary flex items-center gap-2 pb-2 border-b border-border">
                    <Briefcase className="w-4 h-4 text-primary" />
                    Academic Information
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Class Arm ID */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Class <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="classArmId"
                        value={formData.classArmId}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
                        required
                      >
                        <option value="">Select Class</option>
                        {classArms &&
                          classArms.map((arm) => (
                            <option key={arm.id} value={arm.id}>
                              {arm.classLevel?.name} {arm.name}
                            </option>
                          ))}
                      </select>
                    </div>

                    {/* Session ID */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Session <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="sessionId"
                        value={formData.sessionId}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
                        required
                      >
                        <option value="">Select Session</option>
                        {sessions &&
                          sessions.map((session) => (
                            <option key={session.id} value={session.id}>
                              {session.name} {session.isCurrent && "(Current)"}
                            </option>
                          ))}
                      </select>
                    </div>

                    {/* Term ID */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Term <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="termId"
                        value={formData.termId}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
                        required
                      >
                        <option value="">Select Term</option>
                        {terms &&
                          terms.map((term) => (
                            <option key={term.id} value={term.id}>
                              {term.name?.replace(/_/g, " ")}{" "}
                              {term.isCurrent && "(Current)"}
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Guardian Information */}
                <div className="space-y-4">
                  <h3 className="text-md font-semibold text-text-primary flex items-center gap-2 pb-2 border-b border-border">
                    <Mail className="w-4 h-4 text-primary" />
                    Guardian Information
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Guardian Name */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Guardian Name <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="absolute h-4 w-4 left-3 top-3 text-text-secondary" />
                        <input
                          type="text"
                          name="guardianName"
                          value={formData.guardianName}
                          onChange={handleInputChange}
                          className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
                          placeholder="Enter guardian name"
                          required
                        />
                      </div>
                    </div>

                    {/* Guardian Contact */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Guardian Contact <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="absolute h-4 w-4 left-3 top-3 text-text-secondary" />
                        <input
                          type="tel"
                          name="guardianContact"
                          value={formData.guardianContact}
                          onChange={handleInputChange}
                          className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
                          placeholder="Enter guardian contact"
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Admission Number (Optional) */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Admission Number{" "}
                    <span className="text-text-secondary">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    name="admissionNumber"
                    value={formData.admissionNumber || ""}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
                    placeholder="Enter admission number"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t border-border">
                  <button
                    type="submit"
                    disabled={submitting || uploadingImage}
                    className="flex-1 px-4 py-2 cursor-pointer rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting
                      ? "Saving..."
                      : uploadingImage
                        ? "Uploading Image..."
                        : editingStudent
                          ? "Update Student"
                          : "Add Student"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      onClose();
                    }}
                    disabled={submitting}
                    className="flex-1 px-4 py-2 cursor-pointer rounded-xl border border-border text-text-primary font-semibold hover:bg-surface-secondary transition-all disabled:opacity-50"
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

export default StudentModal;
