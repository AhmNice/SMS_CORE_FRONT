import React from "react";
import { Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

const Unauthorized = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const handleBackToDashboard = () => {
    if (user?.role === "ADMIN") {
      navigate("/admin/dashboard");
    } else if (user?.role === "TEACHER") {
      navigate("/teacher/dashboard");
    } else if (!user) {
      navigate("/home");
    } else if (user?.role === "STUDENT") {
      navigate("/student/dashboard");
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/10 flex items-center justify-center">
          <Lock className="w-8 h-8 text-red-500" />
        </div>
        <h1 className="text-4xl font-bold text-text-primary mb-2">401</h1>
        <p className="text-text-secondary mb-6">Unauthorized Access</p>
        <button
          onClick={handleBackToDashboard}
          className="px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary-hover transition-colors"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
};

export default Unauthorized;
