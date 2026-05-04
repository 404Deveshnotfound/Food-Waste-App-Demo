import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];

      const decoded = jwt.verify(token, "secret");

      req.user = await User.findById(decoded.id).select("-password");

      return next(); // ✅ IMPORTANT: return here
    } catch (error) {
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  }

  // ✅ THIS MUST BE ELSE (not separate if)
  return res.status(401).json({ message: "No token" });
};