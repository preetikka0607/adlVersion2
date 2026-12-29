import { useState, useEffect, useCallback } from "react";
import "./QuizScreen.css";
import API from "../../api";


const QuizScreen = ({ questions, config, onFinish }) => {
  const totalSeconds = config.timerEnabled ? config.timerMinutes * 60 : null;
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);        // index of chosen option
  const [answers, setAnswers] = useState([]);             // array of chosen indices
  const [timeLeft, setTimeLeft] = useState(totalSeconds);
  const [confirmed, setConfirmed] = useState(false);      // locked in answer
  const [tabSwitchCount, setTabSwitchCount] = useState(0);

  const q = questions[current];
  const isLast = current === questions.length - 1;

  const submitQuiz = useCallback(
  async (finalAnswers) => {
    let score = 0;
    finalAnswers.forEach((ans, i) => {
      if (ans === questions[i]?.answer) score++;
    });
    const total = questions.length;
    const passed = score / total >= 0.5;
 
    try {
      // POST — no ID needed, backend creates record fresh on submit
      await API.post("/assessments/submit", {
        score,
        total,
        passed,
        // send config so backend can store the full record
        title:        config.title       || "Untitled",
        tags:         config.tags        || "",
        difficulty:   config.difficulty  || "Medium",
        timerEnabled: config.timerEnabled || false,
        timerMinutes: config.timerMinutes || 10,
        proctored:    config.proctored   || false,
        numQuestions: total,
      });
    } catch (err) {
      console.error("Submit error:", err);
    }
 
    onFinish({ score, total, passed, answers: finalAnswers, questions, config });
  },
  [questions, config, onFinish]
);

// const submitQuiz = useCallback(
//   async (finalAnswers) => {
//     let score = 0;

//     finalAnswers.forEach((ans, i) => {
//       if (ans === questions[i]?.answer) score++;
//     });

//     const total = questions.length;
//     const passed = score / total >= 0.5;

//     try {
//       // 1Send result to backend
//       await API.put(
//         `/assessments/${config.assessmentId}/submit`,
//         { score, total, passed }
//       );
//     } catch (err) {
//       console.error(
//         "Submit failed:",
//         err.response?.data?.message || err.message
//       );
//     }

//     // 2Continue UI flow
//     onFinish({
//       score,
//       total,
//       passed,
//       answers: finalAnswers,
//       questions,
//       config,
//     });
//   },
//   [questions, config, onFinish]
// );


  // Timer countdown
  useEffect(() => {
    if (timeLeft === null) return;
    if (timeLeft <= 0) {
      // Time's up — fill remaining answers with null
      const remaining = questions.length - answers.length;
      const finalAnswers = [...answers, ...Array(remaining).fill(null)];
      submitQuiz(finalAnswers);
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, answers, questions.length, submitQuiz]);

  useEffect(() => {
  const handleVisibilityChange = () => {
    if (document.hidden) {
      setTabSwitchCount((prev) => {
        const newCount = prev + 1;

        console.warn(`Tab switched ${newCount} times`);

        // OPTIONAL: Auto submit after 3 violations
        if (newCount >= 3) {
          alert("Too many tab switches. Submitting test.");
          
          const remaining = questions.length - answers.length;
          const finalAnswers = [...answers, ...Array(remaining).fill(null)];
          submitQuiz(finalAnswers);
        }

        return newCount;
      });
    }
  };

  document.addEventListener("visibilitychange", handleVisibilityChange);

  return () => {
    document.removeEventListener("visibilitychange", handleVisibilityChange);
  };
}, [answers, questions.length, submitQuiz]);

  const handleSelect = (idx) => {
    if (confirmed) return;
    setSelected(idx);
  };

  const handleNext = () => {
    const newAnswers = [...answers, selected ?? null];
    setConfirmed(false);
    setSelected(null);
    if (isLast) {
      submitQuiz(newAnswers);
    } else {
      setAnswers(newAnswers);
      setCurrent((c) => c + 1);
    }
  };

  const formatTime = (secs) => {
    if (secs === null) return null;
    const m = Math.floor(secs / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const danger = timeLeft !== null && timeLeft <= 10;
  const progress = ((current) / questions.length) * 100;

  return (
    <div className="quiz-root">
      {/* HEADER */}
      <div className="quiz-header">
        <div className="quiz-meta">
          <span className="quiz-title">{config.title}</span>
          <span className="quiz-badge">{config.difficulty}</span>
        </div>

        <div className="quiz-progress-wrap">
          <div className="quiz-progress-bar">
            <div className="quiz-progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="quiz-counter">
            {current + 1} / {questions.length}
          </span>
        </div>

        {timeLeft !== null && (
          <div className={`timer-display ${danger ? "timer-danger" : ""}`}>
            ⏱ {formatTime(timeLeft)}
          </div>
        )}

         {tabSwitchCount > 0 && (
          <div className="tabS-warning-text">
            Tab switched: {tabSwitchCount} times
          </div>
        )}
      </div>

      {/* QUESTION CARD */}
      <div className="quiz-body">
        <div className="question-card">
          <p className="question-number">Question {current + 1}</p>
          <h2 className="question-text">{q.question}</h2>

          <div className="options-grid">
            {q.options.map((opt, idx) => (
              <button
                key={idx}
                className={`option-btn ${selected === idx ? "selected" : ""}`}
                onClick={() => handleSelect(idx)}
              >
                <span className="option-letter">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="option-text">{opt}</span>
              </button>
            ))}
          </div>

          <div className="quiz-actions">
            <button
              className="btn-next"
              onClick={handleNext}
              disabled={selected === null}
            >
              {isLast ? "Submit" : "Next →"}
            </button>
            {selected === null && (
              <span className="skip-hint">Select an option to continue</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizScreen;
