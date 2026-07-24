import { useState } from "react";
import MainLayout from "../Layout/MainLayout";
import { motion } from "motion/react";
import { Plus } from "lucide-react";
import StudentModal from "../components/modal/StudentModal";
const StudentEnrollment = () => {
  const [showStudentModal, setShowStudentModal] = useState<boolean>(false);

  const handleAddStudent = () => {
    setShowStudentModal(true);
  };
  return (
    <MainLayout>
      <div className="p-4">
        {/* header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-text-primary">Enrollments</h1>
            <p className="text-text-secondary mt-1">
              Manage and view all student enrollments
            </p>
          </div>

          <div className="flex gap-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleAddStudent}
              className="inline-flex cursor-pointer items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-all shadow-md"
            >
              <Plus className="w-4 h-4" />
              Enroll Student
            </motion.button>
          </div>
        </div>

        {/* content */}

        <StudentModal
          isOpen={showStudentModal}
          onClose={() => setShowStudentModal(false)}
        />
      </div>
    </MainLayout>
  );
};

export default StudentEnrollment;
