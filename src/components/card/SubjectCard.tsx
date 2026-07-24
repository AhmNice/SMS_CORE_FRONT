import React from "react";
import { motion } from "motion/react";
import { BookOpen, ChevronRight, GraduationCap, Users } from "lucide-react";

export interface SubjectAssignment {
  id: string;
  subjectId: string;
  classArmId: string;
  status: "ACTIVE" | "INACTIVE";
  subject: {
    id: string;
    name: string;
  };
  classArm: {
    id: string;
    name: string;
    classLevel: {
      id: string;
      name: string;
    };
  };
}

interface SubjectCardProps {
  assignment: SubjectAssignment;
  index: number;
  onClick: (subjectId: string, classArmId: string, subjectName: string, className: string) => void;
}

const SubjectCard: React.FC<SubjectCardProps> = ({ assignment, index, onClick }) => {
  console.log(assignment.subject.name)
  const handleClick = () => {
    onClick(
      assignment.subjectId,
      assignment.classArmId,
      assignment.subject.name,
      `${assignment.classArm.classLevel.name} - ${assignment.classArm.name}`
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ scale: 1.02 }}
      className="bg-surface rounded-2xl border border-border hover:shadow-lg transition-all overflow-hidden cursor-pointer group h-full flex flex-col"
      onClick={handleClick}
    >
      <div className="p-6 flex flex-col h-full">
        {/* Subject Header - Top section */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10">
              <BookOpen className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-text-primary">
                {assignment.subject.name}
              </h3>
              <p className="text-sm text-text-secondary">
                {assignment.classArm.classLevel.name} - {assignment.classArm.name}
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-text-secondary group-hover:text-primary transition-colors" />
        </div>

        {/* Details - Middle section that can grow */}
        <div className="space-y-2 flex-1">
          <div className="flex items-center gap-2 text-sm">
            <GraduationCap className="w-4 h-4 text-text-secondary" />
            <span className="text-text-secondary">Class Level:</span>
            <span className="text-text-primary">{assignment.classArm.classLevel.name}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Users className="w-4 h-4 text-text-secondary" />
            <span className="text-text-secondary">Class Arm:</span>
            <span className="text-text-primary">{assignment.classArm.name}</span>
          </div>
        </div>

        {/* Status Badge - Bottom section with mt-auto to push to bottom */}
        <div className="mt-4 pt-4 border-t border-border">
          <div className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
            assignment.status === 'ACTIVE'
              ? 'bg-green-500/10 text-green-500'
              : 'bg-red-500/10 text-red-500'
          }`}>
            {assignment.status}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default SubjectCard;