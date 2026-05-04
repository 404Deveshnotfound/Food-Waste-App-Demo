// routes/inventory.js
import express from "express";
import Inventory from "../models/Inventory.js";

const router = express.Router();

/* ADD ITEM */
router.post("/add", async (req, res) => {
  try {
    const item = new Inventory(req.body);
    await item.save();
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Failed to save" });
  }
});

/* GET ITEMS */
router.get("/", async (req, res) => {
  try {
    // ✅ CHANGE: only fetch non-consumed items
    const items = await Inventory.find({ consumed: false }).sort({ expiryDate: 1 });
    res.json(items);
  } catch {
    res.status(500).json({ error: "Failed to fetch" });
  }
});

/* ================= NEW: MARK AS CONSUMED ================= */
router.put("/consume/:id", async (req, res) => {
  try {
    const item = await Inventory.findByIdAndUpdate(
      req.params.id,
      { consumed: true },
      { new: true }
    );

    res.json(item);
  } catch {
    res.status(500).json({ error: "Failed to mark consumed" });
  }
});

/* ================= NEW: GET CONSUMED ITEMS ================= */
router.get("/consumed", async (req, res) => {
  try {
    const items = await Inventory.find({ consumed: true });
    res.json(items);
  } catch {
    res.status(500).json({ error: "Failed to fetch consumed" });
  }
});

/* ================= DELETE ITEM ================= */
router.delete("/:id", async (req, res) => {
  try {
    const deletedItem = await Inventory.findByIdAndDelete(req.params.id);

    if (!deletedItem) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.json({ message: "Item deleted successfully" });

  } catch (err) {
    res.status(500).json({ message: "Delete failed" });
  }
});

export default router;