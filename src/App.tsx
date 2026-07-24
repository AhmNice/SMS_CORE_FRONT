import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from "react-router-dom";
import Layout from "./root/Layout";
import { Toaster } from "react-hot-toast";
import LoginPage from "./Pages/LoginPage";
import LandingPage from "./Pages/LandingPage";
import AboutUsPage from "./Pages/About";
import NotFoundPage from "./Pages/NotFound";
import ResetPasswordPage from "./Pages/PasswordReset";
import Dashboard from "./Pages/Dashboard";
import Protected from "./hooks/Protected";
import GuestRoute from "./hooks/GuestRoute";
import Session from "./Pages/Session";
import SessionTerms from "./Pages/SessionTerms";
import ClassLevels from "./Pages/ClassLevels";
import Subjects from "./Pages/Subjects";
import ClassArms from "./Pages/ClassArms";
import Student from "./Pages/Student";
import Teachers from "./Pages/Teachers";
import TeacherProfile from "./Pages/TeacherProfile";
import StudentEnrollment from "./Pages/StudentEnrollment";
import StudentDetails from "./Pages/StudentDetails";
import Promotion from "./Pages/Promotion";
import TeacherAssignment from "./Pages/TeacherAssignment";
import Unauthorized from "./Pages/Unauthorized";
import ResultPage from "./Pages/ResultPage";
import TeacherSubjects from "./Pages/TeacherSubjects";
import ResultEntry from "./Pages/ResultEntry";
import SubmittedSubjectResults from "./Pages/SubmittedSubjectResults";
import ResultDetails from "./Pages/ResultDetails";
import SubmittedResults from "./Pages/TeacherManageResult";
import BoardSheet from "./Pages/BoardSheet";
import ManageResult from "./Pages/ManageResult";
import GenerateTermResult from "./Pages/GenerateTermResult";
import ResultApprove from "./Pages/ResultApprove";
import TermResultDetails from "./Pages/TermResultDetails";
import ResultPin from "./Pages/ResultPins";
import GenerateResultPin from "./Pages/GenerateResultPins";
import ResultPinView from "./Pages/ResultPinView";
import ViewPinDetails from "./components/modal/ViewPinDetails";
import ResultChecker from "./Pages/ResultChecker";
import ResultPublish from "./Pages/ResultPublish";
import SchoolProfile from "./Pages/SchoolProfile";
import ComingSoon from "./Pages/ComingSoon";


function App() {
  const router = createBrowserRouter(
    createRoutesFromElements(
      <Route path="/" element={<Layout />}>
        {/* Public Routes */}
        <Route index element={<LandingPage />} />
        <Route path="home" element={<LandingPage />} />
        <Route path="about" element={<AboutUsPage />} />

        {/* Guest Only Routes */}
        <Route
          path="auth/login"
          element={
            <GuestRoute>
              <LoginPage />
            </GuestRoute>
          }
        />
        <Route path="auth/reset-password" element={<ResetPasswordPage />} />
        <Route path="result-checker" element={<ResultChecker />} />
        {/* Protected Admin Routes Wrapper Admins*/}
        <Route path="admin" element={<Protected  requiredRole={["ADMIN"]}/>}>

          <Route path="dashboard" element={<Dashboard />} />

          {/* Academic Management */}
          <Route path="academic/sessions" element={<Session />} />
          <Route path="academic/class-levels" element={<ClassLevels />} />
          <Route path="academic/class-arms" element={<ClassArms />} />
          <Route path="academic/terms" element={<SessionTerms />} />
          <Route path="academic/subjects" element={<Subjects />} />

          {/* Student Management (Static routes fixed above dynamic :id) */}
          <Route path="students" element={<Student />} />
          <Route path="student/promotion" element={<Promotion />} />
          <Route path="students/enroll" element={<StudentEnrollment />} />
          <Route path="student/profile/:id" element={<StudentDetails />} />

          {/* Teacher Management */}
          <Route path="teachers" element={<Teachers />} />
          <Route path="teachers/:teacherId" element={<TeacherProfile />} />
          <Route path="teacher-assignments" element={<TeacherAssignment />} />

          {/* Result Management */}
          <Route path="results" element={<ManageResult />} />
          <Route path="results/manage" element={<SubmittedSubjectResults />} />
          <Route path="results/generate" element={<GenerateTermResult />} />
          <Route path="results-approve" element={<ResultApprove />} />
          <Route path="results/term/:batchId" element={<TermResultDetails />} />
          <Route path="results/details/:submissionId" element={<ResultDetails />} />
          <Route path="results-broadsheets" element={<BoardSheet />} />
          <Route path="result-pins" element={<ResultPin />} />
          <Route path="result-pins-generate" element={<GenerateResultPin />} />
          <Route path="result-pins-view" element={<ResultPinView />} />
          <Route path="results/publish" element={<ResultPublish />} />

          {/* settings school Profile */}
          <Route path="settings/school-profile" element={<SchoolProfile />} />

          {/* FEES */}
          <Route path="fees/structure" element={<ComingSoon/>} />
          <Route path="fees/payments" element={<ComingSoon/>} />
          <Route path="fees/outstanding" element={<ComingSoon/>} />
        </Route>

        {/* Protected Routes Wrapper for Teachers */}
        <Route path="teacher" element={<Protected requiredRole={["TEACHER"]} />}>
          <Route path="dashboard" element={<Dashboard />} />
          {/* Teacher-specific routes can be added here */}
          <Route path="subjects" element={<TeacherSubjects />} />
          <Route path="results" element={<ResultPage />} />
          <Route path="results/entry/:subjectId" element={<ResultEntry />} />
          <Route path="results-submitted" element={<SubmittedResults />} />
        </Route>

        {/* Catch-All Fallback */}
        <Route path="*" element={<NotFoundPage />} />
        <Route path="unauthorized" element={<Unauthorized />} /> {/* Unauthorized Access Page */}
      </Route>,
    ),
  );

  return (
    <>
      <RouterProvider router={router} />
      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={8}
        toastOptions={{
          duration: 4000,
          style: {
            background: "var(--color-surface)",
            color: "var(--color-text-primary)",
            border: "1px solid var(--color-border)",
            borderRadius: "12px",
            padding: "12px 16px",
            fontSize: "14px",
            fontWeight: "500",
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: "#10b981",
              secondary: "#ffffff",
            },
            style: {
              background: "var(--color-surface)",
              color: "var(--color-text-primary)",
              borderLeft: "4px solid #10b981",
            },
          },
          error: {
            duration: 5000,
            iconTheme: {
              primary: "#ef4444",
              secondary: "#ffffff",
            },
            style: {
              background: "var(--color-surface)",
              color: "var(--color-text-primary)",
              borderLeft: "4px solid #ef4444",
            },
          },
          loading: {
            duration: Infinity,
            style: {
              background: "var(--color-surface)",
              color: "var(--color-text-primary)",
            },
          },
        }}
      />
    </>
  );
}

export default App;