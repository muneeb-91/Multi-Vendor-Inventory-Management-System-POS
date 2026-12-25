import { Bell, HelpCircle, Menu } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { ADMIN_NO_SEARCHBAR_ROUTES } from "../../data";

const TopNavbar = ({ onMenuToggle, searchValue = "", onSearchChange }) => {
  const { pathname } = useLocation();
  const { user } = useSelector((state) => state.auth);
  const showSearchBar = !ADMIN_NO_SEARCHBAR_ROUTES.includes(pathname) && !pathname.startsWith("/admin/vendors/");

  return (
    <header className="h-14 bg-white border-b border-gray-100 flex items-center px-4 gap-4 sticky top-0 z-10 print:hidden">
      <button
        onClick={onMenuToggle}
        className="lg:hidden p-1.5 rounded-md text-gray-500 hover:bg-gray-100 cursor-pointer"
      >
        <Menu className="w-5 h-5" />
      </button>

      {showSearchBar && <div className="flex-1 max-w-md">
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            value={searchValue}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-700 placeholder-gray-400 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all bg-gray-50"
          />
        </div>
      </div>}

      <div className="ml-auto flex items-center gap-3">
        <button className="relative p-2 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-green-500 rounded-full"></span>
        </button>
        <div className="p-2 rounded-lg text-gray-400">
          <HelpCircle className="w-5 h-5" />
        </div>
        <div className="w-px h-6 bg-gray-200"></div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <span className="text-white text-xs font-semibold">AD</span>
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-gray-700 leading-tight">Admin</p>
            <p className="text-[10px] text-gray-400 truncate max-w-[140px]">{user?.email || "System"}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopNavbar;
