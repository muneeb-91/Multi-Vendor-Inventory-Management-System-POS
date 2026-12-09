import { toast } from "react-toastify";

export const validateLoginForm = ({ email, password }) => {
  if (!email.trim()) {
    toast.error("Email is required.");
    return false;
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    toast.error("Please enter a valid email address.");
    return false;
  }
  if (!password.trim()) {
    toast.error("Password is required.");
    return false;
  }
  if (password.length < 6) {
    toast.error("Password must be at least 6 characters long.");
    return false;
  }
  return true;
};

export const validateSupplier = (formData) => {
  const e = {};
  const companyName = (formData.companyName || "").trim();
  const companyEmail = (formData.companyEmail || "").trim();
  const contactPerson = (formData.contactPerson || "").trim();
  const phone = (formData.phone || "").trim();
  const address = (formData.address || "").trim();

  if (!companyName) e.companyName = "Company name is required.";
  else if (companyName.length < 2) e.companyName = "Must be at least 2 characters.";
  else if (companyName.length > 60) e.companyName = "Must be 60 characters or less.";

  if (!contactPerson) e.contactPerson = "Contact person is required.";
  else if (contactPerson.length < 2) e.contactPerson = "Must be at least 2 characters.";
  else if (contactPerson.length > 50) e.contactPerson = "Must be 50 characters or less.";

  if (!phone) e.phone = "Phone number is required.";
  else if (phone.length < 11) e.phone = "Must be at least 11 digits.";
  else if (phone.length > 15) e.phone = "Must be 15 digits or less.";

  if (companyEmail && !/^\S+@\S+\.\S+$/.test(companyEmail)) e.companyEmail = "Enter a valid email address.";

  if (!address) e.address = "Address is required.";
  else if (address.length > 100) e.address = "Must be 100 characters or less.";
  return e;
};

export const validateCategory = (formData) => {
  const e = {};
  const name = formData.categoryName.trim();
  const desc = formData.description.trim();
  if (!name) e.categoryName = "Category name is required.";
  else if (name.length < 2) e.categoryName = "Must be at least 2 characters.";
  else if (name.length > 25) e.categoryName = "Must be 25 characters or less.";
  if (!desc) e.description = "Description is required.";
  else if (desc.length < 5) e.description = "Must be at least 5 characters.";
  else if (desc.length > 45) e.description = "Must be 45 characters or less.";
  return e;
};

export const validateEditCategory = (formData) => {
  const e = {};
  const name = formData.categoryName.trim();
  const desc = formData.description.trim();
  if (!name) e.categoryName = "Category name is required.";
  else if (name.length < 2) e.categoryName = "Must be at least 2 characters.";
  else if (name.length > 25) e.categoryName = "Must be 25 characters or less.";
  if (!desc) e.description = "Description is required.";
  else if (desc.length < 5) e.description = "Must be at least 5 characters.";
  else if (desc.length > 45) e.description = "Must be 45 characters or less.";
  return e;
};

export const validateEditSupplier = (formData) => {
  const e = {};
  const companyName = (formData.companyName || "").trim();
  const companyEmail = (formData.companyEmail || "").trim();
  const contactPerson = (formData.contactPerson || "").trim();
  const phone = (formData.phone || "").trim();
  const address = (formData.address || "").trim();

  if (!companyName) e.companyName = "Company name is required.";
  else if (companyName.length < 2) e.companyName = "Must be at least 2 characters.";
  else if (companyName.length > 60) e.companyName = "Must be 60 characters or less.";

  if (!contactPerson) e.contactPerson = "Contact person is required.";
  else if (contactPerson.length < 2) e.contactPerson = "Must be at least 2 characters.";
  else if (contactPerson.length > 50) e.contactPerson = "Must be 50 characters or less.";

  if (!phone) e.phone = "Phone number is required.";
  else if (phone.length < 11) e.phone = "Must be at least 11 digits.";
  else if (phone.length > 15) e.phone = "Must be 15 digits or less.";

  if (companyEmail && !/^\S+@\S+\.\S+$/.test(companyEmail)) e.companyEmail = "Enter a valid email address.";

  if (!address) e.address = "Address is required.";
  else if (address.length > 100) e.address = "Must be 100 characters or less.";
  return e;
};

export const validateManager = (formData) => {
  const e = {};
  const name = (formData.name || "").trim();
  const phone = (formData.phone || "").trim();
  const email = (formData.email || "").trim();
  const password = formData.password || "";
  const confirmPassword = formData.confirm_password || "";

  if (!name) e.name = "Manager name is required.";
  else if (name.length < 2) e.name = "Must be at least 2 characters.";
  else if (name.length > 50) e.name = "Must be 50 characters or less.";

  if (!phone) e.phone = "Phone number is required.";
  else if (phone.length < 11) e.phone = "Must be at least 11 digits.";
  else if (phone.length > 15) e.phone = "Must be 15 digits or less.";

  if (!email) e.email = "Email is required.";
  else if (!/^\S+@\S+\.\S+$/.test(email)) e.email = "Enter a valid email address.";

  if (!password) e.password = "Password is required.";
  else if (password.length < 8) e.password = "Must be at least 8 characters.";
  else if (password.length > 64) e.password = "Must be 64 characters or less.";

  if (!confirmPassword) e.confirm_password = "Please confirm the password.";
  else if (confirmPassword !== password) e.confirm_password = "Passwords do not match.";

  return e;
};

export const validateEditManager = (formData) => {
  const e = {};
  const name = (formData.name || "").trim();
  const phone = (formData.phone || "").trim();
  const email = (formData.email || "").trim();

  if (!name) e.name = "Manager name is required.";
  else if (name.length < 2) e.name = "Must be at least 2 characters.";
  else if (name.length > 50) e.name = "Must be 50 characters or less.";

  if (!phone) e.phone = "Phone number is required.";
  else if (phone.length < 11) e.phone = "Must be at least 11 digits.";
  else if (phone.length > 15) e.phone = "Must be 15 digits or less.";

  if (!email) e.email = "Email is required.";
  else if (!/^\S+@\S+\.\S+$/.test(email)) e.email = "Enter a valid email address.";

  return e;
};

export const validateProduct = (formData) => {
  const errors = {};
  if (!formData.name?.trim()) errors.name = "Product name is required.";
  else if (formData.name.trim().length < 2) errors.name = "Product name must be at least 2 characters.";
  else if (formData.name.trim().length > 50) errors.name = "Product name cannot exceed 50 characters.";

  if (formData.sku?.trim() && formData.sku.trim().length < 2) errors.sku = "SKU must be at least 2 characters.";
  if (!formData.categoryId) errors.categoryId = "Please select a category.";


  if (formData.stock === "" || formData.stock === null || formData.stock === undefined) errors.stock = "Stock quantity is required.";
  else if (Number(formData.stock) < 0) errors.stock = "Negative values are not allowed.";

  if (formData.purchasePrice === "" || formData.purchasePrice === null || formData.purchasePrice === undefined) errors.purchasePrice = "Purchase price is required.";
  else if (Number(formData.purchasePrice) < 0) errors.purchasePrice = "Negative values are not allowed.";

  if (formData.sellingPrice === "" || formData.sellingPrice === null || formData.sellingPrice === undefined) errors.sellingPrice = "Selling price is required.";
  else if (Number(formData.sellingPrice) < 0) errors.sellingPrice = "Negative values are not allowed.";

  if (!formData.purchaseDate) errors.purchaseDate = "Purchase date is required.";
  else {
    const today = new Date().toISOString().split("T")[0];
    if (formData.purchaseDate > today) errors.purchaseDate = "Purchase date cannot be in the future.";
  }
  return errors;
};
