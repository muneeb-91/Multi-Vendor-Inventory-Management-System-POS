import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import AdminSidebar from "../components/admin/AdminSidebar";
import TopNavbar from "../components/admin/AdminTopNavbar";

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchState, setSearchState] = useState({ pathname: "", value: "" });
  const location = useLocation();

  const globalSearch = searchState.pathname === location.pathname ? searchState.value : "";
  const setGlobalSearch = (value) => setSearchState({ pathname: location.pathname, value });

  return (
    <div className="flex min-h-screen bg-tertiary print:block print:min-h-0 print:bg-white">
      <>
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-20 lg:hidden print:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <div className="hidden no-scrollbar lg:block overflow-y-auto sticky top-0 h-screen print:hidden">
          <AdminSidebar />
        </div>
        <div
          onClick={() => setSidebarOpen(false)}
          className={`lg:hidden no-scrollbar overflow-y-auto h-screen fixed top-0 left-0 z-30 transition-transform duration-300 print:hidden ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <AdminSidebar />
        </div>
      </>

      <div className="flex-1 flex flex-col min-w-0">
        <TopNavbar onMenuToggle={() => setSidebarOpen((prev) => !prev)} searchValue={globalSearch} onSearchChange={setGlobalSearch} />
        <main className="flex-1 p-6 print:p-0">
          <Outlet context={{ globalSearch, setGlobalSearch }} />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
