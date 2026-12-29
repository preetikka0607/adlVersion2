const Assessment = require("../Models/Assessment");
const User = require("../Models/User");
const Point = require("../Models/Points");

// Helper: get today's date string "YYYY-MM-DD"
const getTodayString = () => {
  const now = new Date();
  return now.toISOString().split("T")[0];
};

// POST /api/assessments/create
// exports.createAssessment = async (req, res) => {
//   try {
//     const {
//       title,
//       tags,
//       difficulty,
//       timerEnabled,
//       timerMinutes,
//       proctored,
//       numQuestions,
//     } = req.body;

//     if (!title || !numQuestions) {
//       return res.status(400).json({ message: "Missing required fields" });
//     }

//     const assessment = await Assessment.create({
//       userId: req.user._id,
//       title,
//       tags,
//       difficulty,
//       timerEnabled,
//       timerMinutes,
//       proctored,
//       numQuestions,
//       status: "in-progress",
//     });

//     res.status(201).json({ success: true, assessment });
//   } catch (error) {
//     console.error("CREATE ERROR:", error);
//     res.status(500).json({ message: "Server Error", error: error.message });
//   }
// };

// PUT /api/assessments/:id/submit
// exports.submitAssessment = async (req, res) => {
//   try {
//     const { score, total, passed } = req.body;

//     const assessment = await Assessment.findOneAndUpdate(
//       { _id: req.params.id, userId: req.user._id },
//       { score, total, passed, status: "completed" },
//       { new: true }
//     );

//     if (!assessment) {
//       return res.status(404).json({ message: "Assessment not found" });
//     }

//     if (score > 0) {
//       // Update totalPoints in User
//       await User.findByIdAndUpdate(req.user._id, {
//         $inc: { totalPoints: score },
//       });

//       // Upsert Points table: add points for today's date
//       const today = getTodayString();
//       await Point.findOneAndUpdate(
//         { userId: req.user._id, date: today },
//         { $inc: { points: score } },
//         { upsert: true, new: true }
//       );
//     }

//     res.status(200).json({ success: true, assessment });
//   } catch (error) {
//     console.error("SUBMIT ERROR:", error);
//     res.status(500).json({ message: "Server Error", error: error.message });
//   }
// };

exports.submitAssessment = async (req, res) => {
  try {
    const {
      score, total, passed,
      title, tags, difficulty,
      timerEnabled, timerMinutes,
      proctored, numQuestions,
    } = req.body;
 
    // Create the record only now — no more "in-progress" ghost entries
    const assessment = await Assessment.create({
      userId: req.user._id,
      title,
      tags,
      difficulty,
      timerEnabled,
      timerMinutes,
      proctored,
      numQuestions,
      score,
      total,
      passed,
      status: "completed",
    });
 
    if (score > 0) {
      await User.findByIdAndUpdate(req.user._id, {
        $inc: { totalPoints: score },
      });
 
      const today = getTodayString();
      await Point.findOneAndUpdate(
        { userId: req.user._id, date: today },
        { $inc: { points: score } },
        { upsert: true, new: true }
      );
    }
 
    res.status(201).json({ success: true, assessment });
  } catch (error) {
    console.error("SUBMIT ERROR:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};
 

// GET /api/assessments/history
exports.getHistory = async (req, res) => {
  try {
    const assessments = await Assessment.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .select("-__v");

    res.status(200).json({ success: true, assessments });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// GET /api/assessments/leaderboard
exports.getLeaderboard = async (req, res) => {
  try {
    const leaderboard = await User.find({})
      .sort({ totalPoints: -1 })
      .limit(20)
      .select("_id name totalPoints");

    res.status(200).json({ success: true, leaderboard });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// GET /api/assessments/stats  (protected)
exports.getStats = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(req.user._id);
    const totalPoints = user.totalPoints || 0;

    // 1. All daily points records for this user
    const pointRecords = await Point.find({ userId }).sort({ date: 1 });

    // 2. All completed assessments
    const assessments = await Assessment.find({
      userId,
      status: "completed",
    }).sort({ createdAt: 1 });

    // 3. Pass / Fail counts
    const passed = assessments.filter((a) => a.passed === true).length;
    const failed = assessments.filter((a) => a.passed === false).length;

    // 4. Weekly aggregation (last 8 weeks)
    // Build a map: weekKey -> totalPoints
    const weekMap = {};
    pointRecords.forEach(({ date, points }) => {
      const d = new Date(date);
      // Get Monday of that week
      const day = d.getDay(); // 0=Sun
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      const monday = new Date(d.setDate(diff));
      const weekKey = monday.toISOString().split("T")[0];
      weekMap[weekKey] = (weekMap[weekKey] || 0) + points;
    });

    const weeklyPoints = Object.entries(weekMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-8)
      .map(([week, points]) => ({ week, points }));

    // 5. Daily points (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const dailyPoints = pointRecords
      .filter(({ date }) => new Date(date) >= thirtyDaysAgo)
      .map(({ date, points }) => ({ date, points }));

    // 6. Performance: score% per assessment (last 20)
    const performance = assessments
      .filter((a) => a.total && a.total > 0)
      .slice(-20)
      .map((a) => ({
        title: a.title,
        scorePercent: Math.round((a.score / a.total) * 100),
        passed: a.passed,
        date: a.createdAt,
      }));

    // 7. Difficulty breakdown
    const difficultyMap = { Easy: 0, Medium: 0, Hard: 0 };
    assessments.forEach((a) => {
      if (difficultyMap[a.difficulty] !== undefined) {
        difficultyMap[a.difficulty]++;
      }
    });
    const difficultyBreakdown = Object.entries(difficultyMap).map(
      ([level, count]) => ({ level, count })
    );

    res.status(200).json({
      success: true,
      stats: {
        totalPoints,
        weeklyPoints,
        dailyPoints,
        passedFailed: { passed, failed },
        performance,
        difficultyBreakdown,
      },
    });
  } catch (error) {
    console.error("STATS ERROR:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};