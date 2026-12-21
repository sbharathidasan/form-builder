import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  // Temporary flag until auth state exists
  const isAuthenticated = true;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;