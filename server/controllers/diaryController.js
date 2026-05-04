import Diary from "../models/Diary.js";

/* ADD ENTRY */
export const addEntry = async (req, res) => {
  try {
    const {
      food,
      quantity,
      unit,
      reason,
      freshness,
      date   // ✅ NEW
    } = req.body;

    // ✅ basic validation
    if (!food || !quantity || !unit || !date) {
      return res.status(400).json({ message: "Missing required fields ❌" });
    }

    if (quantity <= 0) {
      return res.status(400).json({ message: "Invalid quantity ❌" });
    }

    const entry = await Diary.create({
      userId: req.user.id,
      food,
      quantity,
      unit,
      reason,
      freshness,
      date   // ✅ SAVE DATE
    });

    res.json(entry);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


/* GET ALL USER ENTRIES */
export const getEntries = async (req, res) => {
  try {
    const entries = await Diary.find({
      userId: req.user.id
    }).sort({
      date: -1   // ✅ IMPORTANT (not createdAt)
    });

    res.json(entries);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/* ================= PREDICT WASTE ================= */
export const predictWaste = async (req, res) => {
  try {
    const entries = await Diary.find({ userId: req.user.id });

    if (entries.length === 0) {
      return res.json({
        prediction: "Not enough data yet"
      });
    }

    /* FOOD FREQUENCY */
    const foodMap = {};
    const reasonMap = {};

    entries.forEach((e) => {
      foodMap[e.food] = (foodMap[e.food] || 0) + e.quantity;
      reasonMap[e.reason] = (reasonMap[e.reason] || 0) + 1;
    });

    const topFood = Object.keys(foodMap).reduce((a, b) =>
      foodMap[a] > foodMap[b] ? a : b
    );

    const topReason = Object.keys(reasonMap).reduce((a, b) =>
      reasonMap[a] > reasonMap[b] ? a : b
    );

    /* BASIC PREDICTION LOGIC */
    let prediction = "";

    if (topReason === "Cooked Extra") {
      prediction = `You may waste ${topFood} again due to overcooking.`;
    } else if (topReason === "Spoiled") {
      prediction = `You may waste ${topFood} due to spoilage. Consider better storage.`;
    } else {
      prediction = `Watch your ${topFood} usage tomorrow.`;
    }

    res.json({
      prediction,
      topFood,
      topReason
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};