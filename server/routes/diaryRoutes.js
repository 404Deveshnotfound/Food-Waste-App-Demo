import express from "express";
import { addEntry, getEntries, predictWaste } from "../controllers/diaryController.js";
import { protect } from "../middleware/authMiddleware.js";
import Diary from "../models/Diary.js"; // ✅ REQUIRED

const router = express.Router();

/* ADD ENTRY */
router.post("/", protect, addEntry);

/* AUTO ADD (uses protect too for consistency) */
router.post("/auto-add", protect, async (req, res) => {
  try {
    const items = req.body;

    const entries = items.map(item => ({
      food: item.name,
      quantity: item.quantity,
      reason: "Expired",
      freshness: 2,
      date: new Date(),
      userId: req.user?._id // ✅ attach user if available
    }));

    await Diary.insertMany(entries);

    res.json({ message: "Auto diary entries added" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Failed to auto add" });
  }
});

/* GET ENTRIES */
router.get("/", protect, getEntries);

/* PREDICT */
router.get("/predict", protect, predictWaste);

export default router;