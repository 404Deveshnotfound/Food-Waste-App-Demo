import User from "../models/User.js";

/* ========================= */
/* SAVE PROFILE */
/* ========================= */
export const saveProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      name,
      age,
      phone,
      userType,
      otherType,
      dailyWaste,
      consumers
    } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        name,
        age,
        phone,
        userType,
        otherType,
        dailyWaste,
        consumers
      },
      { new: true }
    );

    res.status(200).json(updatedUser);

  } catch (error) {
    console.error("Save Profile Error:", error);
    res.status(500).json({ message: "Error saving profile" });
  }
};


/* ========================= */
/* GET PROFILE */
/* ========================= */
export const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);

  } catch (error) {
    console.error("Get Profile Error:", error);
    res.status(500).json({ message: "Error fetching profile" });
  }
};