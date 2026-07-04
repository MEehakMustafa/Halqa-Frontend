import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

export default function ProtectedRoute({ children }) {
  const token = useAuthStore((s) => s.token);
  const loadUser = useAuthStore((s) => s.loadUser);

  useEffect(() => {
    if (token) loadUser();
  }, [token, loadUser]);

  if (!token) return <Navigate to="/login" replace />;
  return children;
}
