import { useEffect, useState } from "react";
import { ArrowLeft, Info, Package } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { validateProduct } from "../../utils/validations";
import { getAllCategoriesRequest } from "../../features/category/categoryAPI";
import { getAllSuppliersRequest } from "../../features/supplier/supplierAPI";
import { addProductRequest } from "../../features/product/productAPI";
import { addProductStart, addProductSuccess, addProductFailure } from "../../features/product/productSlice";

const AddNewProduct = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { addProductLoading } = useSelector((state) => state.products);
  const [errors, setErrors] = useState({});
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    categoryId: "",
    supplierId: "",
    stock: "",
    sellingPrice: "",
    purchasePrice: "",
    purchaseDate: "",
  });

  useEffect(() => {
    const load = async () => {
      try {
        const [catRes, supRes] = await Promise.all([
          getAllCategoriesRequest({ page: 1, limit: 100, search: "", status: "active" }),
          getAllSuppliersRequest({ page: 1, limit: 100, search: "", status: "active" }),
        ]);
        setCategories(catRes.categories || []);
        setSuppliers(supRes.suppliers || []);
      } catch (error) {
        toast.error(error.response?.data?.error || "Failed to load categories/suppliers.");
      }
    };
    load();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    if (["stock", "sellingPrice", "purchasePrice"].includes(name) && value !== "" && Number(value) < 0) {
      setErrors((prev) => ({ ...prev, [name]: "Negative values are not allowed." }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateProduct(formData);
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    try {
      dispatch(addProductStart());
      const payload = {
        name: formData.name.trim(),
        categoryId: formData.categoryId,
        supplierId: formData.supplierId,
        stock: Number(formData.stock),
        sellingPrice: Number(formData.sellingPrice),
        purchasePrice: Number(formData.purchasePrice),
        purchaseDate: formData.purchaseDate,
      };
      const sku = formData.sku.trim();
      if (sku) payload.sku = sku.toUpperCase();
      const res = await addProductRequest(payload);
      dispatch(addProductSuccess(res.product));
      toast.success(res.message || "Product added successfully.");
      navigate("/vendor/products");
    } catch (error) {
      dispatch(addProductFailure());
      toast.error(error.response?.data?.error || "Something went wrong.");
    }
  };

  const inputClass = (field) =>
    `w-full px-3 py-2.5 border rounded-lg text-sm text-primary placeholder-gray-400 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all ${
      errors[field] ? "border-red-300 bg-red-50" : "border-gray-200"
    }`;
  const labelClass = "block text-sm font-medium text-primary mb-1.5";

  return (
    <div className="space-y-5">
      <Link to="/vendor/products" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Inventory
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-primary">Add New Product</h1>
        <p className="text-sm text-gray-500 mt-0.5">Enter the details for the new inventory item.</p>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl p-6">
        <section>
          <div className="flex items-center gap-2 mb-5">
            <Info className="w-4 h-4 text-secondary" />
            <h2 className="text-base font-semibold text-primary">Basic Information</h2>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Product Name <span className="text-red-400">*</span></label>
                <input type="text" name="name" placeholder="e.g. Industrial Steel Widget" value={formData.name} onChange={handleChange} maxLength={50} className={inputClass("name")} />
                <div className="flex items-center justify-between mt-1">
                  {errors.name ? <p className="text-xs text-red-500">{errors.name}</p> : <span />}
                  <p className={`text-xs ml-auto ${formData.name.length > 45 ? "text-red-400" : "text-gray-400"}`}>{formData.name.length}/50</p>
                </div>
              </div>
              <div>
                <label className={labelClass}>SKU <span className="text-gray-400 font-normal">(optional)</span></label>
                <input type="text" name="sku" placeholder="e.g. PRD-001" value={formData.sku} onChange={handleChange} className={inputClass("sku")} />
                {errors.sku && <p className="text-xs text-red-500 mt-1">{errors.sku}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Category <span className="text-red-400">*</span></label>
                <select name="categoryId" value={formData.categoryId} onChange={handleChange} className={`${inputClass("categoryId")} text-gray-600 cursor-pointer`}>
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>{c.categoryName}</option>
                  ))}
                </select>
                {errors.categoryId && <p className="text-xs text-red-500 mt-1">{errors.categoryId}</p>}
              </div>
              <div>
                <label className={labelClass}>Supplier <span className="text-red-400">*</span></label>
                <select name="supplierId" value={formData.supplierId} onChange={handleChange} className={`${inputClass("supplierId")} text-gray-600 cursor-pointer`}>
                  <option value="">Select supplier</option>
                  {suppliers.map((s) => (
                    <option key={s._id} value={s._id}>{s.supplierName}</option>
                  ))}
                </select>
                {errors.supplierId && <p className="text-xs text-red-500 mt-1">{errors.supplierId}</p>}
              </div>
            </div>
          </div>
        </section>

        <hr className="border-gray-100 my-6" />

        <section>
          <div className="flex items-center gap-2 mb-5">
            <Package className="w-4 h-4 text-secondary" />
            <h2 className="text-base font-semibold text-primary">Inventory &amp; Pricing</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className={labelClass}>Stock Quantity <span className="text-red-400">*</span></label>
              <input type="number" name="stock" placeholder="0" value={formData.stock} onChange={handleChange} min="0" className={inputClass("stock")} />
              {errors.stock && <p className="text-xs text-red-500 mt-1">{errors.stock}</p>}
            </div>
            <div>
              <label className={labelClass}>Purchase Price <span className="text-red-400">*</span></label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">Rs</span>
                <input type="number" name="purchasePrice" placeholder="0.00" step="0.01" min="0" value={formData.purchasePrice} onChange={handleChange} className={`${inputClass("purchasePrice")} pl-9`} />
              </div>
              {errors.purchasePrice && <p className="text-xs text-red-500 mt-1">{errors.purchasePrice}</p>}
            </div>
            <div>
              <label className={labelClass}>Selling Price <span className="text-red-400">*</span></label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">Rs</span>
                <input type="number" name="sellingPrice" placeholder="0.00" step="0.01" min="0" value={formData.sellingPrice} onChange={handleChange} className={`${inputClass("sellingPrice")} pl-9`} />
              </div>
              {errors.sellingPrice && <p className="text-xs text-red-500 mt-1">{errors.sellingPrice}</p>}
            </div>
            <div>
              <label className={labelClass}>Purchase Date <span className="text-red-400">*</span></label>
              <input type="date" name="purchaseDate" value={formData.purchaseDate} onChange={handleChange} className={`${inputClass("purchaseDate")} text-gray-600`} />
              {errors.purchaseDate && <p className="text-xs text-red-500 mt-1">{errors.purchaseDate}</p>}
            </div>
          </div>
        </section>

        <hr className="border-gray-100 my-6" />

        <div className="flex items-center justify-end gap-3">
          <Link to="/vendor/products" className="px-4 py-2 border border-gray-200 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">Cancel</Link>
          <button type="button" disabled={addProductLoading} onClick={handleSubmit} className="flex items-center gap-2 px-5 py-2 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60">
            <Package className="w-4 h-4" />
            {addProductLoading ? "Saving..." : "Save Product"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddNewProduct;
