const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");

const router = express.Router();

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

router.post("/pdf-to-excel", upload.single("pdf"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No PDF uploaded" });

  const pdfPath = req.file.path;
  const excelPath = pdfPath.replace(/\.pdf$/, ".xlsx");
  const password = req.body.password || "";

  const scriptPath = path.join(__dirname, "../extract_pdf_to_excel.py");

  execFile("python", [scriptPath, pdfPath, excelPath, password], (error, stdout, stderr) => {
    fs.unlink(pdfPath, () => {}); // Cleanup uploaded PDF

    if (error) {
      console.error("Python error:", stderr);
      return res.status(500).json({
        error: "Failed to extract PDF",
        details: stderr || error.message,
      });
    }

    res.download(excelPath, "transactions.xlsx", (err) => {
      fs.unlink(excelPath, () => {}); // Cleanup Excel file after download
      if (err) console.error("Download error:", err);
    });
  });
});

module.exports = router;