import  { useEffect, useState } from "react";
import MainLayout from "../Layout/MainLayout";
import StudentCard from "../components/card/StudentCard";
import { useStudentStore } from "../store/studentStore";
import { Loader2, AlertCircle, Search, X, Upload } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import type { studentDTO } from "../interface/students";
import EditStudentModal from "../components/modal/EditStudent";
import UploadStudentCSVModal from "../components/modal/UploadStudentCSVModal";

const Student = () => {
  const { students, fetchStudents, loadingStudent, errorStudent } =
    useStudentStore();
  const [showStudentModal, setShowStudentModal] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(10);
  const [filteredStudents, setFilteredStudents] = useState<studentDTO[]>([]);
  const [editingStudent, setEditingStudent] = useState<studentDTO | null>(null);
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);

  const handleUploadClick = () => {
    setShowUploadModal(true);
  }
  const handleStudentEdit = (student: studentDTO) => {
    setEditingStudent(student);
    setShowStudentModal(true);
  };
  useEffect(() => {
    const loadStudents = async () => {
      await fetchStudents();
    };
    loadStudents();
  }, [fetchStudents]);

  // Filter students based on search term
  useEffect(() => {
    if (students?.students) {
      const filtered = students.students.filter(
        (student) =>
          student.user.fullName
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          student.admissionNumber
            .toLowerCase()
            .includes(searchTerm.toLowerCase()),
      );
      setFilteredStudents(filtered);
      setCurrentPage(1); // Reset to first page when search changes
    }
  }, [searchTerm, students]);

  const handleRefresh = () => {
    fetchStudents();
  };

  const clearSearch = () => {
    setSearchTerm("");
  };

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentStudents = filteredStudents.slice(
    indexOfFirstItem,
    indexOfLastItem,
  );
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loadingStudent) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-3" />
            <p className="text-text-secondary">Loading students...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (errorStudent) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
            <p className="text-text-primary font-medium mb-2">
              Failed to load students
            </p>

            <button
              onClick={handleRefresh}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-4">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-text-primary">Students</h1>
            <p className="text-text-secondary mt-1">
              Manage and view all students
            </p>
          </div>

          <div className="flex gap-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleRefresh}
              className="inline-flex cursor-pointer items-center gap-2 px-4 py-2 rounded-xl bg-surface-secondary text-text-primary font-semibold hover:bg-surface-secondary/80 transition-all"
            >
              <Loader2 className="w-4 h-4" />
              Refresh
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleUploadClick}
              className="inline-flex cursor-pointer items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all shadow-md"
            >
              <Upload className="w-4 h-4" />
              Upload Student CSV
            </motion.button>
          </div>
        </div>

        {/* Search and Filter Section */}
        <div className="flex flex-col sm:flex-row gap-4 py-4 items-center justify-between border-y border-border mb-4">
          <div className="relative w-full sm:w-96">
            <input
              type="text"
              placeholder="Search by name or admission number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 pl-10 pr-10 rounded-xl bg-surface border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <Search className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
            {searchTerm && (
              <button
                onClick={clearSearch}
                className="absolute right-3 top-3 text-text-secondary hover:text-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex gap-4 items-center">
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-4 py-2 rounded-xl bg-surface border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value={5}>5 per page</option>
              <option value={10}>10 per page</option>
              <option value={20}>20 per page</option>
              <option value={50}>50 per page</option>
            </select>

            <div className="text-sm text-text-secondary bg-surface-secondary px-3 py-2 rounded-lg">
              Total: {filteredStudents.length} students
              {searchTerm &&
                ` (filtered from ${students?.students?.length || 0})`}
            </div>
          </div>
        </div>

        {/* Students Grid */}
        {filteredStudents.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence>
                {currentStudents.map((student) => (
                  <motion.div
                    key={student.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                  >
                    <StudentCard
                      student={student}
                      handleEditStudent={handleStudentEdit}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-8">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-3 py-1 rounded-lg bg-surface border border-border text-text-primary disabled:opacity-50 disabled:cursor-not-allowed hover:bg-surface-secondary transition-colors"
                >
                  Previous
                </button>

                <div className="flex gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`px-3 py-1 rounded-lg transition-colors ${
                          currentPage === page
                            ? "bg-primary text-white"
                            : "bg-surface border border-border text-text-primary hover:bg-surface-secondary"
                        }`}
                      >
                        {page}
                      </button>
                    ),
                  )}
                </div>

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 rounded-lg bg-surface border border-border text-text-primary disabled:opacity-50 disabled:cursor-not-allowed hover:bg-surface-secondary transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12 bg-surface-secondary rounded-xl">
            <p className="text-text-secondary">
              {searchTerm
                ? "No students match your search."
                : "No students found."}
            </p>
            {searchTerm && (
              <button
                onClick={clearSearch}
                className="mt-3 text-primary hover:text-primary-hover text-sm"
              >
                Clear search
              </button>
            )}
          </div>
        )}
      </div>

      {/* Student Modal */}
      <EditStudentModal
        isOpen={showStudentModal}
        student={editingStudent}
        onClose={() => {
          setShowStudentModal(false);
          handleRefresh(); // Refresh the list after modal closes
        }}
      />
      <UploadStudentCSVModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onSuccess={handleRefresh}
      />
    </MainLayout>
  );
};

export default Student;
