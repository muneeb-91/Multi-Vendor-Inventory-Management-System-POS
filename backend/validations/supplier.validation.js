import { joi } from "../config/joi.js";

export const addSupplierSchema = joi.object({
  supplierName: joi.string().trim().required(),
  phone: joi.string().trim().required(),
  email: joi.string().email().trim().allow("", null).optional(),
  address: joi.string().trim().required(),
  status: joi.string().trim().valid("active", "inactive"),
});
