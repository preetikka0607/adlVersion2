const Groq = require("groq-sdk");

const Assessment = require("../Models/Assessment");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

exports.generateAssessment = async (req, res) => {

  try {

    const {
      title,
      tags,
      difficulty,
      timerEnabled,
      timerMinutes,
      proctored,
      numQuestions
    } = req.body;

    const prompt = `
Generate exactly ${numQuestions} MCQ questions.
Topic: "${title}"
${tags ? "(Tags: " + tags + ")" : ""}
Difficulty: ${difficulty}

Return ONLY a valid JSON array in this format:

[
  {
    "question": "...",
    "options": ["A","B","C","D"],
    "answer": 0
  }
]
`;

    const completion = await groq.chat.completions.create({

      messages: [
        {
          role: "user",
          content: prompt
        }
      ],

      model: "llama-3.3-70b-versatile",

      max_tokens: 4096,

    });

    const text =
      completion.choices[0]?.message?.content || "";

    const jsonMatch =
      text.match(/\[[\s\S]*\]/);

    if (!jsonMatch)
      throw new Error("Could not parse questions");

    const questions =
      JSON.parse(jsonMatch[0]);

    // const assessment = await Assessment.create({

    //   userId: req.user._id,

    //   title,

    //   tags,

    //   difficulty,

    //   timerEnabled,

    //   timerMinutes,

    //   proctored,

    //   numQuestions,

    //   status: "in-progress",

    // });

    res.status(201).json({

      success: true,

      // assessmentId: assessment._id,

      questions

    });

  } catch (error) {

    res.status(500).json({

      message: error.message

    });

  }

};