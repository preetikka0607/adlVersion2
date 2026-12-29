const mongoose = require("mongoose");

const assessmentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true },
    tags: { type: String },
    difficulty: { type: String, enum: ["Easy", "Medium", "Hard"], default: "Medium" },
    timerEnabled: { type: Boolean, default: false },
    timerMinutes: { type: Number },
    proctored: { type: Boolean, default: false },
    numQuestions: { type: Number, required: true },
    score: { type: Number, default: null },
    total: { type: Number },
    passed: { type: Boolean, default: null },
    status: { type: String, enum: ["in-progress", "completed"], default: "in-progress" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Assessment", assessmentSchema);
