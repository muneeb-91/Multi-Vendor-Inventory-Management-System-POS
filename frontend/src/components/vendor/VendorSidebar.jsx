import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Store,
  LifeBuoy,
  LogOut,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { vendorNavItems } from "../../data";
import { logoutRequest } from "../../features/auth/authAPI";
import { logout } from "../../features/auth/authSlice.js";

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "U";
  return parts.slice(0, 2).map((p) => p[0].toUpperCase()).join("");
};

const VendorSidebar = () => {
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
      console.log(error);
      toast.error("Logout failed.");
    }
  };
  return (
  <aside className="w-60 sticky overflow-y-auto min-h-screen bg-primary flex flex-col shrink-0">
    {/* Brand */}
    <div className="px-6 py-5 border-b border-white/10">
      <Link to={`/`} className="flex items-center gap-2 mb-1">
        <Store className="text-secondary size-5" />
        <h1 className="text-white text-xl font-bold tracking-tight">Stock<span className="text-secondary">Flow</span></h1>
      </Link>
      <p className="text-gray-400 text-xl">Vendor Pannel</p>
    </div>

    {/* Create Order CTA */}
    <div className="px-3 pt-4">
      <NavLink
        to="/vendor/create-order"
        className="flex items-center justify-center gap-2 w-full border border-secondary hover:bg-white hover:text-primary text-white text-sm font-semibold py-2.5 rounded-lg transition-colors duration-300 cursor-pointer"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path d="M12 5v14M5 12h14"/>
        </svg>
        Create Order
      </NavLink>
    </div>

    {/* Nav */}
    <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
      {vendorNavItems.map(({ label, icon: Icon, to }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/vendor"}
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

    {/* User profile block */}
    <div className="px-4 py-3 border-t border-white/10">
      <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors">
        <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
          <span className="text-white text-xs font-bold">{getInitials(user?.name)}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white text-xs font-semibold truncate">{user?.name || "Vendor"}</p>
          <p className="text-gray-400 text-[10px] truncate capitalize">{user?.role || "vendor"}</p>
        </div>
      </div>
      <div className="mt-2 space-y-0.5">
          <button
            type="button"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium w-full text-gray-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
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
    </div>
  </aside>
);
};

export default VendorSidebar;
