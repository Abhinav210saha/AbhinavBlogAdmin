import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading, logout } = useAuth();
  const [redirectToLogin, setRedirectToLogin] = useState(false);

  useEffect(() => {
    if (!loading && user && roles && !roles.includes(user.role)) {
      logout();
      setRedirectToLogin(true);
    }
  }, [loading, user, roles, logout]);

  if (loading) {
    return <div className="centered">Checking session...</div>;
  }

  if (redirectToLogin) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ message: "Your account does not have admin access. Please sign in with an allowed role." }}
      />
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <div className="centered">Redirecting to login...</div>;
  }

  return children;
};

export default ProtectedRoute;
