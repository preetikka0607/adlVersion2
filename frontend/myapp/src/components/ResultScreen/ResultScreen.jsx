import "./ResultScreen.css";

const ResultScreen = ({ result, onClose }) => {
  const { score, total, passed, answers, questions, config } = result;
  const percentage = Math.round((score / total) * 100);

  return (
    <div className="result-root">
      <div className="result-card">
        {/* BANNER */}
        <div className={`result-banner ${passed ? "pass" : "fail"}`}>
          <span className="result-emoji">{passed ? "🎉" : "😞"}</span>
          <h1>{passed ? "You Passed!" : "Not Quite..."}</h1>
          <p>{config.title}</p>
        </div>

        {/* SCORE */}
        <div className="score-ring-wrap">
          <div className={`score-ring ${passed ? "pass" : "fail"}`}>
            <span className="score-pct">{percentage}%</span>
            <span className="score-label">{score}/{total} correct</span>
          </div>
          <div className="score-coins">
            {/* <span>🪙</span> */}
            <span className="coins-earned">+{score} coins earned</span>
          </div>
        </div>

        {/* BREAKDOWN */}
        <div className="result-breakdown">
          <h3>Answer Breakdown</h3>
          <div className="breakdown-list">
            {questions.map((q, i) => {
              const userAns = answers[i];
              const correct = q.answer;
              const isRight = userAns === correct;
              return (
                <div key={i} className={`breakdown-item ${isRight ? "correct" : "wrong"}`}>
                  <div className="breakdown-q">
                    <span className="breakdown-num">{i + 1}</span>
                    <span className="breakdown-question">{q.question}</span>
                    {/* <span className="breakdown-icon">{isRight ? "✅" : "❌"}</span> */}
                  </div>
                  <div className="breakdown-ans">
                    {!isRight && (
                      <span className="your-ans">
                        Your: {userAns !== null ? q.options[userAns] : "Skipped"}
                      </span>
                    )}
                    <span className="correct-ans">
                      Correct: {q.options[correct]}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="result-actions">
          <button className="btn-home" onClick={onClose}>
            View History
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultScreen;
