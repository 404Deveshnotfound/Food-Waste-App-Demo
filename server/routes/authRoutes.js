import express from "express";
import {
  registerUser,
  loginUser,
  googleAuth
} from "../controllers/authController.js";

const router = express.Router();

/* ========================= */
/* AUTH ROUTES */
/* ========================= */

/* Register */
router.post("/register", registerUser);

/* Login */
router.post("/login", loginUser);

/* Google Login */
router.post("/google", googleAuth);

export default router;