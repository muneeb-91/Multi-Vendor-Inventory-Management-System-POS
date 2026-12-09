import { joi } from "../config/joi.js";

export const addSupplierSchema = joi.object({
  companyName: joi.string().trim().required(),
  companyEmail: joi.string().email().trim().allow("", null).optional(),
  contactPerson: joi.string().trim().required(),
  phone: joi.string().trim().required(),
  address: joi.string().trim().required(),
  status: joi.string().trim().valid("active", "inactive"),
});
