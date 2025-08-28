const express = require("express");
const multer = require("multer");
const { protect } = require("../middleware/authmiddleware");
const { uploadTransactions } = require("../controller/transactionController");

const router = express.Router();

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});
const upload = multer({ storage });

router.post("/upload-excel", protect, upload.single("excel"), uploadTransactions);

module.exports = router;
