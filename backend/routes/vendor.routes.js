import { Router } from "express";
const router = Router();

// controller imports
import { getVendorRequests, updateVendorStatus, getVendorProfile, updateVendorProfile, changeVendorPassword } from "../controllers/vendor.controller.js";

// middleware imports
import { verifyToken } from "../middlewares/verifyToken.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";

// routes
router.get(
    "/requests",
    verifyToken,
    authorizeRoles("admin"),
    getVendorRequests
);

// vendor's own profile / settings
router.get(
  "/me",
  verifyToken,
  authorizeRoles("vendor"),
  getVendorProfile
);

router.patch(
  "/me",
  verifyToken,
  authorizeRoles("vendor"),
  updateVendorProfile
);

router.patch(
  "/change-password",
  verifyToken,
  authorizeRoles("vendor"),
  changeVendorPassword
);

router.patch(
  "/:id/status",
  verifyToken,
  authorizeRoles("admin"),
  updateVendorStatus
);

export default router;