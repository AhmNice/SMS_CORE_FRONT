import React, { useState, useEffect, useMemo, useCallback } from "react";
import MainLayout from "../Layout/MainLayout";
import { motion, AnimatePresence } from "motion/react";
import {
  Plus,
  BookOpen,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Trash2,
  X,
  Loader2,
  GraduationCap,
  Star,
  Users,
  UserCog,
} from "lucide-react";
import toast from "react-hot-toast";
import { useTeacherStore } from "../store/teacherStore";
import { useClassArmStore } from "../store/classArmStore";
import { useSubjectStore } from "../store/subjectStore";
import {
  useTeacherAssignmentStore,
  type TeacherAssignmentInterface,
  type CreateTeacherAssignmentDTO,
} from "../store/teacherAssignmentStore";

type AssignmentType = "SUBJECT_TEACHER" | "CLASS_TEACHER";

const TeacherAssignment = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [assignments, setAssignments] = useState<TeacherAssignmentInterface[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [filterType, setFilterType] = useState<AssignmentType | "ALL">("ALL");

  const { teachers, fetchTeachers } = useTeacherStore();
  const { classArms, fetchClassArms } = useClassArmStore();
  const { subjects, fetchSubjects } = useSubjectStore();
  const {
    createAssignment,
    fetchAssignments,
    deleteAssignment,
    updateAssignmentStatus,
  } = useTeacherAssignmentStore();

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchTeachers(),
        fetchClassArms(),
        fetchSubjects(),
        loadAssignments(),
      ]);
    } catch (error) {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [fetchTeachers, fetchClassArms, fetchSubjects]);

  const loadAssignments = useCallback(async () => {
    const response = await fetchAssignments();
    if (response.success && response.data) {
      setAssignments(response.data);
    }
  }, [fetchAssignments]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleCreateAssignment = () => {
    setShowCreateModal(true);
  };

  // Check for duplicate assignments
  const checkDuplicateAssignment = useCallback(
    (
      teacherId: string,
      classArmId: string,
      subjectId: string | undefined,
      type: AssignmentType,
    ) => {
      return assignments.some(
        (assignment) =>
          assignment.teacherId === teacherId &&
          assignment.classArmId === classArmId &&
          (type === "SUBJECT_TEACHER" ? assignment.subjectId === subjectId : true) &&
          assignment.type === type &&
          assignment.status === "ACTIVE",
      );
    },
    [assignments],
  );

  // Check if class already has a class teacher
  const checkClassTeacherExists = useCallback(
    (classArmId: string) => {
      return assignments.some(
        (assignment) =>
          assignment.classArmId === classArmId &&
          assignment.type === "CLASS_TEACHER" &&
          assignment.status === "ACTIVE",
      );
    },
    [assignments],
  );

  const filteredAssignments = useMemo(() => {
    return assignments.filter((assignment) => {
      const teacherName = assignment.teacher?.user?.fullName || "";
      const className = `${assignment.classArm?.classLevel?.name || ""} ${assignment.classArm?.name || ""}`;
      const subjectName = assignment.subject?.name || "";
      const assignmentType = assignment.type || "SUBJECT_TEACHER";

      const matchesSearch =
        teacherName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        className.toLowerCase().includes(searchTerm.toLowerCase()) ||
        subjectName.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        filterStatus === "ALL" || assignment.status === filterStatus;

      const matchesType = filterType === "ALL" || assignmentType === filterType;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [assignments, searchTerm, filterStatus, filterType]);

  return (
    <MainLayout>
      <div className="p-4 h-full flex flex-col">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 shrink-0">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-text-primary">
              Teacher Assignments
            </h1>
            <p className="text-text-secondary mt-1">
              Manage subject and class teacher assignments
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleCreateAssignment}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all shadow-md flex-shrink-0"
          >
            <Plus className="w-4 h-4" />
            Create Assignment
          </motion.button>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6 shrink-0">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
            <input
              type="text"
              placeholder="Search by teacher, class, or subject..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <select
              value={filterType}
              onChange={(e) =>
                setFilterType(e.target.value as AssignmentType | "ALL")
              }
              className="px-4 py-2 rounded-xl bg-surface border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="ALL">All Types</option>
              <option value="SUBJECT_TEACHER">Subject Teachers</option>
              <option value="CLASS_TEACHER">Class Teachers</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 rounded-xl bg-surface border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>

        {/* Content Area with Overflow Handling */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
          )}

          {/* Assignments Grid */}
          {!loading && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pb-4">
              {filteredAssignments.map((assignment) => (
                <AssignmentCard
                  key={assignment.id}
                  assignment={assignment}
                  onRefresh={loadAssignments}
                />
              ))}
            </div>
          )}

          {/* Empty State */}
          {!loading && filteredAssignments.length === 0 && (
            <div className="text-center py-12 bg-surface-secondary rounded-xl">
              <BookOpen className="w-12 h-12 text-text-secondary mx-auto mb-3" />
              <p className="text-text-primary font-medium mb-1">
                No assignments found
              </p>
              <p className="text-text-secondary text-sm">
                {searchTerm
                  ? "Try adjusting your search"
                  : "Create your first teacher assignment"}
              </p>
            </div>
          )}
        </div>

        {/* Create Assignment Modal */}
        <CreateAssignmentModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          teachers={teachers}
          classArms={classArms}
          subjects={subjects}
          onSuccess={loadAssignments}
          checkDuplicate={checkDuplicateAssignment}
          checkClassTeacherExists={checkClassTeacherExists}
        />
      </div>
    </MainLayout>
  );
};

// Assignment Card Component
const AssignmentCard: React.FC<{
  assignment: TeacherAssignmentInterface;
  onRefresh: () => void;
}> = ({ assignment, onRefresh }) => {
  const [showActions, setShowActions] = useState(false);
  const { deleteAssignment, updateAssignmentStatus } =
    useTeacherAssignmentStore();

  const isClassTeacher = assignment.type === "CLASS_TEACHER";

  const handleStatusToggle = async () => {
    const newStatus = assignment.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    const response = await updateAssignmentStatus(assignment.id, newStatus);
    if (response.success) {
      toast.success(`Assignment ${newStatus.toLowerCase()}d`);
      onRefresh();
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this assignment?")) {
      const response = await deleteAssignment(assignment.id);
      if (response.success) {
        toast.success("Assignment deleted");
        onRefresh();
      }
    }
  };

  const teacherName = assignment.teacher?.user?.fullName || "Unknown Teacher";
  const className =
    `${assignment.classArm?.classLevel?.name || ""} ${assignment.classArm?.name || ""}`.trim() ||
    "Unknown Class";
  const subjectName = assignment.subject?.name || "Unknown Subject";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-surface rounded-2xl border-2 transition-all overflow-hidden ${
        isClassTeacher
          ? "border-primary/30 hover:shadow-lg hover:border-primary/50"
          : "border-border hover:shadow transition-all"
      }`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <h3 className="text-lg font-semibold text-text-primary truncate">
                {teacherName}
              </h3>
              {isClassTeacher && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium flex-shrink-0">
                  <Star className="w-3 h-3" />
                  Class Teacher
                </span>
              )}
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${
                  assignment.status === "ACTIVE"
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-700"
                }`}
              >
                {assignment.status === "ACTIVE" ? (
                  <CheckCircle className="w-3 h-3" />
                ) : (
                  <XCircle className="w-3 h-3" />
                )}
                {assignment.status}
              </span>
            </div>
            <p className="text-xs text-text-secondary truncate">
              Employee: {assignment.teacher?.employeeNumber || "N/A"}
            </p>
          </div>

          {showActions && (
            <div className="flex gap-1 flex-shrink-0 ml-2">
              <button
                onClick={handleStatusToggle}
                className="p-1.5 rounded-lg hover:bg-surface-secondary transition-colors"
                title={
                  assignment.status === "ACTIVE" ? "Deactivate" : "Activate"
                }
              >
                {assignment.status === "ACTIVE" ? (
                  <XCircle className="w-4 h-4 text-red-500" />
                ) : (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                )}
              </button>
              <button
                onClick={handleDelete}
                className="p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                title="Delete"
              >
                <Trash2 className="w-4 h-4 text-red-500" />
              </button>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <GraduationCap className="w-4 h-4 text-primary flex-shrink-0" />
            <span className="text-text-secondary flex-shrink-0">Class:</span>
            <span className="text-text-primary font-medium truncate">
              {className}
            </span>
          </div>

          {!isClassTeacher && (
            <div className="flex items-center gap-2 text-sm min-w-0">
              <BookOpen className="w-4 h-4 text-primary flex-shrink-0" />
              <span className="text-text-secondary flex-shrink-0">
                Subject:
              </span>
              <span className="text-text-primary font-medium truncate">
                {subjectName}
              </span>
            </div>
          )}

          <div className="flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4 text-text-secondary flex-shrink-0" />
            <span className="text-text-secondary flex-shrink-0">Assigned:</span>
            <span className="text-text-primary">
              {new Date(assignment.createdAt).toLocaleDateString()}
            </span>
          </div>

          {isClassTeacher && (
            <div className="mt-2 pt-2 border-t border-border">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-50 text-green-700 text-xs">
                <UserCog className="w-3 h-3" />
                Class Teacher Responsibilities
              </span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// Create Assignment Modal
const CreateAssignmentModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  teachers: any[];
  classArms: any[];
  subjects: any[];
  onSuccess: () => void;
  checkDuplicate: (
    teacherId: string,
    classArmId: string,
    subjectId: string | undefined,
    type: AssignmentType,
  ) => boolean;
  checkClassTeacherExists: (classArmId: string) => boolean;
}> = ({
  isOpen,
  onClose,
  teachers,
  classArms,
  subjects,
  onSuccess,
  checkDuplicate,
  checkClassTeacherExists,
}) => {
  const [submitting, setSubmitting] = useState(false);
  const [assignmentType, setAssignmentType] =
    useState<AssignmentType>("SUBJECT_TEACHER");
  const [teacherSearchTerm, setTeacherSearchTerm] = useState("");
  const [classSearchTerm, setClassSearchTerm] = useState("");
  const [subjectSearchTerm, setSubjectSearchTerm] = useState("");
  const [showTeacherDropdown, setShowTeacherDropdown] = useState(false);
  const [showClassDropdown, setShowClassDropdown] = useState(false);
  const [showSubjectDropdown, setShowSubjectDropdown] = useState(false);
  const [formData, setFormData] = useState<CreateTeacherAssignmentDTO>({
    teacherId: "",
    classArmId: "",
    subjectId: undefined,
    type: "SUBJECT_TEACHER",
  });

  const { createAssignment } = useTeacherAssignmentStore();

  // Reset subject selection when switching to CLASS_TEACHER
  useEffect(() => {
    if (assignmentType === "CLASS_TEACHER") {
      setFormData((prev) => ({ ...prev, subjectId: undefined }));
      setSubjectSearchTerm("");
    }
  }, [assignmentType]);

  // Filter teachers based on search
  const filteredTeachers = useMemo(() => {
    return teachers.filter((teacher) => {
      const fullName = teacher.user?.fullName?.toLowerCase() || "";
      const email = teacher.email?.toLowerCase() || "";
      const employeeNumber = teacher.employeeNumber?.toLowerCase() || "";
      const department = teacher.department?.toLowerCase() || "";
      const search = teacherSearchTerm.toLowerCase();

      return (
        fullName.includes(search) ||
        email.includes(search) ||
        employeeNumber.includes(search) ||
        department.includes(search)
      );
    });
  }, [teachers, teacherSearchTerm]);

  // Filter class arms based on search
  const filteredClassArms = useMemo(() => {
    return classArms.filter((classArm) => {
      const className =
        `${classArm.classLevel?.name || ""} ${classArm.name || ""}`.toLowerCase();
      const classLevel = classArm.classLevel?.name?.toLowerCase() || "";
      const armName = classArm.name?.toLowerCase() || "";
      const search = classSearchTerm.toLowerCase();

      return (
        className.includes(search) ||
        classLevel.includes(search) ||
        armName.includes(search)
      );
    });
  }, [classArms, classSearchTerm]);

  // Filter subjects based on search (only show for SUBJECT_TEACHER type)
  const filteredSubjects = useMemo(() => {
    if (assignmentType === "CLASS_TEACHER") return [];
    return subjects.filter((subject) => {
      const name = subject.name?.toLowerCase() || "";
      const code = subject.code?.toLowerCase() || "";
      const search = subjectSearchTerm.toLowerCase();

      return name.includes(search) || code.includes(search);
    });
  }, [subjects, subjectSearchTerm, assignmentType]);

  const selectedTeacher = teachers.find((t) => t.id === formData.teacherId);
  const selectedClassArm = classArms.find((c) => c.id === formData.classArmId);
  const selectedSubject = subjects.find((s) => s.id === formData.subjectId);

  const handleSelectTeacher = (teacher: any) => {
    setFormData({ ...formData, teacherId: teacher.id });
    setTeacherSearchTerm(
      `${teacher.user?.fullName} (${teacher.employeeNumber})`,
    );
    setShowTeacherDropdown(false);
  };

  const handleSelectClass = (classArm: any) => {
    // Check if class already has a class teacher when assigning CLASS_TEACHER
    if (
      assignmentType === "CLASS_TEACHER" &&
      checkClassTeacherExists(classArm.id)
    ) {
      toast.error("This class already has an active class teacher assigned");
      return;
    }

    setFormData({ ...formData, classArmId: classArm.id });
    setClassSearchTerm(`${classArm.classLevel?.name} ${classArm.name}`);
    setShowClassDropdown(false);
  };

  const handleSelectSubject = (subject: any) => {
    setFormData({ ...formData, subjectId: subject.id });
    setSubjectSearchTerm(
      `${subject.name}${subject.code ? ` (${subject.code})` : ""}`,
    );
    setShowSubjectDropdown(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.teacherId || !formData.classArmId) {
      toast.error("Please select a teacher and class");
      return;
    }

    if (assignmentType === "SUBJECT_TEACHER" && !formData.subjectId) {
      toast.error("Please select a subject");
      return;
    }

    // Check for duplicate assignments
    const isDuplicate = checkDuplicate(
      formData.teacherId,
      formData.classArmId,
      formData.subjectId,
      assignmentType,
    );

    if (isDuplicate) {
      toast.error(
        assignmentType === "CLASS_TEACHER"
          ? "This teacher is already assigned as class teacher for this class"
          : "This teacher is already assigned to this class and subject combination",
      );
      return;
    }

    setSubmitting(true);

    // Prepare data based on assignment type
    const submitData = assignmentType === "CLASS_TEACHER"
      ? {
          classArmId: formData.classArmId,
          teacherId: formData.teacherId,
          type: assignmentType,
        }
      : {
          ...formData,
          type: assignmentType,
        };

    try {
      const response = await createAssignment(submitData);

      if (response.success) {
        toast.success(
          assignmentType === "CLASS_TEACHER"
            ? "Class teacher assigned successfully"
            : "Subject teacher assigned successfully",
        );
        onSuccess();
        onClose();
        resetForm();
      }
    } catch (error) {
      toast.error("Failed to create assignment");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      teacherId: "",
      classArmId: "",
      subjectId: undefined,
      type: "SUBJECT_TEACHER",
    });
    setTeacherSearchTerm("");
    setClassSearchTerm("");
    setSubjectSearchTerm("");
    setShowTeacherDropdown(false);
    setShowClassDropdown(false);
    setShowSubjectDropdown(false);
    setAssignmentType("SUBJECT_TEACHER");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  // Handle click outside
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  // Handle escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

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
            className="bg-surface rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] flex flex-col"
          >
            {/* Modal Header - Fixed */}
            <div className="p-6 border-b border-border flex-shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-primary/10">
                    <Plus className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-text-primary">
                      Create Assignment
                    </h2>
                    <p className="text-sm text-text-secondary">
                      Assign teacher to a class or subject
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  className="p-2 rounded-lg hover:bg-surface-secondary transition-colors"
                >
                  <X className="w-5 h-5 text-text-secondary" />
                </button>
              </div>
            </div>

            {/* Modal Content - Scrollable */}
            <div className="flex-1 overflow-y-auto p-6">
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Assignment Type Selection */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Assignment Type <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAssignmentType("SUBJECT_TEACHER")}
                      className={`p-3 rounded-xl border-2 transition-all flex items-center justify-center gap-2 ${
                        assignmentType === "SUBJECT_TEACHER"
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-border hover:border-primary/50 text-text-secondary hover:text-text-primary"
                      }`}
                    >
                      <BookOpen className="w-4 h-4" />
                      <span className="font-medium text-sm">Subject Teacher</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAssignmentType("CLASS_TEACHER")}
                      className={`p-3 rounded-xl border-2 transition-all flex items-center justify-center gap-2 ${
                        assignmentType === "CLASS_TEACHER"
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-border hover:border-primary/50 text-text-secondary hover:text-text-primary"
                      }`}
                    >
                      <Star className="w-4 h-4" />
                      <span className="font-medium text-sm">Class Teacher</span>
                    </button>
                  </div>
                </div>

                {/* Teacher Selection with Search */}
                <div className="relative">
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Search Teacher <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
                    <input
                      type="text"
                      placeholder="Type to search by name, email, employee ID, or department..."
                      value={teacherSearchTerm}
                      onChange={(e) => {
                        setTeacherSearchTerm(e.target.value);
                        setShowTeacherDropdown(true);
                        if (formData.teacherId) {
                          setFormData({ ...formData, teacherId: "" });
                        }
                      }}
                      onFocus={() => setShowTeacherDropdown(true)}
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
                    />
                  </div>

                  {/* Teacher Dropdown Results */}
                  {showTeacherDropdown && teacherSearchTerm && (
                    <div className="absolute z-20 mt-1 w-full max-h-48 overflow-y-auto border border-border rounded-xl divide-y divide-border bg-surface shadow-lg">
                      {filteredTeachers.length > 0 ? (
                        filteredTeachers.map((teacher) => (
                          <button
                            key={teacher.id}
                            type="button"
                            onClick={() => handleSelectTeacher(teacher)}
                            className="w-full p-3 text-left hover:bg-surface-secondary transition-colors"
                          >
                            <p className="text-sm font-semibold text-text-primary">
                              {teacher.user?.fullName}
                            </p>
                            <p className="text-xs text-text-secondary mt-1">
                              Employee ID: {teacher.employeeNumber}
                            </p>
                            <p className="text-xs text-text-secondary">
                              {teacher.email}
                            </p>
                            <p className="text-xs text-text-secondary">
                              Department: {teacher.department}
                            </p>
                          </button>
                        ))
                      ) : (
                        <div className="p-4 text-center">
                          <p className="text-text-secondary text-sm">
                            No teachers found matching "{teacherSearchTerm}"
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Selected Teacher Display */}
                  {formData.teacherId && selectedTeacher && (
                    <div className="mt-3 p-3 bg-primary/5 rounded-xl border border-primary/20">
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-text-secondary">
                            Selected Teacher
                          </p>
                          <p className="text-sm font-semibold text-text-primary truncate">
                            {selectedTeacher.user?.fullName}
                          </p>
                          <p className="text-xs text-text-secondary">
                            Employee ID: {selectedTeacher.employeeNumber}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setFormData({ ...formData, teacherId: "" });
                            setTeacherSearchTerm("");
                          }}
                          className="p-1 rounded-lg hover:bg-red-50 transition-colors flex-shrink-0 ml-2"
                        >
                          <X className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Class Selection with Search */}
                <div className="relative">
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Search Class <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
                    <input
                      type="text"
                      placeholder="Type to search by class level or arm name..."
                      value={classSearchTerm}
                      onChange={(e) => {
                        setClassSearchTerm(e.target.value);
                        setShowClassDropdown(true);
                        if (formData.classArmId) {
                          setFormData({ ...formData, classArmId: "" });
                        }
                      }}
                      onFocus={() => setShowClassDropdown(true)}
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
                    />
                  </div>

                  {/* Class Dropdown Results */}
                  {showClassDropdown && classSearchTerm && (
                    <div className="absolute z-20 mt-1 w-full max-h-48 overflow-y-auto border border-border rounded-xl divide-y divide-border bg-surface shadow-lg">
                      {filteredClassArms.length > 0 ? (
                        filteredClassArms.map((classArm) => {
                          const hasClassTeacher = checkClassTeacherExists(
                            classArm.id,
                          );
                          const isDisabled =
                            assignmentType === "CLASS_TEACHER" && hasClassTeacher;

                          return (
                            <button
                              key={classArm.id}
                              type="button"
                              onClick={() =>
                                !isDisabled && handleSelectClass(classArm)
                              }
                              className={`w-full p-3 text-left transition-colors ${
                                isDisabled
                                  ? "opacity-50 cursor-not-allowed bg-gray-50"
                                  : "hover:bg-surface-secondary"
                              }`}
                              disabled={isDisabled}
                              title={
                                isDisabled
                                  ? "This class already has a class teacher"
                                  : ""
                              }
                            >
                              <p className="text-sm font-semibold text-text-primary">
                                {classArm.classLevel?.name} {classArm.name}
                                {isDisabled && (
                                  <span className="ml-2 text-xs text-red-500">
                                    (Has Class Teacher)
                                  </span>
                                )}
                              </p>
                              <p className="text-xs text-text-secondary mt-1">
                                Class Teacher:{" "}
                                {classArm.classTeacher?.user?.fullName ||
                                  "Not assigned"}
                              </p>
                              <p className="text-xs text-text-secondary">
                                Students: {classArm._count?.students || 0}{" "}
                                enrolled
                              </p>
                            </button>
                          );
                        })
                      ) : (
                        <div className="p-4 text-center">
                          <p className="text-text-secondary text-sm">
                            No classes found matching "{classSearchTerm}"
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Selected Class Display */}
                  {formData.classArmId && selectedClassArm && (
                    <div className="mt-3 p-3 bg-primary/5 rounded-xl border border-primary/20">
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-text-secondary">
                            Selected Class
                          </p>
                          <p className="text-sm font-semibold text-text-primary truncate">
                            {selectedClassArm.classLevel?.name}{" "}
                            {selectedClassArm.name}
                          </p>
                          <p className="text-xs text-text-secondary truncate">
                            Class Teacher:{" "}
                            {selectedClassArm.classTeacher?.user?.fullName ||
                              "Not assigned"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setFormData({ ...formData, classArmId: "" });
                            setClassSearchTerm("");
                          }}
                          className="p-1 rounded-lg hover:bg-red-50 transition-colors flex-shrink-0 ml-2"
                        >
                          <X className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Subject Selection with Search - Only for SUBJECT_TEACHER type */}
                {assignmentType === "SUBJECT_TEACHER" && (
                  <div className="relative">
                    <label className="block text-sm font-medium text-text-primary mb-2">
                      Search Subject <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <BookOpen className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
                      <input
                        type="text"
                        placeholder="Type to search by subject name or code..."
                        value={subjectSearchTerm}
                        onChange={(e) => {
                          setSubjectSearchTerm(e.target.value);
                          setShowSubjectDropdown(true);
                          if (formData.subjectId) {
                            setFormData({ ...formData, subjectId: undefined });
                          }
                        }}
                        onFocus={() => setShowSubjectDropdown(true)}
                        className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
                      />
                    </div>

                    {/* Subject Dropdown Results */}
                    {showSubjectDropdown && subjectSearchTerm && (
                      <div className="absolute z-20 mt-1 w-full max-h-48 overflow-y-auto border border-border rounded-xl divide-y divide-border bg-surface shadow-lg">
                        {filteredSubjects.length > 0 ? (
                          filteredSubjects.map((subject) => (
                            <button
                              key={subject.id}
                              type="button"
                              onClick={() => handleSelectSubject(subject)}
                              className="w-full p-3 text-left hover:bg-surface-secondary transition-colors"
                            >
                              <p className="text-sm font-semibold text-text-primary">
                                {subject.name}
                              </p>
                              {subject.code && (
                                <p className="text-xs text-text-secondary">
                                  Code: {subject.code}
                                </p>
                              )}
                            </button>
                          ))
                        ) : (
                          <div className="p-4 text-center">
                            <p className="text-text-secondary text-sm">
                              No subjects found matching "{subjectSearchTerm}"
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Selected Subject Display */}
                    {formData.subjectId && selectedSubject && (
                      <div className="mt-3 p-3 bg-primary/5 rounded-xl border border-primary/20">
                        <div className="flex items-center justify-between">
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-text-secondary">
                              Selected Subject
                            </p>
                            <p className="text-sm font-semibold text-text-primary truncate">
                              {selectedSubject.name}
                            </p>
                            {selectedSubject.code && (
                              <p className="text-xs text-text-secondary">
                                Code: {selectedSubject.code}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setFormData({ ...formData, subjectId: undefined });
                              setSubjectSearchTerm("");
                            }}
                            className="p-1 rounded-lg hover:bg-red-50 transition-colors flex-shrink-0 ml-2"
                          >
                            <X className="w-4 h-4 text-red-500" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Summary Preview */}
                {formData.teacherId &&
                  formData.classArmId &&
                  (assignmentType === "CLASS_TEACHER" || formData.subjectId) && (
                    <div className="bg-primary/5 rounded-xl p-4 border border-primary/20">
                      <p className="text-sm font-semibold text-text-primary mb-2">
                        Assignment Summary
                      </p>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-text-secondary">Type:</span>
                          <span className="text-text-primary font-medium">
                            {assignmentType === "CLASS_TEACHER"
                              ? "Class Teacher"
                              : "Subject Teacher"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-secondary">Teacher:</span>
                          <span className="text-text-primary font-medium truncate ml-2">
                            {selectedTeacher?.user?.fullName}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-secondary">
                            Employee ID:
                          </span>
                          <span className="text-text-primary font-medium">
                            {selectedTeacher?.employeeNumber}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-secondary">Class:</span>
                          <span className="text-text-primary font-medium truncate ml-2">
                            {selectedClassArm?.classLevel?.name}{" "}
                            {selectedClassArm?.name}
                          </span>
                        </div>
                        {assignmentType === "SUBJECT_TEACHER" && selectedSubject && (
                          <div className="flex justify-between">
                            <span className="text-text-secondary">
                              Subject:
                            </span>
                            <span className="text-text-primary font-medium truncate ml-2">
                              {selectedSubject?.name}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
              </form>
            </div>

            {/* Modal Footer - Fixed */}
            <div className="p-6 border-t border-border flex-shrink-0">
              <div className="flex gap-3">
                <button
                  type="submit"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="flex-1 px-4 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      Create Assignment
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 px-4 py-2 rounded-xl border border-border text-text-primary font-semibold hover:bg-surface-secondary transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default TeacherAssignment;