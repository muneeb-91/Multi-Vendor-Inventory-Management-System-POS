import express from "express";
import { createExpense, getExpenses } from "../controllers/expense.controller.js";
import { verifyToken } from "../middlewares/verifyToken.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";
import { validate } from "../middlewares/validate.js";
import { createExpenseSchema } from "../validations/expense.validation.js";

const router = express.Router();

router.post(
  "/expenses",
  verifyToken,
  authorizeRoles("vendor"),
  validate(createExpenseSchema),
  createExpense,
);

router.get(
  "/expenses",
  verifyToken,
  authorizeRoles("vendor"),
  getExpenses,
);

export default router;
