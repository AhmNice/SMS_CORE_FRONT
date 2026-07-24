import React, { useEffect, useState } from "react";
import MainLayout from "../Layout/MainLayout";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useTeacherStore } from "../store/teacherStore";
import { motion } from "motion/react";
import {
  ArrowLeft,
  User,
  Mail,
  Hash,
  Briefcase,
  Calendar,
  Building2,
  Award,
  Loader2,
  AlertCircle,
  UserCircle,
  Phone,
  MapPin,
  Clock,
} from "lucide-react";
import toast from "react-hot-toast";
import EditTeacherModal from "../components/modal/EdithTeacher";
import type { TeacherProfileInterface } from "../interface/Teacher";

const TeacherProfile = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { teacherId: paramTeacherId } = useParams();
  const teacherId = location.state?.teacher_id || paramTeacherId;
  const { getTeacher, errorTeacher } = useTeacherStore();
  const [loading, setLoading] = useState(false);
  const [teacherData, setTeacherData] =
    useState<TeacherProfileInterface | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const handleEditClick = () => {
    setIsEditModalOpen(true);
  };
  const fetchTeacher = async () => {
    if (!teacherId) {
      toast.error("No teacher ID provided");
      return;
    }

    setLoading(true);
    try {
      const response = await getTeacher(teacherId);
      if (response.success && response.data) {
        setTeacherData(response.data);
      }
    } catch (error) {
      toast.error("Failed to fetch teacher data");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchTeacher();
  }, [teacherId, getTeacher,]);

  const handleGoBack = () => {
    navigate("/admin/teachers");
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Not specified";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (dateString?: string) => {
    if (!dateString) return "Not specified";
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-text-primary mb-2">
              Loading Teacher Profile
            </h2>
            <p className="text-text-secondary">
              Please wait while we fetch teacher details...
            </p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (errorTeacher && !teacherData) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center max-w-md">
            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-red-500/10 flex items-center justify-center">
              <AlertCircle className="w-12 h-12 text-red-500" />
            </div>
            <h2 className="text-xl font-semibold text-text-primary mb-2">
              Error Loading Teacher
            </h2>
            <p className="text-text-secondary mb-6">{errorTeacher?.[0]?.message}</p>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleGoBack}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              Go Back
            </motion.button>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!teacherData && !loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center max-w-md">
            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-surface-secondary flex items-center justify-center">
              <User className="w-12 h-12 text-text-secondary" />
            </div>
            <h2 className="text-xl font-semibold text-text-primary mb-2">
              Teacher Not Found
            </h2>
            <p className="text-text-secondary mb-6">
              The teacher you're looking for doesn't exist or has been removed.
            </p>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleGoBack}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              Go Back
            </motion.button>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6 p-4 md:p-6">
        {/* Header with Back Button */}
        <div className="flex items-center gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleGoBack}
            className="p-2 rounded-xl bg-surface border border-border hover:bg-surface-secondary transition-all"
          >
            <ArrowLeft className="w-5 h-5 text-text-primary" />
          </motion.button>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-text-primary">
              Teacher Profile
            </h1>
            <p className="text-text-secondary mt-1">
              View detailed information about the teacher
            </p>
          </div>
        </div>

        {/* Profile Card - Full Width */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-surface rounded-2xl border border-border shadow-xl w-full p-6"
        >
          {/* Profile Header - Image and Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Profile Image */}
            <div className="flex flex-col items-center">
              <div className="relative">
                <div className="w-48 h-48 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center border-4 border-primary/20 overflow-hidden">
                  {teacherData?.profilePictureUrl ? (
                    <img
                      src={teacherData.profilePictureUrl}
                      alt={teacherData.user.fullName}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                        e.currentTarget.parentElement?.classList.add("hidden");
                        const parent =
                          e.currentTarget.parentElement?.parentElement;
                        if (parent) {
                          const fallback =
                            parent.querySelector(".fallback-icon");
                          if (fallback) fallback.removeAttribute("style");
                        }
                      }}
                    />
                  ) : null}
                  <UserCircle
                    className="w-32 h-32 text-primary fallback-icon"
                    style={
                      teacherData?.profilePictureUrl ? { display: "none" } : {}
                    }
                  />
                </div>
                {teacherData?.designation && (
                  <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 px-3 py-1 rounded-full bg-primary/90 text-white text-sm font-medium whitespace-nowrap">
                    {teacherData.designation}
                  </div>
                )}
              </div>
            </div>

            {/* Basic Information */}
            <div className="md:col-span-2 space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <User className="w-5 h-5 text-primary" />
                  <h2 className="text-2xl font-bold text-text-primary">
                    {teacherData?.user?.fullName}
                  </h2>
                </div>
                <div className="flex items-center gap-2 text-text-secondary">
                  <Briefcase className="w-4 h-4" />
                  <span>{teacherData?.department}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pt-4 border-t border-border">
                <div className="flex items-center gap-3">
                  <Hash className="w-4 h-4 text-text-secondary" />
                  <div>
                    <p className="text-xs text-text-secondary">
                      Employee Number
                    </p>
                    <p className="text-text-primary font-medium">
                      {teacherData?.employeeNumber}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-text-secondary" />
                  <div>
                    <p className="text-xs text-text-secondary">Email</p>
                    <p className="text-text-primary font-medium truncate">
                      {teacherData?.email}
                    </p>
                  </div>
                </div>
                {teacherData?.phoneNumber && (
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-text-secondary" />
                    <div>
                      <p className="text-xs text-text-secondary">Phone</p>
                      <p className="text-text-primary font-medium">
                        {teacherData.phoneNumber}
                      </p>
                    </div>
                  </div>
                )}
                {teacherData?.joinDate && (
                  <div className="flex items-center gap-3">
                    <Calendar className="w-4 h-4 text-text-secondary" />
                    <div>
                      <p className="text-xs text-text-secondary">Join Date</p>
                      <p className="text-text-primary font-medium">
                        {formatDate(teacherData.joinDate)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleEditClick}
                className="px-4 py-2 cursor-pointer bg-primary text-white rounded-lg hover:bg-primary/80 transition-colors"
              >
                Edit Profile
              </motion.button>
            </div>
          </div>

          {/* Additional Information Section - Full Width */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6 pt-6 border-t border-border">
            {/* Address */}
            {teacherData?.address && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary" />
                  <h3 className="font-semibold text-text-primary">Address</h3>
                </div>
                <div className="p-3 rounded-xl bg-surface-secondary">
                  <p className="text-text-primary">{teacherData.address}</p>
                </div>
              </div>
            )}

            {/* System Info - Side by Side Full Width */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                <h3 className="font-semibold text-text-primary">
                  System Information
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-surface-secondary">
                  <p className="text-xs text-text-secondary">Created At</p>
                  <p className="text-text-primary font-medium mt-1">
                    {formatDate(teacherData?.createdAt)}
                  </p>
                  <p className="text-xs text-text-secondary mt-1">
                    {formatTime(teacherData?.createdAt)}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-surface-secondary">
                  <p className="text-xs text-text-secondary">Last Updated</p>
                  <p className="text-text-primary font-medium mt-1">
                    {formatDate(teacherData?.updatedAt)}
                  </p>
                  <p className="text-xs text-text-secondary mt-1">
                    {formatTime(teacherData?.updatedAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Role Badge */}
          <div className="mt-6 pt-6 border-t border-border">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 text-primary text-sm">
              <Award className="w-4 h-4" />
              <span>Role: {teacherData?.user?.role}</span>
            </div>
          </div>
        </motion.div>
      </div>
      <EditTeacherModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
        }}
        onSuccess={fetchTeacher}
        teacherId={teacherData?.id || ""}
        teacher={teacherData as TeacherProfileInterface}
      />
    </MainLayout>
  );
};

export default TeacherProfile;
