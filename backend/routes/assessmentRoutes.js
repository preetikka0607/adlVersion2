const express = require("express");
const router = express.Router();
const {
  createAssessment,
  submitAssessment,
  getHistory,
  getLeaderboard,
  getStats,
} = require("../controller/assessmentController");
const { generateAssessment } = require("../controller/generateController");

const multer = require("multer");
const { generateFromNotes } = require("../controller/notesController");

const protect = require("../Middleware/authMiddleware");

// 2. Configure multer — stores temp files in backend/uploads/
const upload = multer({
  dest: "uploads/",
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
  fileFilter: (req, file, cb) => {
    const allowed = /pdf|txt|doc|docx/i;
    const ext = require("path").extname(file.originalname).toLowerCase().slice(1);
    if (allowed.test(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF, TXT, DOC, DOCX files are allowed."));
    }
  },
});

// router.post("/create", protect, createAssessment);
router.post("/submit", protect, submitAssessment);
router.get("/history", protect, getHistory);
router.get("/stats", protect, getStats);
router.get("/leaderboard", getLeaderboard); // public
router.post("/generate", protect, generateAssessment);
router.post(
  "/generate-from-notes",
  protect,
  upload.single("document"),
  generateFromNotes
);

module.exports = router;