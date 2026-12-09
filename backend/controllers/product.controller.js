import Product from "../models/product.model.js";
import Category from "../models/category.model.js";
import Supplier from "../models/supplier.model.js";

export const addProduct = async (req, res) => {
  const {
    name,
    sku,
    categoryId,
    supplierId,
    stock,
    sellingPrice,
    purchasePrice,
    purchaseDate,
  } = req.body;

  // SKU duplicate check (only when SKU provided)
  const normalizedSku = sku?.trim();
  if (normalizedSku) {
    const existingProduct = await Product.findOne({
      sku: normalizedSku.toUpperCase(),
      vendorId: req.user.vendorId,
    });
    if (existingProduct) throw "SKU already exists.";
  }

  // making sure category and supplier exist and active
  const [category, supplier] = await Promise.all([
    Category.findOne({
      _id: categoryId,
      vendorId: req.user.vendorId,
      status: "active",
    }),
    Supplier.findOne({
      _id: supplierId,
      vendorId: req.user.vendorId,
      status: "active",
    }),
  ]);
  if (!category) throw "Category not found or inactive.";
  if (!supplier) throw "Supplier not found or inactive.";

  const product = await Product.create({
    vendorId: req.user.vendorId,
    name,
    sku: normalizedSku ? normalizedSku.toUpperCase() : "",
    categoryId,
    supplierId,
    stock,
    sellingPrice,
    purchasePrice,
    purchaseDate,
  });

  res.status(201).json({
    success: true,
    message: "Product added successfully.",
    product,
  });
};

export const getProducts = async (req, res) => {
  const products = await Product.find({
    vendorId: req.user.vendorId,
  })
    .populate("categoryId", "categoryName")
    .populate("supplierId", "supplierName")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    products,
  });
};

export const getProductById = async (req, res) => {
  const { id } = req.params;
  const product = await Product.findOne({
    _id: id,
    vendorId: req.user.vendorId,
  })
    .populate("categoryId", "categoryName")
    .populate("supplierId", "supplierName phone email address");

  if (!product) throw "Product not found.";

  res.status(200).json({
    success: true,
    product,
  });
};

export const updateProduct = async (req, res) => {
  const { id } = req.params;

  const product = await Product.findOne({
    _id: id,
    vendorId: req.user.vendorId,
  });
  if (!product) throw "Product not found.";

  const {
    name,
    sku,
    categoryId,
    supplierId,
    stock,
    sellingPrice,
    purchasePrice,
    purchaseDate,
    status,
  } = req.body;

  if (sku !== undefined) {
    const normalizedSku = sku?.trim();
    if (normalizedSku) {
      const duplicate = await Product.findOne({
        _id: { $ne: id },
        vendorId: req.user.vendorId,
        sku: normalizedSku.toUpperCase(),
      });
      if (duplicate) throw "SKU already exists.";
      product.sku = normalizedSku.toUpperCase();
    } else {
      product.sku = "";
    }
  }

  if (categoryId !== undefined) {
    const category = await Category.findOne({
      _id: categoryId,
      vendorId: req.user.vendorId,
      status: "active",
    });
    if (!category) throw "Category not found or inactive.";
    product.categoryId = categoryId;
  }

  if (supplierId !== undefined) {
    const supplier = await Supplier.findOne({
      _id: supplierId,
      vendorId: req.user.vendorId,
      status: "active",
    });
    if (!supplier) throw "Supplier not found or inactive.";
    product.supplierId = supplierId;
  }

  if (name !== undefined) product.name = name;
  if (stock !== undefined) product.stock = stock;
  if (sellingPrice !== undefined) product.sellingPrice = sellingPrice;
  if (purchasePrice !== undefined) product.purchasePrice = purchasePrice;
  if (purchaseDate !== undefined) product.purchaseDate = purchaseDate;
  if (status !== undefined) product.status = status;

  await product.save();

  const populated = await Product.findById(product._id)
    .populate("categoryId", "categoryName")
    .populate("supplierId", "supplierName phone email address");

  res.status(200).json({
    success: true,
    message: "Product updated successfully.",
    product: populated,
  });
};

export const deleteProduct = async (req, res) => {
  const { id } = req.params;

  const product = await Product.findOneAndDelete({
    _id: id,
    vendorId: req.user.vendorId,
  });

  if (!product) throw "Product not found.";

  res.status(200).json({
    success: true,
    message: "Product deleted successfully.",
  });
};
