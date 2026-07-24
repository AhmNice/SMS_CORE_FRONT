import React from "react";
import { motion } from "motion/react";
import { Briefcase, Edit, Hash, Mail, Trash2, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
export interface TeacherUser {
  id: string;
  fullName: string;
  identifier: string | null;
  role: "TEACHER";
  createdAt: string;
  updatedAt: string;
}

export interface Teacher {
  id: string;
  userId: string;
  employeeNumber: string;
  department: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  user: TeacherUser;
}
interface TeacherCardProps {
  teacher: Teacher;
  handleDeleteTeacher: (teacher: Teacher) => void;
}
const TeacherCard = ({
  teacher,
  handleDeleteTeacher,
}: TeacherCardProps) => {
  const navigate = useNavigate();
  const handleTeacherClick = (teacher: Teacher) => {
    navigate(`/admin/teachers/${teacher.id}`, {
      state: { teacher_id: teacher.id },
    }); // Navigate to teacher details page
  };
  return (
    <motion.div
      onClick={(e) => {
        e.preventDefault();
        handleTeacherClick(teacher);
      }}
      key={teacher.id}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="bg-surface cursor-pointer rounded-2xl border border-border hover:shadow-lg transition-all overflow-hidden group"
    >
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-text-primary">
                {teacher.user.fullName}
              </h3>
              <p className="text-sm text-text-secondary">
                {teacher.department}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation()
                handleDeleteTeacher(teacher);
              }}
              className="p-1.5 rounded-lg cursor-pointer hover:bg-red-500/10 transition-colors"
              title="Delete"
            >
              <Trash2 className="w-4 h-4 text-text-secondary hover:text-red-600" />
            </motion.button>
          </div>
        </div>

        {/* Details */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <Mail className="w-4 h-4 text-text-secondary" />
            <span className="text-text-primary">{teacher.email}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Hash className="w-4 h-4 text-text-secondary" />
            <span className="text-text-primary">{teacher.employeeNumber}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Briefcase className="w-4 h-4 text-text-secondary" />
            <span className="text-text-primary">{teacher.department}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 pt-4 border-t border-border">
          <p className="text-xs text-text-secondary">
            Record Created : {new Date(teacher.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default TeacherCard;
