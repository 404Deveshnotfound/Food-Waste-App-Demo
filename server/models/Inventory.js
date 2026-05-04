// models/Inventory.js
import mongoose from "mongoose";

const inventorySchema = new mongoose.Schema({
  userId: String,
  name: String,
  category: String,
  quantity: Number,
  unit: String,
  type: String,
  entryDate: Date,
  expiryDate: Date,
  freshness: Number,

  // ✅ ADD IT HERE (INSIDE SCHEMA)
  consumed: {
    type: Boolean,
    default: false
  }
});

export default mongoose.model("Inventory", inventorySchema);