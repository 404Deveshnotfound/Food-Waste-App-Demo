import express from "express";
import {
  saveProfile,
  getProfile
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

/* Save profile */
router.post("/profile", protect, saveProfile);

/* Get profile */
router.get("/profile", protect, getProfile);

export default router;