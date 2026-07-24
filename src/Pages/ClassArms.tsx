
import React, { useEffect, useState } from "react";
import MainLayout from "../Layout/MainLayout";
import {
  useClassArmStore,
  type ClassArm,
  type createClassArmInterface,
} from "../store/classArmStore";
import useClassStore from "../store/classStore";
import ClassArmModal from "../components/modal/ClassArmModal";

import { Plus, Edit, Trash2, Users, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import toast from "react-hot-toast";

const ClassArms = () => {
  const {
    classArms,
    fetchClassArms,
    deleteClassArm,
    createClassArm,
    updateClassArm,
  } = useClassArmStore();
  const { classes, fetchClasses } = useClassStore();

  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClassLevelId, setSelectedClassLevelId] =
    useState<string>("all");
  const [sortField, setSortField] = useState<keyof ClassArm>("name");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingArm, setEditingArm] = useState<createClassArmInterface | null>(
    null,
  );
  const [formData, setFormData] = useState({
    name: "",
    classLevelId: "",
  });
  const [submitting, setSubmitting] = useState(false);
    const [idempotencyKey, setIdempotencyKey] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchClassArms(), fetchClasses()]);
      } catch (error) {
        toast.error("Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [fetchClassArms, fetchClasses]);

  const handleAddArm = () => {
    setEditingArm(null);
    setFormData({ name: "", classLevelId: "" });
    setIsModalOpen(true);
  };

  const handleEditArm = (arm: createClassArmInterface) => {
    setEditingArm(arm);
    setFormData({
      name: arm.name,
      classLevelId: arm.classLevelId,
    });
    setIsModalOpen(true);
  };

  const handleDeleteArm = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this class arm?",
    );
    if (!confirmed) return;

   await deleteClassArm(id);

  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Please enter a class arm name");
      return;
    }

    if (!formData.classLevelId) {
      toast.error("Please select a class level");
      return;
    }

    setSubmitting(true);

    if (editingArm) {
      const response = await updateClassArm(editingArm?.id || "", formData);
      if (response.success) {
        setIsModalOpen(false);
        setFormData({ name: "", classLevelId: "" });
      }
    } else {
      const response = await createClassArm(formData, idempotencyKey);
      if (response.success) {
        setIsModalOpen(false);
        setFormData({ name: "", classLevelId: "" });
        setIdempotencyKey("");
      }
    }

    setSubmitting(false);
  };

  const handleSort = (field: keyof ClassArm) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Filter class arms by class level
  const filteredArms = classArms.filter((arm) => {
    const matchesSearch = arm.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesClassLevel =
      selectedClassLevelId === "all" ||
      String(arm.classLevelId) === String(selectedClassLevelId);
    return matchesSearch && matchesClassLevel;
  });

  // Sort class arms
  const sortedArms = [...filteredArms].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];

    if (typeof aVal === "string" && typeof bVal === "string") {
      return sortDirection === "asc"
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }

    return 0;
  });

  // Get class name by ID
  const getClassName = (classId: string) => {
    const classItem = classes.find((c) => c.id === classId);
    return classItem?.name || "Unknown Class";
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-text-primary mb-2">
              Loading Class Arms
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
              Class Arms
            </h1>
            <p className="text-text-secondary mt-1">
              Manage class arms for different class levels
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAddArm}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            Add Class Arm
          </motion.button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-96">
            <input
              type="text"
              placeholder="Search class arms..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 pl-10 rounded-xl bg-surface border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <svg
              className="absolute left-3 top-2.5 w-4 h-4 text-text-secondary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>

          <div className="flex gap-4 items-center">
            <select
              value={selectedClassLevelId}
              onChange={(e) => setSelectedClassLevelId(e.target.value)}
              className="px-4 py-2 rounded-xl bg-surface border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">All Class Levels</option>
              {classes.map((classItem) => (
                <option key={classItem.id} value={classItem.id}>
                  {classItem.name}
                </option>
              ))}
            </select>

            <div className="text-sm text-text-secondary">
              Total: {sortedArms.length} arms
            </div>
          </div>
        </div>

        {/* Class Arms Grid */}
        {sortedArms.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AnimatePresence mode="wait">
              {sortedArms.map((arm) => (
                <motion.div
                  key={arm.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="bg-surface rounded-2xl border border-border hover:shadow-lg transition-all overflow-hidden group"
                >
                  {/* Card Content */}
                  <div className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-primary/10">
                          <Users className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-text-primary">
                            {arm.name}
                          </h3>
                          <p className="text-sm text-text-secondary">
                            {getClassName(arm.classLevelId)}
                          </p>
                          {arm.formMaster && (
                            <p className="text-xs text-text-secondary">
                              Form Master: {arm.formMaster.user.fullName}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleEditArm(arm)}
                          className="p-1.5 rounded-lg hover:bg-primary/10 transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4 text-text-secondary hover:text-primary" />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleDeleteArm(arm.id)}
                          className="p-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4 text-text-secondary hover:text-red-600" />
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.div>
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
              No Class Arms Found
            </h3>
            <p className="text-text-secondary mb-4">
              {searchTerm || selectedClassLevelId !== "all"
                ? "No class arms match your search criteria"
                : "Get started by creating your first class arm"}
            </p>
            {!searchTerm && selectedClassLevelId === "all" && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAddArm}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all"
              >
                <Plus className="w-4 h-4" />
                Add Class Arm
              </motion.button>
            )}
          </div>
        )}

        {/* Class Arm Modal */}
        <ClassArmModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleSubmit}
          editingArm={editingArm}
          formData={formData}
          onFormDataChange={setFormData}
          submitting={submitting}
          setIdempotencyKey={setIdempotencyKey}
        />
      </div>
    </MainLayout>
  );
};

export default ClassArms;
