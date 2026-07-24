import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Loader2,
  User,
  Mail,
  Phone,
  Calendar,
  Briefcase,
  Save,
  AlertCircle,
  RotateCcw,
  Camera,
  Trash2,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import { useStudentStore } from "../../store/studentStore";
import { useClassArmStore } from "../../store/classArmStore";
import { useUploadStore } from "../../store/uploadStore";
import type { studentDTO } from "../../interface/students";
import type { ErrorResponse } from "../../interface/error";
import { formatErrorMessage } from "../../util/format";

interface EditStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: studentDTO | null;
  onSuccess?: () => void;
}

interface FormData {
  fullName: string;
  guardianName: string;
  guardianContact: string;
  admissionNumber: string;
  age: number;
  classArmId: string;
  gender: string;
  passportUrl?: string;
}

export interface updateStudentDTO {
  userId: string;
  studentId: string;
  fullName?: string;
  guardianName?: string;
  guardianContact?: string;
  classArmId?: string;
  admissionNumber?: string;
  age?: number;
  gender?: string;
  passportUrl?: string;
}

const EditStudentModal: React.FC<EditStudentModalProps> = ({
  isOpen,
  onClose,
  student,
  onSuccess,
}) => {
  const { updateStudent, errorStudent } = useStudentStore();
  const { fetchClassArms } = useClassArmStore();
  const { getCloudinarySignature, uploadImageToCloudinary } = useUploadStore();
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadRetryCount, setUploadRetryCount] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const MAX_RETRIES = 3;
  const [apiErrors, setApiErrors] = useState<ErrorResponse[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [formData, setFormData] = useState<updateStudentDTO>({
    userId: "",
    studentId: "",
    fullName: "",
    guardianName: "",
    guardianContact: "",
    classArmId: "",
    admissionNumber: "",
    age: undefined,
    gender: "",
    passportUrl: "",
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch class arms when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchClassArms();
    }
  }, [isOpen, fetchClassArms]);

  // Populate form when student data changes
  useEffect(() => {
    if (student && isOpen) {
      setFormData({
        userId: student.user?.id || "",
        studentId: student.id,
        fullName: student.user?.fullName || "",
        guardianName: student.guardianName || "",
        guardianContact: student.guardianContact || "",
        admissionNumber: student.admissionNumber || "",
        age: student.age || undefined,
        gender: student.gender || "",
        passportUrl: student.passportUrl || "",
      });

      if (student.passportUrl) {
        setPreviewUrl(student.passportUrl);
      }
    }
  }, [student, isOpen]);

  // Handle API errors
  useEffect(() => {
    if (errorStudent && errorStudent.length > 0) {
      setApiErrors(errorStudent);
    } else {
      setApiErrors([]);
    }
  }, [errorStudent]);

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen]);

  const resetForm = () => {
    if (student) {
      setFormData({
        userId: student.user?.id || "",
        studentId: student.id,
        fullName: student.user?.fullName || "",
        guardianName: student.guardianName || "",
        guardianContact: student.guardianContact || "",
        admissionNumber: student.admissionNumber || "",
        age: student.age || undefined,
        gender: student.gender || "",
        passportUrl: student.passportUrl || "",
      });

      if (student.passportUrl) {
        setPreviewUrl(student.passportUrl);
      }
    }
    setSelectedFile(null);
    setUploadError(null);
    setUploadRetryCount(0);
    setApiErrors([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleImagePick = () => {
    fileInputRef.current?.click();
  };

  const uploadImageWithRetry = async (file: File, retryCount = 0): Promise<string | null> => {
    try {
      setUploadError(null);
      const response = await getCloudinarySignature("student_passports");

      if (!response) {
        throw new Error("Failed to get upload signature");
      }

      const uploadedResult = await uploadImageToCloudinary(file, response);

      if (uploadedResult && uploadedResult.success) {
        setUploadRetryCount(0);
        return uploadedResult.url as string;
      } else {
        throw new Error("Upload failed");
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Upload failed";

      if (retryCount < MAX_RETRIES) {
        const nextRetry = retryCount + 1;
        setUploadRetryCount(nextRetry);
        toast.loading(`Retrying upload... (Attempt ${nextRetry}/${MAX_RETRIES})`, {
          id: "upload-retry",
        });

        // Wait before retrying (exponential backoff)
        const delay = Math.pow(2, retryCount) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));

        // Recursive retry
        return uploadImageWithRetry(file, nextRetry);
      } else {
        setUploadError(errorMessage);
        toast.error(`Image upload failed after ${MAX_RETRIES} attempts. Please try again.`, {
          id: "upload-failed",
        });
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
          setUploadError("Image upload failed. Please try again or submit without image.");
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
      [name]: name === "age" ? (value ? parseInt(value) : undefined) : value,
    }));
  };

  const clearErrors = (fieldName: string) => {
    setApiErrors((prev) =>
      prev.filter((err) => err.field !== `body.${fieldName}`),
    );
  };

  const getFieldError = (fieldName: string): string | null => {
    const error = apiErrors.find((err) => err.field === `body.${fieldName}`);
    return error ? formatErrorMessage(error.message) : null;
  };

  const getOriginalValue = (
    key: keyof FormData,
  ): string | number | undefined => {
    switch (key) {
      case "fullName":
        return student?.user?.fullName;
      case "admissionNumber":
        return student?.admissionNumber;
      case "age":
        return student?.age;
      case "guardianName":
        return student?.guardianName;
      case "guardianContact":
        return student?.guardianContact;
      case "gender":
        return student?.gender;
      case "passportUrl":
        return student?.passportUrl;
      default:
        return undefined;
    }
  };

  const hasChanges = (): boolean => {
    const fields: (keyof FormData)[] = [
      "fullName",
      "admissionNumber",
      "age",
      "guardianName",
      "guardianContact",
      "gender",
      "passportUrl",
    ];

    for (const field of fields) {
      const currentValue = formData[field];
      const originalValue = getOriginalValue(field);

      if (
        currentValue !== originalValue &&
        currentValue !== undefined &&
        currentValue !== ""
      ) {
        return true;
      }
    }
    return false;
  };

  const validateForm = (): boolean => {
    // Check if there's an upload error
    if (uploadError && selectedFile) {
      toast.error("Please resolve image upload issue before saving");
      return false;
    }

    if (!hasChanges()) {
      toast.error("No changes detected");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Check if there's an upload error and the user is trying to submit
    if (uploadError && selectedFile) {
      toast.error("Please wait for image upload to complete or remove the image");
      return;
    }

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      let passportUrl = formData.passportUrl;

      // If image is selected but not uploaded, try one more time
      if (selectedFile && !passportUrl) {
        toast.loading("Attempting final image upload...", { id: "final-upload" });
        const uploadedUrl = await uploadImageWithRetry(selectedFile);
        if (uploadedUrl) {
          passportUrl = uploadedUrl;
          toast.success("Image uploaded successfully", { id: "final-upload" });
        } else {
          toast.error("Image upload failed. Please remove image or try again.", {
            id: "final-upload"
          });
          return;
        }
      }

      const { studentId, ...updateData } = formData;
      const UpdateData: Record<string, string | number | undefined> = {};

      for (const [key, value] of Object.entries(updateData) as [
        keyof FormData,
        string,
      ][]) {
        const originalValue = getOriginalValue(key);
        const currentValue = value || undefined;
        const originalVal = originalValue || undefined;

        if (currentValue !== originalVal) {
          UpdateData[key] = currentValue;
        }
      }

      // Include passportUrl if it was updated
      if (passportUrl !== getOriginalValue("passportUrl")) {
        UpdateData.passportUrl = passportUrl;
      }

      // Remove undefined and empty values
      const cleanUpdateData = Object.fromEntries(
        Object.entries(UpdateData).filter(
          ([_, value]) => value !== undefined && value !== "",
        ),
      );

      const response = await updateStudent(studentId, cleanUpdateData);

      if (response.success) {
        toast.success("Student updated successfully");
        onSuccess?.();
        onClose();
      } else {
        toast.error(response.message || "Failed to update student");
      }
    } catch (error) {
      toast.error("An error occurred while updating the student");
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  if (!student) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-surface rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-primary/10">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-text-primary">
                      Edit Student
                    </h2>
                    <p className="text-sm text-text-secondary">
                      Update student information
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={submitting || uploadingImage}
                    className="p-2 rounded-lg hover:bg-surface-secondary transition-colors text-text-secondary hover:text-primary"
                    title="Reset Form"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    onClick={onClose}
                    disabled={submitting}
                    className="p-2 rounded-lg hover:bg-surface-secondary transition-colors"
                  >
                    <X className="w-5 h-5 text-text-secondary" />
                  </button>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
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
                        disabled={submitting}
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
                      <span>Uploading image... {uploadRetryCount > 0 && `(Retry ${uploadRetryCount}/${MAX_RETRIES})`}</span>
                    </div>
                  )}

                  {uploadError && (
                    <div className="flex flex-col items-center gap-2 w-full">
                      <p className="text-sm text-red-500">{uploadError}</p>
                      {selectedFile && (
                        <button
                          type="button"
                          onClick={handleRetryUpload}
                          disabled={uploadingImage || submitting}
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
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="absolute h-4 w-4 left-3 top-3 text-text-secondary" />
                        <input
                          type="text"
                          name="fullName"
                          value={formData.fullName || ""}
                          onChange={handleInputChange}
                          className={`w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border text-text-primary focus:outline-none focus:ring-2 transition-colors ${
                            getFieldError("fullName")
                              ? "border-red-500 focus:ring-red-500"
                              : "border-border focus:ring-primary"
                          }`}
                          placeholder="Enter full name"
                          disabled={submitting}
                        />
                      </div>
                      {getFieldError("fullName") && (
                        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {getFieldError("fullName")}
                        </p>
                      )}
                    </div>

                    {/* Age */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Age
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
                          disabled={submitting}
                        />
                      </div>
                      {getFieldError("age") && (
                        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {getFieldError("age")}
                        </p>
                      )}
                    </div>

                    {/* Admission Number */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Admission Number
                      </label>
                      <div className="relative">
                        <Briefcase className="absolute h-4 w-4 left-3 top-3 text-text-secondary" />
                        <input
                          type="text"
                          name="admissionNumber"
                          value={formData.admissionNumber || ""}
                          onChange={handleInputChange}
                          className={`w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border text-text-primary focus:outline-none focus:ring-2 transition-colors ${
                            getFieldError("admissionNumber")
                              ? "border-red-500 focus:ring-red-500"
                              : "border-border focus:ring-primary"
                          }`}
                          placeholder="Enter admission number"
                          disabled={submitting}
                        />
                      </div>
                      {getFieldError("admissionNumber") && (
                        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {getFieldError("admissionNumber")}
                        </p>
                      )}
                    </div>

                    {/* Gender */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Gender
                      </label>
                      <select
                        name="gender"
                        value={formData.gender || ""}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-2 rounded-xl bg-surface-secondary border text-text-primary focus:outline-none focus:ring-2 transition-colors ${
                          getFieldError("gender")
                            ? "border-red-500 focus:ring-red-500"
                            : "border-border focus:ring-primary"
                        }`}
                        disabled={submitting}
                      >
                        <option value="">Select Gender</option>
                        <option value="MALE">Male</option>
                        <option value="FEMALE">Female</option>
                        <option value="OTHER">Other</option>
                      </select>
                      {getFieldError("gender") && (
                        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {getFieldError("gender")}
                        </p>
                      )}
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
                        Guardian Name
                      </label>
                      <div className="relative">
                        <User className="absolute h-4 w-4 left-3 top-3 text-text-secondary" />
                        <input
                          type="text"
                          name="guardianName"
                          value={formData.guardianName || ""}
                          onChange={handleInputChange}
                          className={`w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border text-text-primary focus:outline-none focus:ring-2 transition-colors ${
                            getFieldError("guardianName")
                              ? "border-red-500 focus:ring-red-500"
                              : "border-border focus:ring-primary"
                          }`}
                          placeholder="Enter guardian name"
                          disabled={submitting}
                        />
                      </div>
                      {getFieldError("guardianName") && (
                        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {getFieldError("guardianName")}
                        </p>
                      )}
                    </div>

                    {/* Guardian Contact */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Guardian Contact
                      </label>
                      <div className="relative">
                        <Phone className="absolute h-4 w-4 left-3 top-3 text-text-secondary" />
                        <input
                          type="tel"
                          name="guardianContact"
                          value={formData.guardianContact || ""}
                          onChange={handleInputChange}
                          className={`w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border text-text-primary focus:outline-none focus:ring-2 transition-colors ${
                            getFieldError("guardianContact")
                              ? "border-red-500 focus:ring-red-500"
                              : "border-border focus:ring-primary"
                          }`}
                          placeholder="Enter guardian contact"
                          disabled={submitting}
                        />
                      </div>
                      {getFieldError("guardianContact") && (
                        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {getFieldError("guardianContact")}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t border-border">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={submitting || uploadingImage}
                    className="flex-1 px-4 py-2 cursor-pointer rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Saving Changes...
                      </>
                    ) : uploadingImage ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Uploading Image...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Save Changes
                      </>
                    )}
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={onClose}
                    disabled={submitting}
                    className="flex-1 px-4 py-2 cursor-pointer rounded-xl border border-border text-text-primary font-semibold hover:bg-surface-secondary transition-all disabled:opacity-50"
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

export default EditStudentModal;