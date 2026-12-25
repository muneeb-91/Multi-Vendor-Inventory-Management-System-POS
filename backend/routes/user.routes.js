import { Router } from "express";
const router = Router();

// controller imports
import { 
    checkAuth,
    logout,
} from "../controllers/user.controller.js";
import { initiateLogin } from "../controllers/auth.controller.js";

// validation imports
import {
    loginSchema,
} from "../validations/auth.validation.js";

// middleware imports
import { validate } from "../middlewares/validate.js";
import { verifyToken } from "../middlewares/verifyToken.js";

// routes
router.post(
    "/login", 
    validate(loginSchema),
    initiateLogin
);
router.get(
    "/check-auth",
    verifyToken,
    checkAuth
);
router.post(
    "/logout",
    verifyToken,
    logout
);

export default router;
