import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  age: Number,
  phone: String,
  userType: String,
  dailyWaste: Number
}, { timestamps: true });

export default mongoose.model("User", userSchema);