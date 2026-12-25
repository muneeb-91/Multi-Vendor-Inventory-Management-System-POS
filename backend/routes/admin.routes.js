import express from "express";
import { getAdminDashboard, getAdminVendors, getAdminVendorDetails, getAdminOrders, getAdminAnalytics, changeAdminPassword } from "../controllers/admin.controller.js";
import { verifyToken } from "../middlewares/verifyToken.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";

const router = express.Router();

router.get("/dashboard", verifyToken, authorizeRoles("admin"), getAdminDashboard);
router.get("/vendors", verifyToken, authorizeRoles("admin"), getAdminVendors);
router.get("/vendors/:id", verifyToken, authorizeRoles("admin"), getAdminVendorDetails);
router.get("/orders", verifyToken, authorizeRoles("admin"), getAdminOrders);
router.get("/analytics", verifyToken, authorizeRoles("admin"), getAdminAnalytics);
router.patch("/change-password", verifyToken, authorizeRoles("admin"), changeAdminPassword);

export default router;
