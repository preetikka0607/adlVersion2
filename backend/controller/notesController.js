// backend/controller/notesController.js
// POST /api/assessments/generate-from-notes
// Accepts a multipart/form-data upload (document field),
// extracts text, calls Groq, returns questions.

const fs = require("fs");
const path = require("path");
const Assessment = require("../Models/Assessment");
const Groq = require("groq-sdk");

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// ── helper: extract raw text from uploaded file ──────────────────────────────
async function extractText(filePath, mimeType, originalName) {
  const ext = path.extname(originalName).toLowerCase();

  // Plain text
  if (ext === ".txt" || mimeType === "text/plain") {
    return fs.readFileSync(filePath, "utf8");
  }

  // PDF — use pdf-parse
  if (ext === ".pdf" || mimeType === "application/pdf") {
    const pdfParse = require("pdf-parse");
    const buffer = fs.readFileSync(filePath);
    const result = await pdfParse(buffer);
    return result.text;
  }

  // DOCX — use mammoth
  if (ext === ".docx" ||
      mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    const mammoth = require("mammoth");
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value;
  }

  // DOC — basic fallback (just read as buffer, Groq will handle messy text)
  if (ext === ".doc") {
    return fs.readFileSync(filePath, "utf8");
  }

  throw new Error("Unsupported file type.");
}

// ── main controller ───────────────────────────────────────────────────────────
exports.generateFromNotes = async (req, res) => {
  let filePath = null;

  try {
    if (!req.file) {
      return res.status(400).json({ message: "No document uploaded." });
    }

    filePath = req.file.path;
    const { difficulty = "Medium", numQuestions = 10,
            timerEnabled, timerMinutes, proctored } = req.body;

    // 1. Extract text
    const rawText = await extractText(
      filePath,
      req.file.mimetype,
      req.file.originalname
    );

    if (!rawText || rawText.trim().length < 50) {
      return res.status(400).json({
        message: "Could not extract enough text from the document. Try a different file."
      });
    }

    // Trim to avoid huge token usage — keep first 6000 chars
    const trimmedText = rawText.trim().slice(0, 6000);

    // 2. Build prompt
    const prompt = `You are a quiz generator. Based ONLY on the following document content, generate exactly ${numQuestions} multiple-choice questions at ${difficulty} difficulty level.

DOCUMENT CONTENT:
"""
${trimmedText}
"""

Rules:
- Questions must be based strictly on the content above.
- Each question must have exactly 4 options.
- Return ONLY a valid JSON array. No explanation, no markdown, no code fences.
- Format:
[
  {
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "answer": 0
  }
]
Where "answer" is the 0-based index of the correct option.
Generate exactly ${numQuestions} questions.`;

    // 3. Call Groq
    const completion = await groq.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      model: "llama-3.3-70b-versatile",
      max_tokens: 4096,
      temperature: 0.5,
    });

    const responseText = completion.choices[0]?.message?.content || "";

    // 4. Parse JSON
    const jsonMatch = responseText.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error("AI did not return a valid question list. Please try again.");
    }

    const questions = JSON.parse(jsonMatch[0]);

    if (!Array.isArray(questions) || questions.length === 0) {
      throw new Error("Generated question list is empty.");
    }

    // 5. Save Assessment record
    // const title = req.file.originalname.replace(/\.[^.]+$/, ""); // filename without ext
    // const assessment = await Assessment.create({
    //   userId: req.user._id,
    //   title: `[Notes] ${title}`,
    //   tags: "document-based",
    //   difficulty,
    //   timerEnabled: timerEnabled === "true",
    //   timerMinutes: parseInt(timerMinutes) || 10,
    //   proctored: proctored === "true",
    //   numQuestions: parseInt(numQuestions),
    //   status: "in-progress",
    // });

    res.status(201).json({
      success: true,
      // assessmentId: assessment._id,
      questions,
    });

  } catch (error) {
    console.error("NOTES GENERATE ERROR:", error.message);
    res.status(500).json({ message: error.message || "Server Error" });
  } finally {
    // Clean up uploaded temp file
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
};