import { Link, Outlet, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../api/axios";

export default function DashboardLayout() {
  const { org, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="min-h-screen">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/dashboard" className="text-lg font-bold text-indigo-600">EventHub</Link>
          <div className="flex items-center gap-3">
            <Link to="/dashboard/events/new" className="btn btn-primary hidden sm:inline-flex">+ New event</Link>
            <div className="flex items-center gap-2">
              {org.logo ? (
                <img src={org.logo} alt="" className="h-8 w-8 rounded-full object-cover" />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
                  {org.name[0]?.toUpperCase()}
                </div>
              )}
              <span className="hidden max-w-[10rem] truncate text-sm font-medium md:block">{org.name}</span>
            </div>
            <button className="btn btn-outline" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}