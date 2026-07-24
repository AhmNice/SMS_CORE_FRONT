import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Calendar,
  Briefcase,
  GraduationCap,
  BookOpen,
  Users,
  Award,
  MapPin,
  Clock,
  Edit,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle,
  XCircle,
  ArrowRight,
  LogOut,
  AlertTriangle,
  Repeat,
} from "lucide-react";
import MainLayout from "../Layout/MainLayout";
import { useStudentStore } from "../store/studentStore";
import toast from "react-hot-toast";
import TransferStudentModal from "../components/modal/TransferModal";
import WithdrawStudentModal from "../components/modal/WithdrawStudentModal";
import MoveToAnotherClassModal from "../components/modal/MoveToAnotherClassModal";

const StudentDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getStudentById, updateStudentStatus } = useStudentStore();
  const [student, setStudent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showMoveToAnotherClassModal, setShowMoveToAnotherClassModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);

  useEffect(() => {
    if (id) {
      fetchStudentDetails();
    }
  }, [id]);

  const fetchStudentDetails = async () => {
    setLoading(true);
    try {
      const response = await getStudentById(id!);
      if (response && response.success && response.data) {
        setStudent(response.data);
      }
    } catch (error) {
      toast.error("An error occurred while fetching student details");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (studentId: string, action: string) => {
    setUpdatingStatus(true);
    try {
      const response = await updateStudentStatus(studentId, action);
      if (response.success) {
        toast.success(`Student ${action.toLowerCase()}d successfully`);
        await fetchStudentDetails();
      } else {
        toast.error(`Failed to ${action.toLowerCase()} student`);
      }
    } catch (error) {
      toast.error("An error occurred while updating student status");
      console.error(error);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleTransferClick = () => {
    setShowTransferModal(true);
  };

  const handleMoveToAnotherClassClick = () => {
    setShowMoveToAnotherClassModal(true);
  };

  const handleWithdrawClick = () => {
    setShowWithdrawModal(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium">
            <CheckCircle className="w-3 h-3" />
            Active
          </span>
        );
      case "INACTIVE":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-100 text-red-700 text-xs font-medium">
            <XCircle className="w-3 h-3" />
            Inactive
          </span>
        );
      case "GRADUATED":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">
            <GraduationCap className="w-3 h-3" />
            Graduated
          </span>
        );
      case "WITHDRAWN":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-yellow-100 text-yellow-700 text-xs font-medium">
            <AlertTriangle className="w-3 h-3" />
            Withdrawn
          </span>
        );
      case "TRANSFERRED":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-medium">
            <Briefcase className="w-3 h-3" />
            Transferred
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-medium">
            {status}
          </span>
        );
    }
  };

  const getEnrollmentStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-xs">
            <CheckCircle className="w-2 h-2" />
            Active
          </span>
        );
      case "COMPLETED":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs">
            <Award className="w-2 h-2" />
            Completed
          </span>
        );
      case "DROPPED":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-xs">
            <XCircle className="w-2 h-2" />
            Dropped
          </span>
        );
      case "TRANSFERRED":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-xs">
            <Briefcase className="w-2 h-2" />
            Transferred
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 text-xs">
            {status}
          </span>
        );
    }
  };

  const getGenderIcon = (gender: string) => {
    switch (gender) {
      case "MALE":
        return <User className="w-4 h-4 text-blue-500" />;
      case "FEMALE":
        return <User className="w-4 h-4 text-pink-500" />;
      default:
        return <User className="w-4 h-4 text-purple-500" />;
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-3" />
            <p className="text-text-secondary">Loading student details...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!student) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
            <p className="text-text-primary font-medium mb-2">
              Student not found
            </p>
            <p className="text-text-secondary text-sm mb-4">
              The student you're looking for doesn't exist or has been removed.
            </p>
            <button
              onClick={() => navigate("/admin/students")}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors"
            >
              Back to Students
            </button>
          </div>
        </div>
      </MainLayout>
    );
  }

  // Check if student is already withdrawn
  const isWithdrawn = student.status === "WITHDRAWN";
  const currentEnrollment = student.enrollments?.find((e: any) => e.status === "ACTIVE");
  const currentClassLevel = currentEnrollment?.classArm?.classLevel;

  return (
    <MainLayout>
      <div className="p-4 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
          <button
            onClick={() => navigate("/admin/students")}
            disabled={updatingStatus}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-surface-secondary transition-colors text-text-secondary hover:text-text-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Students
          </button>

          <div className="flex gap-2 flex-wrap">
            {/* Transfer Student Button (Between Class Arms within same level) */}
            {!isWithdrawn && student.status === "ACTIVE" && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleTransferClick}
                className="flex items-center gap-2 px-4 py-2 cursor-pointer rounded-xl bg-blue-500 text-white font-semibold hover:bg-blue-600 transition-all"
              >
                <Repeat className="w-4 h-4" />
                Transfer Student
              </motion.button>
            )}

            {/* Move to Another Class Button (Between different class levels) */}
            {!isWithdrawn && student.status === "ACTIVE" && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleMoveToAnotherClassClick}
                className="flex items-center gap-2 px-4 py-2 cursor-pointer rounded-xl bg-surface-secondary text-text-primary font-semibold hover:bg-surface-primary transition-all"
              >
                <ArrowRight className="w-4 h-4" />
                Move to Another Class
              </motion.button>
            )}

            {/* Withdraw Student Button */}
            {!isWithdrawn && student.status === "ACTIVE" && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleWithdrawClick}
                className="flex items-center gap-2 px-4 py-2 cursor-pointer rounded-xl bg-yellow-500 text-white font-semibold hover:bg-yellow-600 transition-all"
              >
                <LogOut className="w-4 h-4" />
                Withdraw Student
              </motion.button>
            )}

            {/* Reactivate Button (if withdrawn) */}
            {isWithdrawn && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => updateStatus(student.id, "ACTIVATE")}
                disabled={updatingStatus}
                className="flex items-center gap-2 px-4 py-2 cursor-pointer rounded-xl bg-green-500 text-white font-semibold hover:bg-green-600 transition-all disabled:opacity-50"
              >
                {updatingStatus ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle className="w-4 h-4" />
                )}
                Reactivate Student
              </motion.button>
            )}

            {/* Activate/Deactivate Button (for non-withdrawn active/inactive students) */}
            {!isWithdrawn && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() =>
                  updateStatus(
                    student.id,
                    student.status === "ACTIVE" ? "DEACTIVATE" : "ACTIVATE",
                  )
                }
                disabled={updatingStatus}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-white font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                  student.status === "ACTIVE"
                    ? "bg-red-500 hover:bg-red-600"
                    : "bg-primary hover:bg-primary-hover"
                }`}
              >
                {updatingStatus ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {student.status === "ACTIVE"
                      ? "Deactivating..."
                      : "Activating..."}
                  </>
                ) : (
                  <>
                    {student.status === "ACTIVE" ? (
                      <Trash2 className="w-4 h-4" />
                    ) : (
                      <CheckCircle className="w-4 h-4" />
                    )}
                    {student.status === "ACTIVE"
                      ? "Deactivate Student"
                      : "Activate Student"}
                  </>
                )}
              </motion.button>
            )}
          </div>
        </div>

        {/* Student Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-surface rounded-2xl border border-border overflow-hidden mb-6"
        >
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-6">
            <div className="flex items-center gap-6">
              {/* Avatar */}
              <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center">
               {student.passportUrl ? (
                  <img
                    src={student.passportUrl}
                    alt="Student Avatar"
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <User className="w-10 h-10 text-primary" />
                )}
              </div>

              {/* Student Info */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  <h1 className="text-2xl font-bold text-text-primary">
                    {student.user?.fullName}
                  </h1>
                  {getStatusBadge(student.status)}
                </div>
                <p className="text-text-secondary mb-1">
                  Admission Number: {student.admissionNumber}
                </p>
                <div className="flex items-center gap-2 text-sm text-text-secondary">
                  {getGenderIcon(student.gender)}
                  <span>{student.gender?.toLowerCase()}</span>
                  <span className="mx-1">•</span>
                  <Calendar className="w-3 h-3" />
                  <span>{student.age} years old</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-6 border-t border-border">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <GraduationCap className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-text-secondary">Current Class</p>
                <p className="text-sm font-medium text-text-primary">
                  {currentClassLevel?.name || "N/A"} {currentEnrollment?.classArm?.name || ""}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Clock className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-text-secondary">Joined</p>
                <p className="text-sm font-medium text-text-primary">
                  {new Date(student.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Award className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-text-secondary">Student ID</p>
                <p className="text-sm font-medium text-text-primary font-mono">
                  {student.id.slice(0, 8)}...
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Rest of your existing JSX sections remain the same */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Personal Information */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-surface rounded-2xl border border-border overflow-hidden"
          >
            <div className="p-4 border-b border-border bg-surface-secondary">
              <h3 className="font-semibold text-text-primary flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                Personal Information
              </h3>
            </div>
            <div className="p-4 space-y-3">
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-text-secondary">Full Name</span>
                <span className="text-text-primary font-medium">
                  {student.user?.fullName}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-text-secondary">Admission Number</span>
                <span className="text-text-primary font-mono text-sm">
                  {student.admissionNumber}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-text-secondary">Gender</span>
                <span className="text-text-primary">{student.gender}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-text-secondary">Age</span>
                <span className="text-text-primary">{student.age} years</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-text-secondary">Status</span>
                {getStatusBadge(student.status)}
              </div>
            </div>
          </motion.div>

          {/* Guardian Information */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-surface rounded-2xl border border-border overflow-hidden"
          >
            <div className="p-4 border-b border-border bg-surface-secondary">
              <h3 className="font-semibold text-text-primary flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />
                Guardian Information
              </h3>
            </div>
            <div className="p-4 space-y-3">
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-text-secondary">Guardian Name</span>
                <span className="text-text-primary font-medium">
                  {student.guardianName || "N/A"}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-text-secondary">Guardian Contact</span>
                <span className="text-text-primary">
                  {student.guardianContact || "N/A"}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Academic Information - Enrollment History */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-surface rounded-2xl border border-border overflow-hidden lg:col-span-2"
          >
            <div className="p-4 border-b border-border bg-surface-secondary">
              <h3 className="font-semibold text-text-primary flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" />
                Academic Information
              </h3>
            </div>
            <div className="p-4">
              {student.enrollments && student.enrollments.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-surface-secondary">
                      <tr>
                        <th className="text-left py-3 px-4 text-xs font-medium text-text-secondary">
                          S/N
                        </th>
                        <th className="text-left py-3 px-4 text-xs font-medium text-text-secondary">
                          Class
                        </th>
                        <th className="text-left py-3 px-4 text-xs font-medium text-text-secondary">
                          Session
                        </th>
                        <th className="text-left py-3 px-4 text-xs font-medium text-text-secondary">
                          Status
                        </th>
                        <th className="text-left py-3 px-4 text-xs font-medium text-text-secondary">
                          Enrolled Date
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {student.enrollments.map(
                        (enrollment: any, index: number) => (
                          <tr
                            key={index}
                            className="border-b border-border last:border-0 hover:bg-surface-secondary/50 transition-colors"
                          >
                            <td className="py-3 px-4 text-sm text-text-secondary">
                              {index + 1}
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-sm font-medium text-text-primary">
                                {enrollment.classArm?.classLevel?.name}{" "}
                                {enrollment.classArm?.name}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-sm text-text-secondary">
                              {enrollment.academicSession?.name || "N/A"}
                            </td>
                            <td className="py-3 px-4">
                              {getEnrollmentStatusBadge(
                                enrollment.status || "ACTIVE",
                              )}
                            </td>
                            <td className="py-3 px-4 text-sm text-text-secondary">
                              {enrollment.createdAt
                                ? new Date(
                                    enrollment.createdAt,
                                  ).toLocaleDateString()
                                : "N/A"}
                            </td>
                          </tr>
                        ),
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-text-secondary text-center py-4">
                  No enrollment information available
                </p>
              )}
            </div>
          </motion.div>

          {/* Account Information */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-surface rounded-2xl border border-border overflow-hidden lg:col-span-2"
          >
            <div className="p-4 border-b border-border bg-surface-secondary">
              <h3 className="font-semibold text-text-primary flex items-center gap-2">
                <Mail className="w-4 h-4 text-primary" />
                Account Information
              </h3>
            </div>
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-text-secondary">User ID</span>
                <span className="text-text-primary font-mono text-sm">
                  {student.userId}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-text-secondary">Student ID</span>
                <span className="text-text-primary font-mono text-sm">
                  {student.id}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-text-secondary">Last Updated</span>
                <span className="text-text-primary">
                  {new Date(student.updatedAt).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-text-secondary">Created</span>
                <span className="text-text-primary">
                  {new Date(student.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Modals */}
        <TransferStudentModal
          isOpen={showTransferModal}
          onClose={() => setShowTransferModal(false)}
          student={student}
          onSuccess={fetchStudentDetails}
        />

        <MoveToAnotherClassModal
          isOpen={showMoveToAnotherClassModal}
          onClose={() => setShowMoveToAnotherClassModal(false)}
          student={student}
          onSuccess={fetchStudentDetails}
        />

        <WithdrawStudentModal
          isOpen={showWithdrawModal}
          onClose={() => setShowWithdrawModal(false)}
          student={student}
          onSuccess={fetchStudentDetails}
        />
      </div>
    </MainLayout>
  );
};

export default StudentDetails;