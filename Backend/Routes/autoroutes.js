const express = require("express");
const { protect } = require("../middleware/authmiddleware");
const {
  registerUser,
  loginUser,
  getUserInfo,
  updateUserInfo,
  getProfilePhoto,
  changePassword,
} = require("../controller/authController");

const multer = require("multer");
const router = express.Router();

// Multer config for profile photo (2MB max, only images)
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files are allowed"));
  },
});

router.post("/register", upload.single("profilePhoto"), registerUser);
router.post("/login", loginUser);
router.get("/getUser", protect, getUserInfo);
router.get("/profilePhoto", protect, getProfilePhoto);
router.put("/updateUser", protect, upload.single("profilePhoto"), updateUserInfo);
router.put("/change-password", protect, changePassword);
module.exports = router;
