import express from "express";

// controller imports
import {
  addManager,
  getManagers,
  toggleManagerStatus,
  updateManager,
  deleteManager,
  verifyVendorPassword,
  revealManagerPassword,
  resetManagerPassword,
} from "../controllers/manager.controller.js";

// validation imports
import {
  addManagerSchema,
  updateManagerSchema,
  revealManagerPasswordSchema,
  resetManagerPasswordSchema,
} from "../validations/manager.validation.js";

// middleware imports
import { verifyToken } from "../middlewares/verifyToken.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";
import { validate } from "../middlewares/validate.js";

const router = express.Router();

router.post(
  "/managers",
  verifyToken,
  authorizeRoles("vendor"),
  validate(addManagerSchema),
  addManager,
);

router.get(
    "/managers", 
    verifyToken, 
    authorizeRoles("vendor"), 
    getManagers
);

router.patch(
  "/managers/:id",
  verifyToken,
  authorizeRoles("vendor"),
  validate(updateManagerSchema),
  updateManager,
);

router.patch(
  "/managers/:id/toggle-status",
  verifyToken,
  authorizeRoles("vendor"),
  toggleManagerStatus,
);

router.delete(
  "/managers/:id",
  verifyToken,
  authorizeRoles("vendor"),
  deleteManager,
);

router.post(
  "/managers/verify-vendor-password",
  verifyToken,
  authorizeRoles("vendor"),
  validate(revealManagerPasswordSchema),
  verifyVendorPassword,
);

router.post(
  "/managers/:id/reveal-password",
  verifyToken,
  authorizeRoles("vendor"),
  validate(revealManagerPasswordSchema),
  revealManagerPassword,
);

router.post(
  "/managers/:id/reset-password",
  verifyToken,
  authorizeRoles("vendor"),
  validate(resetManagerPasswordSchema),
  resetManagerPassword,
);

export default router;
