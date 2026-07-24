import React, { useEffect, useState } from "react";
import MainLayout from "../Layout/MainLayout";
import { useSubjectStore, type SubjectInterface } from "../store/subjectStore";
import useClassStore from "../store/classStore";
import SubjectModal from "../components/modal/SubjectModal";
import { Plus, Edit, Trash2, BookOpen, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import toast from "react-hot-toast";

const Subjects = () => {
  const {
    subjects,
    fetchSubjects,
    createSubject,
    updateSubject,
    deleteSubject,
  } = useSubjectStore();
  const { fetchClasses } = useClassStore();

  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState("");
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<SubjectInterface | null>(
    null,
  );
  const [formData, setFormData] = useState({
    name: "",
    classLevelIds: [] as string[],
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchSubjects(), fetchClasses()]);
      } catch (error) {
        toast.error("Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [fetchSubjects, fetchClasses]);

  const handleAddSubject = () => {
    setEditingSubject(null);
    setFormData({ name: "", classLevelIds: [] });
    setIsModalOpen(true);
  };

  const handleEditSubject = (subject: SubjectInterface) => {
    setEditingSubject(subject);
    const classLevelIds =
      subject.classSubjects?.map((cs) => cs.classLevelId) || [];
    setFormData({
      name: subject.name,
      classLevelIds: classLevelIds,
    });
    setIsModalOpen(true);
  };

  const handleDeleteSubject = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this subject? This will also remove it from all class levels.",
    );
    if (!confirmed) return;

    const response = await deleteSubject(id);
    if (response.success) {
      toast.success(response.message);
    } else {
      toast.error(`Failed to delete subject: ${response.message}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Please enter a subject name");
      return;
    }

    if (formData.classLevelIds.length === 0) {
      toast.error("Please select at least one class level");
      return;
    }

    setSubmitting(true);

    if (editingSubject) {
      const response = await updateSubject(editingSubject.id, formData);
      if (response.success) {
        setIsModalOpen(false);
        setFormData({ name: "", classLevelIds: [] });
      }
    } else {
      const response = await createSubject(formData, idempotencyKey);
      if (response.success) {
        setIsModalOpen(false);
        setFormData({ name: "", classLevelIds: [] });
      }
    }

    setSubmitting(false);
  };

  const filteredSubjects = subjects.filter((subject) =>
    subject.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-text-primary mb-2">
              Loading Subjects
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
              Subjects
            </h1>
            <p className="text-text-secondary mt-1">
              Manage school subjects and assign them to class levels
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAddSubject}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            Add Subject
          </motion.button>
        </div>

        {/* Search Bar */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-96">
            <input
              type="text"
              placeholder="Search subjects..."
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
            Total: {filteredSubjects.length} subjects
          </div>
        </div>

        {/* Subjects Grid - Card Layout */}
        {filteredSubjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="wait">
              {filteredSubjects.map((subject) => (
                <motion.div
                  key={subject.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="bg-surface rounded-2xl border border-border hover:shadow-lg transition-all overflow-hidden group flex flex-col h-full"
                >
                  {/* Card Header */}
                  <div className="p-6 pb-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-primary/10">
                          <BookOpen className="w-5 h-5 text-primary" />
                        </div>
                        <h3 className="text-lg font-semibold text-text-primary">
                          {subject.name}
                        </h3>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleEditSubject(subject)}
                          className="p-1.5 rounded-lg hover:bg-primary/10 transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4 text-text-secondary hover:text-primary" />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleDeleteSubject(subject.id)}
                          className="p-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4 text-text-secondary hover:text-red-600" />
                        </motion.button>
                      </div>
                    </div>
                  </div>

                  {/* Card Body - Class Levels - grows to push footer down */}
                  <div className="px-6 pb-6 grow">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-4 h-0.5 bg-primary/30 rounded-full" />
                      <span className="text-xs font-medium text-text-secondary uppercase tracking-wider">
                        Assigned Classes
                      </span>
                    </div>

                    {subject.classSubjects &&
                    subject.classSubjects.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {subject.classSubjects.map((cs) => (
                          <span
                            key={cs.id}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-primary/10 text-primary text-xs font-medium"
                          >
                            {cs.classLevel?.name || cs.classLevelId}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-text-secondary italic">
                        No class levels assigned
                      </p>
                    )}
                  </div>

                  {/* Card Footer */}
                  <div className="px-6 py-3 bg-surface-secondary border-t border-border mt-auto">
                    <div className="flex items-center justify-between text-xs text-text-secondary">
                      <span>ID: {subject.id.slice(0, 8)}...</span>
                      <span>
                        {subject.classSubjects?.length || 0} class
                        {subject.classSubjects?.length !== 1 ? "es" : ""}
                      </span>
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
              <BookOpen className="w-12 h-12 text-text-secondary" />
            </div>
            <h3 className="text-lg font-semibold text-text-primary mb-2">
              No Subjects Found
            </h3>
            <p className="text-text-secondary mb-4">
              {searchTerm
                ? "No subjects match your search criteria"
                : "Get started by creating your first subject"}
            </p>
            {!searchTerm && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAddSubject}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all"
              >
                <Plus className="w-4 h-4" />
                Add Subject
              </motion.button>
            )}
          </div>
        )}

        {/* Subject Modal */}
        <SubjectModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleSubmit}
          editingSubject={editingSubject}
          formData={formData}
          onFormDataChange={setFormData}
          submitting={submitting}
          setIdempotencyKey={setIdempotencyKey}
        />
      </div>
    </MainLayout>
  );
};

export default Subjects;