const mongoose = require("mongoose");

const pointSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: {
      type: String, // stored as "YYYY-MM-DD"
      required: true,
    },
    points: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Compound unique index: one record per user per date
pointSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("Point", pointSchema);