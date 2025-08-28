const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const jwtSecret = process.env.JWT_SECRET || "yourSecretKey";

// Generate JWT
const generateToken = (id) => jwt.sign({ id }, jwtSecret, { expiresIn: "1d" });

// REGISTER
exports.registerUser = async (req, res) => {
  const { fullName, email, password } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "Email already in use" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      fullName,
      email,
      password: hashedPassword,
      profilePhoto: req.file ? req.file.buffer : undefined,
    });

    await newUser.save();
    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// LOGIN
exports.loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ message: "Invalid email or password" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid email or password" });

    const token = generateToken(user._id);
    res.json({ token, user: { id: user._id, fullName: user.fullName } });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// GET USER INFO
exports.getUserInfo = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ message: "Error retrieving user", error: err.message });
  }
};

// GET PROFILE PHOTO
exports.getProfilePhoto = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.profilePhoto) return res.status(404).send("No profile photo");
    res.set("Content-Type", "image/jpeg");
    res.send(user.profilePhoto);
  } catch (err) {
    res.status(500).json({ message: "Failed to load photo", error: err.message });
  }
};

// UPDATE USER INFO
exports.updateUserInfo = async (req, res) => {
  const { fullName } = req.body;

  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (fullName?.trim()) user.fullName = fullName.trim();
    if (req.file) user.profilePhoto = req.file.buffer;

    await user.save();

    res.status(200).json({
      message: "User updated successfully",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
      },
    });
  } catch (err) {
    console.error("Update error:", err);
    res.status(500).json({ message: "Failed to update user", error: err.message });
  }
};


exports.changePassword = async (req, res) => {
  const userId = req.user.id;
  const { currentPassword, newPassword } = req.body;

  try {
    const user = await User.findById(userId);

    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).json({ message: "Current password is incorrect" });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);

    await user.save();

    res.json({ message: "Password changed successfully" });
  } catch (err) {
    console.error("Error in changePassword:", err);
    res.status(500).json({ message: "Server error" });
  }
};