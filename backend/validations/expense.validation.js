import { joi } from "../config/joi.js";

export const createExpenseSchema = joi.object({
  expenseType: joi
    .string()
    .valid("general", "rent", "utilities", "salaries", "transport", "packaging", "maintenance", "marketing", "others")
    .required(),
  amount: joi.number().min(0).required(),
  note: joi.string().trim().allow(""),
  date: joi.date(),
});
