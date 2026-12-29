import { useState, useEffect } from "react";
import "./AssessmentHistory.css";
import API from "../../api"; 


import {
  FaCheckCircle,
  FaTimesCircle,
} from "react-icons/fa";

const AssessmentHistory = () => {
  const [history, setHistory] = useState([]);

useEffect(() => {
  const fetchHistory = async () => {
    try {
      const { data } = await API.get("/assessments/history");

      setHistory(data.assessments); // backend sends: { success, assessments }

    } catch (err) {
      console.error("Failed to fetch history:", err.response?.data?.message || err.message);
    }
  };

  fetchHistory();
}, []);

  const clearHistory = () => {
    localStorage.removeItem("assessHistory");
    setHistory([]);
  };

  if (history.length === 0) {
    return (
      <div className="history-empty">
        <span>📋</span>
        <h2>No assessments yet</h2>
        <p>Take your first assessment from the Assess tab!</p>
      </div>
    );
  }

  return (
    <div className="history-root">
      <div className="history-header">
        <h2>Assessment History</h2>
        {/* <button className="btn-clear" onClick={clearHistory}>Clear All</button> */}
      </div>

      <div className="history-list">
        {history.map((h) => (
          <div key={h._id} className={`history-card ${h.passed === true ? "pass" : h.passed === false ? "fail" : "pending"}`}>
            <div className="history-card-left">
              <span className="history-status-icon">
                {h.passed === true ?  <FaCheckCircle style={{color: "#4ade80"}}/> : h.passed === false ? <FaTimesCircle style={{color: "#f87171"}}/> : "⏳"}
              </span>
              <div>
                <h3 className="history-title">{h.title}</h3>
                <span className="history-meta">
                  {h.tags && <span className="tag-pill">{h.tags}</span>}
                  <span className="diff-pill diff-${h.difficulty?.toLowerCase()}">{h.difficulty}</span>
                  <span className="date-pill">{new Date(h.createdAt).toLocaleDateString()}</span>
                </span>
              </div>
            </div>
            <div className="history-card-right">
              {h.score !== null ? (
                <>
                  <span className={`result-badge ${h.passed ? "pass" : "fail"}`}>
                    {h.passed ? "PASSED" : "FAILED"}
                  </span>
                  <span className="score-text">{h.score}/{h.total}</span>
                </>
              ) : (
                <span className="result-badge pending">In Progress</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AssessmentHistory;
