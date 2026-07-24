import { Trash2, User } from "lucide-react";
import type { studentDTO } from "../../interface/students";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";

interface StudentCardProps {
  student: studentDTO;
  handleDeleteStudent?: (student: studentDTO) => void;
  handleEditStudent?: (student: studentDTO) => void;
}

const StudentCard: React.FC<StudentCardProps> = ({
  student,
  handleDeleteStudent,
  handleEditStudent,
}) => {
  const navigate = useNavigate();
  const handleViewDetails = () => {
    navigate(`/admin/student/profile/${student.id}`);
  };
  return (
    <motion.div
      key={student.id}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="bg-surface rounded-2xl border border-border hover:shadow-lg transition-all overflow-hidden"
    >
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            {/* Student Avatar/Image */}
            {student.passportUrl ? (
              <div className="w-14 h-14 flex items-center justify-center rounded-xl bg-primary/10 overflow-hidden">
                <img
                  src={student.passportUrl}
                  alt={student.user.fullName}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-14 h-14 flex items-center justify-center rounded-xl bg-primary/10">
                <User className="w-7 h-7 text-primary" />
              </div>
            )}

            {/* Student Name and Details */}
            <div>
              <h3 className="text-lg font-semibold text-text-primary">
                {student.user.fullName}
              </h3>
              <p className="text-sm text-text-secondary">
                ID: {student.admissionNumber}
              </p>
            </div>
          </div>

          {/* Optional: Delete button or other actions */}
          {handleDeleteStudent && (
            <button
              onClick={() => handleDeleteStudent(student)}
              className="p-2 rounded-lg cursor-pointer hover:bg-red-50 text-text-secondary hover:text-red-500 transition-colors"
              aria-label="Delete student"
            >
              <Trash2 className="w-4 h-4 text-text-secondary hover:text-red-600" />
            </button>
          )}
        </div>

        {/* Student Details */}
        <div className="space-y-3">
          {/* Enrollment Info */}
          {student.enrollments && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-secondary">Class:</span>
              <span className="text-text-primary font-medium">
                {student.enrollments.classLevel?.name}{" "}
                {student.enrollments.classArm?.name}
              </span>
            </div>
          )}

          {/* Age and Gender */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-secondary">Age:</span>
            <span className="text-text-primary font-medium">
              {student.age} years
            </span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-text-secondary">Gender:</span>
            <span className="text-text-primary font-medium">
              {student.gender}
            </span>
          </div>

          {/* Admission Number */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-secondary">Admission No:</span>
            <span className="text-text-primary font-medium">
              {student.admissionNumber}
            </span>
          </div>
        </div>

        {/* Optional: Action Buttons at the bottom */}
        <div className="flex gap-2 mt-4 pt-4 border-t border-border">
          <button
            className="flex-1 px-3 py-1.5 cursor-pointer text-sm rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
            onClick={() => {
              // Handle view details
              handleViewDetails();
            }}
          >
            View Details
          </button>
          <button
            className="flex-1 px-3 py-1.5 cursor-pointer text-sm rounded-lg bg-surface-secondary text-text-secondary hover:bg-surface-secondary/80 transition-colors"
            onClick={() => {
              // Handle edit
              if (handleEditStudent) {
                handleEditStudent(student);
              }
            }}
          >
            Edit
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default StudentCard;
