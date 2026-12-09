import express from "express";
import { getVendorReports } from "../controllers/reports.controller.js";
import { verifyToken } from "../middlewares/verifyToken.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";

const router = express.Router();

router.get(
  "/vendor",
  verifyToken,
  authorizeRoles("vendor"),
  getVendorReports,
);

export default router;
