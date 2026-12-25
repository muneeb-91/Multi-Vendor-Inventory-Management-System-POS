import { Link, NavLink, useNavigate } from "react-router-dom";
import { Store, LifeBuoy, LogOut } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { adminNavItems } from "../../data";
import { logoutRequest } from "../../features/auth/authAPI";
import { logout } from "../../features/auth/authSlice.js";

const getInitials = (name = "", email = "") => {
  const src = name?.trim() || email?.split("@")[0] || "Admin";
  const parts = src.split(/[\s._-]+/).filter(Boolean);
  return parts.slice(0, 2).map((p) => p[0].toUpperCase()).join("") || "AD";
};

const Sidebar = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logoutRequest();
      dispatch(logout());
      toast.success("Logged out successfully.");
      navigate("/login");
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to log out.");
    }
  };

  return (
    <aside className="w-60 sticky overflow-y-auto min-h-screen bg-primary flex flex-col shrink-0 print:hidden">
      <div className="px-6 py-5 border-b border-white/10">
        <Link to={"/"} className="flex items-center gap-2 mb-1">
          <Store className="text-secondary size-5" />
          <h1 className="text-white text-xl font-bold tracking-tight">Stock<span className="text-secondary">Flow</span></h1>
        </Link>
        <p className="text-gray-400 text-xs">Admin Panel</p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {adminNavItems.map(({ label, icon: Icon, to }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/admin"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
                isActive
                  ? "bg-secondary text-white"
                  : "text-gray-400 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-3 border-t border-white/10">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
            <span className="text-white text-xs font-bold">{getInitials(user?.name, user?.email)}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-xs font-semibold truncate">{user?.name || "Administrator"}</p>
            <p className="text-gray-400 text-[10px] truncate">{user?.email || "admin"}</p>
          </div>
        </div>
        <button
          type="button"
          className="flex items-center gap-3 px-3 py-2 mt-2 rounded-lg text-sm font-medium w-full text-gray-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <LifeBuoy className="w-4 h-4 shrink-0" />
          Support
        </button>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium w-full text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
