import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = "secret"; // Use an environment variable in production

// Helper to check if a valid token is already provided in the request
const getExistingUserFromToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return null; // Token expired or invalid
    }
  }
  return null;
};

/* ========================= */
/* REGISTER */
/* ========================= */
export const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    // Check if user already has a valid session
    const decoded = getExistingUserFromToken(req);
    if (decoded) {
      const existingUser = await User.findById(decoded.id);
      if (existingUser) {
        return res.json({ token: req.headers.authorization.split(" ")[1], user: existingUser });
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword
    });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1d" });
    res.json({ token, user });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/* ========================= */
/* LOGIN */
/* ========================= */
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Check if user already has a valid session
    const decoded = getExistingUserFromToken(req);
    if (decoded) {
      const existingUser = await User.findById(decoded.id);
      // Ensure the token belongs to the same user trying to log in
      if (existingUser && existingUser.email === email) {
        return res.json({ token: req.headers.authorization.split(" ")[1], user: existingUser });
      }
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid password" });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1d" });
    res.json({ token, user });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/* ========================= */
/* GOOGLE LOGIN */
/* ========================= */
export const googleAuth = async (req, res) => {
  const { email, name } = req.body;

  try {
    const decoded = getExistingUserFromToken(req);
    if (decoded) {
      const existingUser = await User.findById(decoded.id);
      if (existingUser && existingUser.email === email) {
        return res.json({ token: req.headers.authorization.split(" ")[1], user: existingUser });
      }
    }

    let user = await User.findOne({ email });

    if (!user) {
      const randomPassword = Math.random().toString(36).slice(-8);
      const hashedPassword = await bcrypt.hash(randomPassword, 10);

      user = await User.create({
        name,
        email,
        password: hashedPassword
      });
    }

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1d" });
    res.json({ token, user });

  } catch (error) {
    res.status(500).json({ message: "Google auth failed" });
  }
};