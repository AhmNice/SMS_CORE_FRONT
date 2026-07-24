import { Navigate, useLocation, Outlet } from "react-router-dom"; // 👈 Add Outlet here
import { useAuthStore } from "../store/authStore";

type ProtectedProps = {
  children?: React.ReactNode;
  requiredRole?: string | string[];
};

const Protected = ({ children, requiredRole }: ProtectedProps) => {
  const { user, authLoading, authenticated } = useAuthStore();
  const location = useLocation();

  if (authLoading) {
    return <div>Loading...</div>;
  }

    sessionStorage.setItem("redirect_to", location.pathname + location.search);

  if (!user && !authenticated) {
    return (
      <Navigate
        to="/auth/login"
        replace
        state={{
          from: location,
          message: "Please sign in to access this page",
        }}
      />
    );
  }

  if (requiredRole) {
    const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    const accountRole = user?.role;

    if (!accountRole || !roles.includes(accountRole)) {
      return <Navigate to="/unauthorized" replace state={{ from: location }} />;
    }
  }

  {/* 👇 If children props exist, render them, otherwise render the nested matching Route via Outlet */}
  return children ? <>{children}</> : <Outlet />;
};

export default Protected;