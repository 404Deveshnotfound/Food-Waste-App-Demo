import mongoose from "mongoose";

const diarySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  food: {
    type: String,
    required: true
  },

  quantity: {
    type: Number,
    required: true,
    min: 1   // ✅ prevent negative/zero
  },

  unit: {
    type: String,
    required: true
  },

  reason: {
    type: String,
    default: "Unknown"
  },

  freshness: {
    type: Number,
    min: 1,
    max: 10,
    default: 5
  },

  // ✅ NEW FIELD (VERY IMPORTANT)
  date: {
    type: Date,
    required: true
  }

}, {
  timestamps: true   // ✅ keeps createdAt & updatedAt automatically
});

export default mongoose.model("Diary", diarySchema);