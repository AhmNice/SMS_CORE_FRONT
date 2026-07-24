import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Loader2,
  User,
  Mail,
  Hash,
  Briefcase,
  Calendar,
  Phone,
  MapPin,
  Award,
  Save,
  AlertCircle,
  Upload,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { useTeacherStore } from "../../store/teacherStore";
import type { TeacherProfileInterface } from "../../interface/Teacher";
import { formatDate } from "date-fns";
import { useAuthStore } from "../../store/authStore";
import type { ErrorResponse } from "../../interface/error";
import { formatErrorMessage } from "../../util/format";

interface EditTeacherModalProps {
  isOpen: boolean;
  onClose: () => void;
  teacherId: string | null;
  teacher: TeacherProfileInterface;
  onSuccess?: () => void;
}

interface FormData {
  userId: string;
  fullName: string;
  email: string;
  employeeNumber: string;
  department: string;
  designation: string;
  joinDate: string;
  phoneNumber: string;
  address: string;
  profilePictureUrl: string;
}

const EditTeacherModal: React.FC<EditTeacherModalProps> = ({
  isOpen,
  onClose,
  teacherId,
  teacher,
  onSuccess,
}) => {
  const { updateTeacher, errorTeacher } = useTeacherStore();
  const [submitting, setSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const { user } = useAuthStore();
  const [apiErrors, setApiErrors] = useState<ErrorResponse[]>([]);
  const [formData, setFormData] = useState<FormData>({
    userId: "",
    fullName: "",
    email: "",
    employeeNumber: "",
    department: "",
    designation: "",
    joinDate: "",
    phoneNumber: "",
    address: "",
    profilePictureUrl: "",
  });
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [touchedFields, setTouchedFields] = useState<
    Partial<Record<keyof FormData, boolean>>
  >({});

  // Fetch teacher data when modal opens or teacher changes
  useEffect(() => {
    if (isOpen && teacher) {
      setFormData({
        userId: teacher.userId,
        fullName: teacher.user?.fullName || "",
        email: teacher.email || "",
        employeeNumber: teacher.employeeNumber || "",
        department: teacher.department || "",
        designation: teacher.designation || "",
        joinDate: teacher.joinDate
          ? formatDate(new Date(teacher.joinDate), "yyyy-MM-dd")
          : "",
        phoneNumber: teacher.phoneNumber || "",
        address: teacher.address || "",
        profilePictureUrl: teacher.profilePictureUrl || "",
      });
      // Clear any existing file selection
      setSelectedFile(null);
      setImagePreview("");
      setApiErrors([]);
    }
  }, [isOpen, teacher]);

  // Cleanup preview URL on unmount
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Handle API errors
  useEffect(() => {
    if (errorTeacher && errorTeacher.length > 0) {
      setApiErrors(errorTeacher);
    } else {
      setApiErrors([]); // Clear errors when no errors
    }
  }, [errorTeacher]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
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
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
      handleFieldChange("profilePictureUrl", "");
    }
  };

  const handleRemoveImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setSelectedFile(null);
    setImagePreview("");
    handleFieldChange("profilePictureUrl", "");
  };

  const validateField = (name: keyof FormData, value: string): string => {
    switch (name) {
      case "fullName":
        if (!value.trim()) return "Full name is required";
        if (value.trim().length < 3)
          return "Full name must be at least 3 characters";
        return "";
      case "email":
        if (!value.trim()) return "Email is required";
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value))
          return "Please enter a valid email address";
        return "";
      case "employeeNumber":
        if (!value.trim()) return "Employee number is required";
        return "";
      case "department":
        if (!value.trim()) return "Department is required";
        return "";
      case "phoneNumber":
        if (value && !/^[\d+\-\s()]+$/.test(value))
          return "Please enter a valid phone number";
        return "";
      case "joinDate":
        if (value && new Date(value) > new Date())
          return "Join date cannot be in the future";
        return "";
      default:
        return "";
    }
  };

  const handleFieldChange = (name: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    const error = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: error }));
    // Clear API error for this field when user starts typing
    if (apiErrors.length > 0) {
      setApiErrors(apiErrors.filter((err) => err.field !== `body.${name}`));
    }
  };

  const handleBlur = (name: keyof FormData) => {
    setTouchedFields((prev) => ({ ...prev, [name]: true }));
    const error = validateField(name, formData[name]);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {};
    let isValid = true;

    (Object.keys(formData) as Array<keyof FormData>).forEach((field) => {
      if (
        ["fullName", "email", "employeeNumber", "department"].includes(field)
      ) {
        const error = validateField(field, formData[field]);
        if (error) {
          newErrors[field] = error;
          isValid = false;
        }
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const getOriginalValue = (key: keyof FormData): string | undefined => {
    switch (key) {
      case "fullName":
        return teacher.user?.fullName;
      case "email":
        return teacher.email;
      case "employeeNumber":
        return teacher.employeeNumber;
      case "department":
        return teacher.department;
      case "designation":
        return teacher.designation;
      case "joinDate":
        return teacher.joinDate
          ? new Date(teacher.joinDate).toISOString().split("T")[0]
          : undefined;
      case "phoneNumber":
        return teacher.phoneNumber;
      case "address":
        return teacher.address;
      case "profilePictureUrl":
        return teacher.profilePictureUrl;
      default:
        return undefined;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix the errors before submitting");
      return;
    }

    setSubmitting(true);
    try {
      let updateData: Partial<FormData> = {};

      for (const [key, value] of Object.entries(formData) as [
        keyof FormData,
        string,
      ][]) {
        const originalValue = getOriginalValue(key);
        const currentValue = value || undefined;
        const originalVal = originalValue || undefined;

        if (currentValue !== originalVal) {
          updateData[key] = value;
        }
      }

      updateData = Object.fromEntries(
        Object.entries(updateData).filter(
          ([_, value]) => value !== undefined && value !== "",
        ),
      );

      if (Object.keys(updateData).length === 0) {
        toast.error("No changes detected");
        setSubmitting(false);
        return;
      }

      const response = await updateTeacher(teacherId!, updateData);

      if (response.success) {
        onSuccess?.();
        onClose();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const getFieldError = (fieldName: string) => {
    const error = apiErrors.find((err) => err.field === `body.${fieldName}`);
    if (error) return formatErrorMessage(error.message);
    const touchedError =
      touchedFields[fieldName as keyof FormData] &&
      errors[fieldName as keyof FormData];
    return touchedError || null;
  };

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
                      Edit Teacher
                    </h2>
                    <p className="text-sm text-text-secondary">
                      Update teacher information
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  disabled={submitting}
                  className="p-1 rounded-lg hover:bg-surface-secondary transition-colors disabled:opacity-50"
                >
                  <X className="w-5 h-5 text-text-secondary" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Basic Information Section */}
                <div className="space-y-4">
                  <h3 className="text-md font-semibold text-text-primary flex items-center gap-2 pb-2 border-b border-border">
                    <User className="w-4 h-4 text-primary" />
                    Basic Information
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Full Name */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
                        <input
                          type="text"
                          value={formData.fullName}
                          onChange={(e) =>
                            handleFieldChange("fullName", e.target.value)
                          }
                          onBlur={() => handleBlur("fullName")}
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

                    {/* Email */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) =>
                            handleFieldChange("email", e.target.value)
                          }
                          onBlur={() => handleBlur("email")}
                          className={`w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border text-text-primary focus:outline-none focus:ring-2 transition-colors ${
                            getFieldError("email")
                              ? "border-red-500 focus:ring-red-500"
                              : "border-border focus:ring-primary"
                          }`}
                          placeholder="teacher@school.com"
                          disabled={submitting}
                        />
                      </div>
                      {getFieldError("email") && (
                        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {getFieldError("email")}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Employee Number */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Employee Number <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Hash className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
                        <input
                          type="text"
                          value={formData.employeeNumber}
                          onChange={(e) =>
                            handleFieldChange("employeeNumber", e.target.value)
                          }
                          onBlur={() => handleBlur("employeeNumber")}
                          className={`w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border text-text-primary focus:outline-none focus:ring-2 transition-colors ${
                            getFieldError("employeeNumber")
                              ? "border-red-500 focus:ring-red-500"
                              : "border-border focus:ring-primary"
                          }`}
                          placeholder="EMP-001"
                          disabled={submitting}
                        />
                      </div>
                      {getFieldError("employeeNumber") && (
                        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {getFieldError("employeeNumber")}
                        </p>
                      )}
                    </div>

                    {/* Department */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Department <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Briefcase className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
                        <input
                          type="text"
                          value={formData.department}
                          onChange={(e) =>
                            handleFieldChange("department", e.target.value)
                          }
                          onBlur={() => handleBlur("department")}
                          className={`w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border text-text-primary focus:outline-none focus:ring-2 transition-colors ${
                            getFieldError("department")
                              ? "border-red-500 focus:ring-red-500"
                              : "border-border focus:ring-primary"
                          }`}
                          placeholder="e.g., Science, Mathematics"
                          disabled={submitting}
                        />
                      </div>
                      {getFieldError("department") && (
                        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {getFieldError("department")}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Professional Information Section */}
                <div className="space-y-4">
                  <h3 className="text-md font-semibold text-text-primary flex items-center gap-2 pb-2 border-b border-border">
                    <Award className="w-4 h-4 text-primary" />
                    Professional Information
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Designation */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Designation
                      </label>
                      <div className="relative">
                        <Award className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
                        <input
                          type="text"
                          value={formData.designation}
                          onChange={(e) =>
                            handleFieldChange("designation", e.target.value)
                          }
                          className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
                          placeholder="e.g., Senior Teacher, Head of Department"
                          disabled={user?.role !== "ADMIN" || submitting}
                        />
                      </div>
                    </div>

                    {/* Join Date */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Join Date
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
                        <input
                          type="date"
                          value={formData.joinDate}
                          onChange={(e) =>
                            handleFieldChange("joinDate", e.target.value)
                          }
                          onBlur={() => handleBlur("joinDate")}
                          className={`w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border text-text-primary focus:outline-none focus:ring-2 transition-colors ${
                            getFieldError("joinDate")
                              ? "border-red-500 focus:ring-red-500"
                              : "border-border focus:ring-primary"
                          }`}
                          disabled={submitting}
                        />
                      </div>
                      {getFieldError("joinDate") && (
                        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {getFieldError("joinDate")}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Contact Information Section */}
                <div className="space-y-4">
                  <h3 className="text-md font-semibold text-text-primary flex items-center gap-2 pb-2 border-b border-border">
                    <Phone className="w-4 h-4 text-primary" />
                    Contact Information
                  </h3>

                  <div className="grid grid-cols-1 gap-4">
                    {/* Phone */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Phone Number
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
                        <input
                          type="tel"
                          value={formData.phoneNumber}
                          onChange={(e) =>
                            handleFieldChange("phoneNumber", e.target.value)
                          }
                          onBlur={() => handleBlur("phoneNumber")}
                          className={`w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border text-text-primary focus:outline-none focus:ring-2 transition-colors ${
                            getFieldError("phoneNumber")
                              ? "border-red-500 focus:ring-red-500"
                              : "border-border focus:ring-primary"
                          }`}
                          placeholder="+1234567890"
                          disabled={submitting}
                        />
                      </div>
                      {getFieldError("phoneNumber") && (
                        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {getFieldError("phoneNumber")}
                        </p>
                      )}
                    </div>

                    {/* Profile Picture Upload */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Profile Picture
                      </label>
                      <div className="flex gap-4 items-start">
                        {/* Image Preview */}
                        <div className="shrink-0">
                          {imagePreview || formData.profilePictureUrl ? (
                            <div className="relative group">
                              <img
                                src={imagePreview || formData.profilePictureUrl}
                                alt="Profile preview"
                                className="w-20 h-20 rounded-full object-cover border-2 border-primary"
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
                            <div className="w-20 h-20 rounded-full bg-surface-secondary border-2 border-dashed border-border flex items-center justify-center">
                              <User className="w-8 h-8 text-text-secondary" />
                            </div>
                          )}
                        </div>

                        {/* File Upload */}
                        <div className="flex-1">
                          <div className="relative">
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/gif,image/webp"
                              onChange={handleFileChange}
                              disabled={submitting}
                              className="hidden"
                              id="profile-picture-input"
                            />
                            <label
                              htmlFor="profile-picture-input"
                              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary hover:bg-surface-secondary/80 transition-colors cursor-pointer disabled:opacity-50"
                            >
                              <Upload className="w-4 h-4" />
                              <span>Choose Image</span>
                            </label>
                          </div>
                          <p className="text-xs text-text-secondary mt-2">
                            JPEG, PNG, GIF, or WebP. Max 5MB.
                          </p>

                          {/* Upload Progress */}
                          {uploadProgress > 0 && uploadProgress < 100 && (
                            <div className="mt-2">
                              <div className="h-1 bg-surface-secondary rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-primary transition-all duration-300"
                                  style={{ width: `${uploadProgress}%` }}
                                />
                              </div>
                              <p className="text-xs text-text-secondary mt-1">
                                Uploading... {uploadProgress}%
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Address */}
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">
                      Address
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
                      <textarea
                        value={formData.address}
                        onChange={(e) =>
                          handleFieldChange("address", e.target.value)
                        }
                        className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary transition-colors resize-none"
                        placeholder="Enter full address"
                        rows={3}
                        disabled={submitting}
                      />
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t border-border">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={submitting}
                    className="flex-1 px-4 py-2 cursor-pointer rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Saving Changes...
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

export default EditTeacherModal;
