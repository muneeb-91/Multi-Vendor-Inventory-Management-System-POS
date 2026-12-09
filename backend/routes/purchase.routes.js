import express from "express";
import { createPurchase, getPurchases } from "../controllers/purchase.controller.js";
import { verifyToken } from "../middlewares/verifyToken.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";
import { validate } from "../middlewares/validate.js";
import { createPurchaseSchema } from "../validations/purchase.validation.js";

const router = express.Router();

router.post(
  "/purchases",
  verifyToken,
  authorizeRoles("vendor"),
  validate(createPurchaseSchema),
  createPurchase,
);

router.get(
  "/purchases",
  verifyToken,
  authorizeRoles("vendor"),
  getPurchases,
);

export default router;
