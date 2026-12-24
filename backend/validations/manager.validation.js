import { joi } from "../config/joi.js";

const managerSchema = {
  name: joi.string().trim().max(50),
  phone: joi.string().trim().max(15),
  email: joi.string().email().trim(),
};

export const addManagerSchema = joi.object({
  name: managerSchema.name.required(),
  phone: managerSchema.phone.required(),
  email: managerSchema.email.required(),
  password: joi.string().min(8).max(64).required(),
  confirm_password: joi.string().valid(joi.ref("password")).required(),
  status: joi.string().valid("active", "suspended").default("active"),
});

export const updateManagerSchema = joi.object({
  ...managerSchema,
}).min(1);

export const revealManagerPasswordSchema = joi.object({
  vendorPassword: joi.string().required(),
});

export const resetManagerPasswordSchema = joi.object({
  vendorPassword: joi.string().required(),
  newPassword: joi.string().min(8).max(64).required(),
  confirmPassword: joi.string().valid(joi.ref("newPassword")).required(),
});
