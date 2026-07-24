import React, { useEffect, useState } from "react";
import MainLayout from "../Layout/MainLayout";
import { useTeacherStore } from "../store/teacherStore";

import {
  Plus,
  Edit,
  Trash2,
  Users,
  Search,
  Loader2,
  Mail,
  User,
  Briefcase,
  Hash,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import toast from "react-hot-toast";
import TeacherModal from "../components/modal/TeacherModal";
import type { Teacher } from "../store/teacherStore";
import ConfirmModal from "../components/modal/Confirm";
import TeacherCard from "../components/card/TeacherCard";
const Teachers = () => {
  const {
    teachers,
    fetchTeachers,
    createTeacher,
    updateTeacher,
    deleteTeacher,
  } = useTeacherStore();

  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [itemToDelete, setItemToDelete] = useState<Teacher | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    employeeNumber: "",
    department: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        await fetchTeachers();
      } catch (error) {
        toast.error("Failed to fetch teachers");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [fetchTeachers]);

  const handleAddTeacher = () => {
    setEditingTeacher(null);
    setFormData({
      fullName: "",
      email: "",
      employeeNumber: "",
      department: "",
    });
    setIsModalOpen(true);
  };



  const handleDeleteTeacher = async (teacher: Teacher) => {
    setItemToDelete(teacher);
    setIsConfirmModalOpen(true);
  };

  const confirmDeleteTeacher = async () => {
    if (!itemToDelete) return;

    const response = await deleteTeacher(itemToDelete.id);
    if (response.success) {
      setIsConfirmModalOpen(false);
      setItemToDelete(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fullName.trim()) {
      toast.error("Please enter teacher's full name");
      return;
    }

    if (!formData.email.trim()) {
      toast.error("Please enter teacher's email");
      return;
    }

    if (!formData.department.trim()) {
      toast.error("Please enter department");
      return;
    }

    setSubmitting(true);

    if (editingTeacher) {
      const updateData = {
        userId: editingTeacher.userId,
        fullName: formData.fullName,
        email: formData.email,
        employeeNumber: formData.employeeNumber,
        department: formData.department,
      };
      const response = await updateTeacher(editingTeacher.id, updateData);
      if (response.success) {
        setIsModalOpen(false);
      } else {
        toast.error(`Failed to update teacher: ${response.message}`);
      }
    } else {
      const createData = {
        fullName: formData.fullName,
        email: formData.email,
        employeeNumber: formData.employeeNumber,
        department: formData.department,
      };
      const response = await createTeacher(createData);
      if (response.success) {
        setIsModalOpen(false);
      }
    }

    setSubmitting(false);
  };

  const filteredTeachers = teachers.filter(
    (teacher) =>
      teacher.user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      teacher.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      teacher.employeeNumber.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-text-primary mb-2">
              Loading Teachers
            </h2>
            <p className="text-text-secondary">
              Please wait while we fetch your data...
            </p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-text-primary">
              Teachers
            </h1>
            <p className="text-text-secondary mt-1">
              Manage school teachers and their information
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAddTeacher}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            Add Teacher
          </motion.button>
        </div>

        {/* Search Bar */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-3.5 w-4 h-4 text-text-secondary" />
            <input
              type="text"
              placeholder="Search teachers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="text-sm text-text-secondary">
            Total: {filteredTeachers.length} teachers
          </div>
        </div>

        {/* Teachers Grid */}
        {filteredTeachers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="wait">
              {filteredTeachers.map((teacher) => (
                <TeacherCard
                  key={teacher.id}
                  teacher={teacher}
                  handleDeleteTeacher={handleDeleteTeacher}
                />
              ))}
            </AnimatePresence>
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-12 bg-surface rounded-2xl border border-border">
            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-surface-secondary flex items-center justify-center">
              <Users className="w-12 h-12 text-text-secondary" />
            </div>
            <h3 className="text-lg font-semibold text-text-primary mb-2">
              No Teachers Found
            </h3>
            <p className="text-text-secondary mb-4">
              {searchTerm
                ? "No teachers match your search criteria"
                : "Get started by adding your first teacher"}
            </p>
            {!searchTerm && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAddTeacher}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all"
              >
                <Plus className="w-4 h-4" />
                Add Teacher
              </motion.button>
            )}
          </div>
        )}

        {/* Teacher Modal */}
        <TeacherModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleSubmit}
          editingTeacher={editingTeacher}
          formData={formData}
          setFormData={setFormData}
          submitting={submitting}
        />

        <ConfirmModal
          isOpen={isConfirmModalOpen}
          onClose={() => {
            setIsConfirmModalOpen(false);
            setItemToDelete(null);
          }}
          onConfirm={confirmDeleteTeacher}
          action="delete"
          itemName={itemToDelete ? itemToDelete.user.fullName : undefined}
        />
      </div>
    </MainLayout>
  );
};

export default Teachers;
