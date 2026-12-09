import { useState } from "react";
import {
  ArrowLeft,
  UserCog,
  User,
  Phone,
  Mail,
  ToggleLeft,
  ToggleRight,
  Save,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import SupplierInputField from "../../components/vendor/SupplierInputField";
import PasswordField from "../../components/vendor/PasswordField";
import { validateManager } from "../../utils/validations";
import {
  addManagerStart,
  addManagerSuccess,
  addManagerFailure,
} from "../../features/manager/managerSlice";
import { addManagerRequest } from "../../features/manager/managerAPI";

const AddManager = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { addManagerLoading } = useSelector((state) => state.managers);

  const [errors, setErrors] = useState({});
  const [show, setShow] = useState({
    password: false,
    confirm_password: false,
  });
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    confirm_password: "",
    status: "active",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const toggleShow = (key) =>
    setShow((prev) => ({ ...prev, [key]: !prev[key] }));

  const toggleStatus = () =>
    setFormData((prev) => ({
      ...prev,
      status: prev.status === "active" ? "suspended" : "active",
    }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateManager(formData);
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});

    try {
      dispatch(addManagerStart());
      const res = await addManagerRequest({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        password: formData.password,
        confirm_password: formData.confirm_password,
        status: formData.status,
      });
      dispatch(addManagerSuccess(res.manager));
      toast.success(res.message || "Manager added successfully.");
      navigate("/vendor/managers");
    } catch (error) {
      dispatch(addManagerFailure());
      toast.error(error.response?.data?.error || "Something went wrong.");
    }
  };

  return (
    <div className="space-y-5">
      {/* Back */}
      <Link
        to="/vendor/managers"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Managers
      </Link>

      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-bold text-primary">Add Manager</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Create a manager account that can operate your shop portal.
        </p>
      </div>

      {/* Card */}
      <div className="bg-white border border-gray-100 rounded-xl p-6">
        {/* ── Manager Information ── */}
        <section>
          <div className="flex items-center gap-2 mb-5">
            <UserCog className="w-4 h-4 text-secondary" />
            <h2 className="text-base font-semibold text-primary">
              Manager Information
            </h2>
          </div>

          <div className="space-y-4">
            <SupplierInputField
              label="Manager Name"
              name="name"
              placeholder="e.g. John Smith"
              icon={User}
              required
              value={formData.name}
              onChange={handleChange}
              error={errors.name}
              maxLength={50}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SupplierInputField
                label="Phone Number"
                name="phone"
                placeholder="+1 (555) 000-0000"
                icon={Phone}
                required
                value={formData.phone}
                onChange={handleChange}
                error={errors.phone}
                maxLength={15}
              />
              <SupplierInputField
                label="Email Address"
                name="email"
                type="email"
                placeholder="manager@shop.com"
                icon={Mail}
                required
                value={formData.email}
                onChange={handleChange}
                error={errors.email}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <PasswordField
                  label="Password"
                  name="password"
                  hint="Minimum 8 characters."
                  form={formData}
                  show={show}
                  handleChange={handleChange}
                  toggleShow={toggleShow}
                />
                {errors.password && (
                  <p className="text-xs text-red-500 mt-1">{errors.password}</p>
                )}
              </div>
              <div>
                <PasswordField
                  label="Confirm Password"
                  name="confirm_password"
                  form={formData}
                  show={show}
                  handleChange={handleChange}
                  toggleShow={toggleShow}
                />
                {errors.confirm_password && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.confirm_password}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        <hr className="border-gray-100 my-6" />

        {/* ── Status ── */}
        <section>
          <div className="flex items-center gap-2 mb-5">
            {formData.status === "active" ? (
              <ToggleRight className="w-4 h-4 text-secondary" />
            ) : (
              <ToggleLeft className="w-4 h-4 text-gray-400" />
            )}
            <h2 className="text-base font-semibold text-primary">Status</h2>
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl border border-gray-100 bg-gray-50">
            <div>
              <p className="text-sm font-medium text-primary">Manager Status</p>
              <p className="text-xs text-gray-400 mt-0.5">
                {formData.status === "active"
                  ? "This manager can log in and access the manager portal."
                  : "This manager is suspended and cannot access the portal."}
              </p>
            </div>
            <button
              type="button"
              onClick={toggleStatus}
              className={`relative w-11 h-6 rounded-full transition-colors duration-200 cursor-pointer shrink-0 ${
                formData.status === "active" ? "bg-secondary" : "bg-gray-300"
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                  formData.status === "active"
                    ? "translate-x-5"
                    : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <span className="text-xs text-gray-400">Preview:</span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                formData.status === "active"
                  ? "bg-green-50 text-green-700 border-green-200"
                  : "bg-gray-50 text-gray-500 border-gray-200"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  formData.status === "active" ? "bg-green-500" : "bg-gray-400"
                }`}
              />
              {formData.status === "active" ? "Active" : "Suspended"}
            </span>
          </div>
        </section>

        <hr className="border-gray-100 my-6" />

        {/* ── Actions ── */}
        <div className="flex items-center justify-end gap-3">
          <Link
            to="/vendor/managers"
            className="px-4 py-2 border border-gray-200 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Cancel
          </Link>
          <button
            type="button"
            disabled={addManagerLoading}
            onClick={handleSubmit}
            className="flex items-center gap-2 px-5 py-2 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {addManagerLoading ? "Adding..." : "Add Manager"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddManager;
