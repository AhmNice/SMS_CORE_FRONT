import React from "react";
import MainLayout from "../Layout/MainLayout";
import { useAuthStore } from "../store/authStore";
import { useSubjectStore } from "../store/subjectStore";
import { useNavigate } from "react-router-dom";
import { Loader2, AlertCircle, FileText } from "lucide-react";
import toast from "react-hot-toast";
import SubjectCard from "../components/card/SubjectCard";


const ResultPage = () => {
  const { teacherSubjects, fetchTeacherSubjects } = useSubjectStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const loadSubjects = async () => {
      if (!user?.teacher?.id) {
        setError("No teacher profile found");
        return;
      }
      setIsLoading(true);
      setError(null);
      try {
        await fetchTeacherSubjects(user.teacher.id);
      } catch (err) {
        setError(
          (err as Error).message || "An error occurred while fetching subjects",
        );
        toast.error("Failed to load subjects");
      } finally {
        setIsLoading(false);
      }
    };

    loadSubjects();
  }, [user, fetchTeacherSubjects]);

  const onSubjectSelect = (subjectId: string, classArmId: string, subjectName: string, className: string,) => {
    navigate(`/teacher/results/entry/${subjectId}`, {
      state: { subjectId, classArmId, subjectName, className }
    });
  };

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
              onClick={() => window.location.reload()}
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
              <FileText className="w-12 h-12 text-text-secondary" />
            </div>
            <h2 className="text-xl font-semibold text-text-primary mb-2">
              No Subjects Assigned
            </h2>
            <p className="text-text-secondary">
              You haven't been assigned any subjects yet. Please contact your administrator to add results.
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
            Result Entry
          </h1>
          <p className="text-text-secondary mt-1">
            Select a subject and class to enter student results
          </p>
        </div>

        {/* Subjects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teacherSubjects.map((assignment, index) => (
            <SubjectCard
              key={assignment.id}
              assignment={assignment}
              index={index}
              onClick={onSubjectSelect}
            />
          ))}
        </div>


      </div>
    </MainLayout>
  );
};

export default ResultPage;