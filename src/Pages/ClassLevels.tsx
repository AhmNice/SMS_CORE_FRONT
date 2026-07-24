// ClassLevels.tsx (updated)
import React, { useEffect, useState } from "react";
import MainLayout from "../Layout/MainLayout";
import useClassStore, {
  type classArmInterface,
  type classInterface,
} from "../store/classStore";
import ClassModal from "../components/modal/ClassModal";
import {
  Plus,
  Edit,
  Trash2,
  School,
  ChevronDown,
  ChevronUp,
  Loader2,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import toast from "react-hot-toast";
import ClassArmsModal from "../components/modal/ClassArmsModal2";

const ClassLevels = () => {
  const {
    classes,
    fetchClasses,
    deleteClass,
    updateClass,
    createClass,
    createClassArm,
    deleteClassArm,
  } = useClassStore();
  const [loading, setLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<keyof classInterface>("name");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [idempotencyKey, setIdempotencyKey] = useState<string>("");
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<classInterface | null>(null);
  const [formData, setFormData] = useState({
    name: "",
  });
  const [submitting, setSubmitting] = useState(false);

  // Class Arms Modal
  const [isArmsModalOpen, setIsArmsModalOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState<classInterface | null>(
    null,
  );

  useEffect(() => {
    const handleClassFetch = async () => {
      setLoading(true);
      try {
        await fetchClasses();
      } catch (error) {
        toast.error("Failed to fetch classes");
      } finally {
        setLoading(false);
      }
    };
    handleClassFetch();
  }, [fetchClasses]);

  const handleAddClass = () => {
    setEditingClass(null);
    setFormData({ name: "" });
    setIsModalOpen(true);
  };

  const handleEditClass = (classItem: classInterface) => {
    setEditingClass(classItem);
    setFormData({ name: classItem.name });
    setIsModalOpen(true);
  };

  const handleDeleteClass = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this class level? This will also delete all class arms under it.",
    );
    if (!confirmed) return;

    const response = await deleteClass(id);
    if (response.success) {
      toast.success(response.message);
    } else {
      toast.error(`Failed to delete class: ${response.message}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Please enter a class name");
      return;
    }

    setSubmitting(true);

    if (editingClass) {
      const response = await updateClass(editingClass.id, formData);
      if (response.success) {
        setIsModalOpen(false);
        setFormData({ name: "" });
      }
    } else {
      const response = await createClass(formData);
      if (response.success) {

        setIsModalOpen(false);
        setFormData({ name: "" });
      } 
    }

    setSubmitting(false);
  };

  const handleCreateClassArm = async (classId: string, name: string) => {
    const classArmData = {
      classLevelId: classId,
      name: name,
    };
    return await createClassArm(classArmData, idempotencyKey);
  };

  const handleDeleteClassArmWrapper = async (
    classId: string,
    armId: string,
  ) => {
    const response = await deleteClassArm(armId);
    if (!response.success) {
      throw new Error(response.message);
    }
  };

  const handleRefreshClasses = async () => {
    await fetchClasses();
  };

  const handleOpenArmsModal = (classItem: classInterface) => {
    setSelectedClass(classItem);
    setIsArmsModalOpen(true);
  };

  const handleSort = (field: keyof classInterface) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const filteredClasses = classes.filter((classItem) =>
    classItem.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const sortedClasses = [...filteredClasses].sort((a, b) => {
    let aVal: string | classArmInterface[] | undefined =
      a[sortField as keyof typeof a];
    let bVal: string | classArmInterface[] | undefined =
      b[sortField as keyof typeof b];

    if (typeof aVal === "string" && typeof bVal === "string") {
      return sortDirection === "asc"
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }

    if (sortField === "createdAt") {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortDirection === "asc" ? dateA - dateB : dateB - dateA;
    }

    return 0;
  });

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-text-primary mb-2">
              Loading Class Levels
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
              Class Levels
            </h1>
            <p className="text-text-secondary mt-1">
              Manage school class levels and class arms
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAddClass}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            Add Class Level
          </motion.button>
        </div>

        {/* Search Bar */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-96">
            <input
              type="text"
              placeholder="Search class levels..."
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
          <div className="text-sm text-text-secondary">
            Total: {sortedClasses.length} class levels
          </div>
        </div>

        {/* Classes Table */}
        <div className="bg-surface rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-surface-secondary border-b border-border">
                <tr>
                  <th
                    onClick={() => handleSort("name")}
                    className="px-6 py-3 text-left text-xs font-semibold text-text-primary uppercase tracking-wider cursor-pointer hover:text-primary transition-colors"
                  >
                    <div className="flex items-center gap-1">
                      Class Level
                      {sortField === "name" &&
                        (sortDirection === "asc" ? (
                          <ChevronUp className="w-3 h-3" />
                        ) : (
                          <ChevronDown className="w-3 h-3" />
                        ))}
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-text-primary uppercase tracking-wider">
                    Class Arms
                  </th>
                  <th
                    onClick={() => handleSort("createdAt")}
                    className="px-6 py-3 text-left text-xs font-semibold text-text-primary uppercase tracking-wider cursor-pointer hover:text-primary transition-colors hidden md:table-cell"
                  >
                    <div className="flex items-center gap-1">
                      Created
                      {sortField === "createdAt" &&
                        (sortDirection === "asc" ? (
                          <ChevronUp className="w-3 h-3" />
                        ) : (
                          <ChevronDown className="w-3 h-3" />
                        ))}
                    </div>
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-text-primary uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <AnimatePresence mode="wait">
                  {sortedClasses.map((classItem) => (
                    <motion.tr
                      key={classItem.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="hover:bg-surface-secondary transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <School className="w-4 h-4 text-text-secondary" />
                          <span className="text-sm font-medium text-text-primary">
                            {classItem.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          {classItem.classArms &&
                          classItem.classArms.length > 0 ? (
                            <>
                              {classItem.classArms.map((arm) => (
                                <span
                                  key={arm.id}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-primary/10 text-primary text-xs"
                                >
                                  {arm.name}
                                </span>
                              ))}
                              <button
                                onClick={() => handleOpenArmsModal(classItem)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-dashed border-primary text-primary text-xs hover:bg-primary/5 transition-colors"
                              >
                                <Plus className="w-3 h-3" />
                                Add Arm
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => handleOpenArmsModal(classItem)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-dashed border-border text-text-secondary text-xs hover:border-primary hover:text-primary transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                              Add Class Arm
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-text-secondary hidden md:table-cell">
                        {new Date(classItem.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleEditClass(classItem)}
                            className="p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleDeleteClass(classItem.id)}
                            className="p-1.5 rounded-lg bg-red-500/10 text-red-600 hover:bg-red-500/20 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          {/* Empty State */}
          {sortedClasses.length === 0 && (
            <div className="text-center py-12">
              <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-surface-secondary flex items-center justify-center">
                <School className="w-12 h-12 text-text-secondary" />
              </div>
              <h3 className="text-lg font-semibold text-text-primary mb-2">
                No Class Levels Found
              </h3>
              <p className="text-text-secondary mb-4">
                {searchTerm
                  ? "No class levels match your search criteria"
                  : "Get started by creating your first class level"}
              </p>
              {!searchTerm && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddClass}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all"
                >
                  <Plus className="w-4 h-4" />
                  Add Class Level
                </motion.button>
              )}
            </div>
          )}
        </div>

        {/* Modals */}
        <ClassModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleSubmit}
          editingClass={editingClass}
          formData={formData}
          onFormDataChange={setFormData}
          submitting={submitting}
          setIdempotencyKey={setIdempotencyKey}
        />

        <ClassArmsModal
          isOpen={isArmsModalOpen}
          onClose={() => {
            setIsArmsModalOpen(false);
            setSelectedClass(null);
          }}
          selectedClass={selectedClass}
          onCreateArm={handleCreateClassArm}
          onDeleteArm={handleDeleteClassArmWrapper}
          onRefresh={handleRefreshClasses}
        />
      </div>
    </MainLayout>
  );
};

export default ClassLevels;
