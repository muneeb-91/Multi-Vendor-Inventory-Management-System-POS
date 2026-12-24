import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/guards/protectedRoutes.jsx";
import PublicRoute from './components/guards/publicRoute.jsx';
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { useEffect } from "react";
import { checkAuthRequest } from "./features/auth/authAPI";
import { checkAuthSuccess, checkAuthFailure } from "./features/auth/authSlice.js";
import Loader from "./components/shared/Loader.jsx";

// Login and Vendor Register Imports
import Login from "./pages/auth/Login.jsx";
import VendorRegister from "./pages/auth/VendorRegister.jsx";

// Layout Imports
import AdminLayout from "./layouts/AdminLayout";
import VendorLayout from "./layouts/VendorLayout";
import ManagerLayout from "./layouts/ManagerLayout";
import HomeLayout from "./layouts/HomeLayout";

// Home Pages Import
import Home from "./pages/home/Home";
import Solutions from "./pages/home/Solutions";
import Pricing from "./pages/home/Pricing";
import AccountStatus from "./pages/home/AccountStatus";

// Admin pages imports
import SuperAdminDashboard from "./pages/admin/SuperAdminDashboard";
import VendorRequests from "./pages/admin/VendorRequests";
import OrdersManagement from "./pages/admin/OrdersManagement";
import VendorsDirectory from "./pages/admin/VendorsDirectory";
import VendorDetails from "./pages/admin/VendorDetails";
import SystemAnalytics from "./pages/admin/SystemAnalytics";
import SystemSettings from "./pages/admin/SystemSettings";

// Vendor pages imports
import VendorDashboard from "./pages/vendor/VendorDashboard";
import ManageProducts from "./pages/vendor/ManageProducts";
import Categories from "./pages/vendor/Categories";
import AddNewProduct from "./pages/vendor/AddNewProduct";
import ManageTeam from "./pages/vendor/ManageTeam";
import VendorSettings from "./pages/vendor/VendorSettings";
import Suppliers from "./pages/vendor/Suppliers";

// Manager pages imports
import ManagerDashboard from "./pages/manager/ManagerDashboard";
import ManagerManageProducts from "./pages/manager/ManagerManageProducts";
import ManagerStockAlerts from "./pages/manager/ManagerStockAlerts.jsx";
import ManagerMyActivity from "./pages/manager/ManagerMyActivity.jsx";
import ManagerCategories from "./pages/manager/ManagerCategories.jsx";
import ManagerSuppliers from "./pages/manager/ManagerSuppliers.jsx";
import AddCategory from "./pages/vendor/AddCategory.jsx";
import AddSupplier from "./pages/vendor/AddSupplier.jsx";
import AddManager from "./pages/vendor/AddManager.jsx";
import EditProduct from "./pages/vendor/EditProduct.jsx";
import Reports from "./pages/vendor/Reports.jsx";
import Purchases from "./pages/vendor/Purchases.jsx";
import AddPurchase from "./pages/vendor/AddPurchase.jsx";
import Expenses from "./pages/vendor/Expenses.jsx";

// Shared
import OrdersHistory from "./pages/shared/OrdersHistory.jsx";
import ProductDetails from "./pages/shared/ProductDetails.jsx";
import OrderReceipt from "./pages/shared/OrderReceipt.jsx";
import CreateOrder from "./pages/shared/CreateOrder.jsx";

function App() {
  const { checkingAuth, isAuthenticated } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await checkAuthRequest();

        dispatch(
          checkAuthSuccess({
            user: res.user,
          }),
        );
      } catch (error) {
        dispatch(checkAuthFailure());
        console.log(error);
      }
    };

    checkAuth();
  }, []);

  if (checkingAuth && !isAuthenticated) {
    return <Loader className={`h-screen`} />;
  }

  return (
    <div className="border-box">
      <Routes>
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        <Route
          path="/vendor-register"
          element={
            <PublicRoute>
              <VendorRegister />
            </PublicRoute>
          }
        />

        <Route path="/" element={<HomeLayout />}>
          <Route index element={<Home />} />
          <Route path="solutions" element={<Solutions />} />
          <Route path="pricing" element={<Pricing />} />
          <Route path="account-status" element={<AccountStatus />} />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<SuperAdminDashboard />} />
          <Route path="vendors" element={<VendorsDirectory />} />
          <Route path="vendors/:id" element={<VendorDetails />} />
          <Route path="vendor-requests" element={<VendorRequests />} />
          <Route path="orders" element={<OrdersManagement />} />
          <Route path="reports" element={<SystemAnalytics />} />
          <Route path="settings" element={<SystemSettings />} />
        </Route>

        <Route
          path="/vendor"
          element={
            <ProtectedRoute allowedRoles={["vendor"]}>
              <VendorLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<VendorDashboard />} />
          <Route path="categories">
            <Route index element={<Categories />} />
            <Route path="add" element={<AddCategory />} />
          </Route>
          <Route path="suppliers">
            <Route index element={<Suppliers />} />
            <Route path="add" element={<AddSupplier />} />
          </Route>
          <Route path="products">
            <Route index element={<ManageProducts />} />
            <Route path="add" element={<AddNewProduct />} />
            <Route path=":id/edit" element={<EditProduct />} />
            <Route path=":id" element={<ProductDetails />} />
          </Route>
          <Route path="orders" element={<OrdersHistory />} />
          <Route path="create-order" element={<CreateOrder />} />
          <Route path="purchases">
            <Route index element={<Purchases />} />
            <Route path="add" element={<AddPurchase />} />
          </Route>
          <Route path="reports" element={<Reports />} />
          <Route path="expenses" element={<Expenses />} />
          <Route path="managers">
            <Route index element={<ManageTeam />} />
            <Route path="add" element={<AddManager />} />
          </Route>
          <Route path="settings" element={<VendorSettings />} />
          <Route path="order-receipt" element={<OrderReceipt />} />
        </Route>

        <Route
          path="/manager"
          element={
            <ProtectedRoute allowedRoles={["manager"]}>
              <ManagerLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<ManagerDashboard />} />
          <Route path="products" element={<ManagerManageProducts />} />
          <Route path="products/:id" element={<ProductDetails />} />
          <Route path="categories" element={<ManagerCategories />} />
          <Route path="suppliers" element={<ManagerSuppliers />} />
          <Route path="stock-alerts" element={<ManagerStockAlerts />} />
          <Route path="orders" element={<OrdersHistory />} />
          <Route path="create-order" element={<CreateOrder />} />
          <Route path="order-receipt" element={<OrderReceipt />} />
          <Route path="my-activity" element={<ManagerMyActivity />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
