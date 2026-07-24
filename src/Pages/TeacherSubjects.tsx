import React from 'react';
import MainLayout from '../Layout/MainLayout';
import { useSubjectStore } from '../store/subjectStore';
import { useAuthStore } from '../store/authStore';
import { motion } from 'motion/react';
import { BookOpen, Loader2, AlertCircle, GraduationCap, Users } from 'lucide-react';
import toast from 'react-hot-toast';

export interface STeacherAssignmentInterface {
  id: string;
  teacherId: string;
  subjectId: string;
  classArmId: string;
  status: "ACTIVE" | "INACTIVE";
  createdAt: Date;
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

const TeacherSubjects = () => {
  const { teacherSubjects, fetchTeacherSubjects } = useSubjectStore();
  const { user } = useAuthStore();
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const loadSubjects = async () => {
      if (!user?.teacher?.id) {
        toast.error('No teacher profile found');
        return;
      }

      setIsLoading(true);
      try {
        await fetchTeacherSubjects(user.teacher.id);

      } catch (err) {
        toast.error('Failed to load subjects');
        setError((err as Error).message || 'An error occurred while fetching subjects');
      } finally {
        setIsLoading(false);
      }
    };

    loadSubjects();
  }, [fetchTeacherSubjects, user?.teacher?.id]);

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-text-primary mb-2">
              Loading Subjects
            </h2>
            <p className="text-text-secondary">
              Please wait while we fetch your assigned subjects...
            </p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center max-w-md">
            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-red-500/10 flex items-center justify-center">
              <AlertCircle className="w-12 h-12 text-red-500" />
            </div>
            <h2 className="text-xl font-semibold text-text-primary mb-2">
              Error Loading Subjects
            </h2>
            <p className="text-text-secondary mb-6">{error}</p>
            <button
              onClick={() => fetchTeacherSubjects(user?.teacher?.id ||"")}
              className="px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary-hover transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!teacherSubjects || teacherSubjects.length === 0) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center max-w-md">
            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-surface-secondary flex items-center justify-center">
              <BookOpen className="w-12 h-12 text-text-secondary" />
            </div>
            <h2 className="text-xl font-semibold text-text-primary mb-2">
              No Subjects Assigned
            </h2>
            <p className="text-text-secondary">
              You haven't been assigned any subjects yet. Please contact your administrator.
            </p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6 p-4 md:p-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-text-primary">
            My Subjects
          </h1>
          <p className="text-text-secondary mt-1">
            Subjects assigned to you for teaching
          </p>
        </div>

        {/* Subjects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teacherSubjects.map((assignment, index) => (
            <motion.div
              key={assignment.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-surface rounded-2xl border border-border hover:shadow-lg transition-all overflow-hidden group"
            >
              <div className="p-6">
                {/* Subject Header */}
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
                  <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                    assignment.status === 'ACTIVE'
                      ? 'bg-green-500/10 text-green-500'
                      : 'bg-red-500/10 text-red-500'
                  }`}>
                    {assignment.status}
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-2">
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

                {/* Footer */}
                <div className="mt-4 pt-4 border-t border-border">
                  <p className="text-xs text-text-secondary">
                    Assigned on: {new Date(assignment.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      
      </div>
    </MainLayout>
  );
};

export default TeacherSubjects;