import { useAuth } from "./isAuth";
import { Navigate, Outlet } from "react-router-dom";
const ProtectedRoute = () => {
  const isAuthorized = useAuth();
  if (isAuthorized === null) return <p>Loading...</p>; // wait for verification

  return isAuthorized ? <Outlet /> : <Navigate to="/" replace />;
};

export default ProtectedRoute;