import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/ui/Loader";

export default function GuestRoute() {
  const { org, loading } = useAuth();
  if (loading) return <Loader full />;
  return org ? <Navigate to="/dashboard" replace /> : <Outlet />;
}