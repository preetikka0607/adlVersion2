import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AssessModal from "../../components/AssessModal/AssessModal";
import NotesModal from "../../components/NotesModal/NotesModal";
import QuizScreen from "../../components/QuizScreen/QuizScreen";
import ResultScreen from "../../components/ResultScreen/ResultScreen";
import AssessmentHistory from "../AssessmentHistory/AssessmentHistory";
import Leaderboard from "../Leaderboard/Leaderboard";
import logo from "../../assets/logo.png";
import "./Dashboard.css";
import API from "../../api"; 
import {
  FaCoins,
  FaUserCircle,
  FaTrophy,
  FaClipboardList,
  FaCheckCircle,
  FaCogs,
  FaRobot,
  FaClock,
  FaBullseye,
  FaSignOutAlt
} from "react-icons/fa";
import Stats from "../Stats/Stats";

const Dashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showAssessModal, setShowAssessModal] = useState(false);
  const [showNotesModal, setShowNotesModal]   = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [quizData, setQuizData] = useState(null);   // { questions, config }
  const [quizResult, setQuizResult] = useState(null); // { score, total, pass }
  const [totalPoints, setTotalPoints] = useState(0);
  const [leaderboardRank, setLeaderboardRank] = useState(null);
  const [userName, setUserName] = useState("User");
  const [historyCount, setHistoryCount] = useState(0);
  const [passedCount, setPassedCount] = useState(0);

  useEffect(() => {
    const userInfo = JSON.parse(localStorage.getItem("userInfo"));

    if (!userInfo) {
      navigate("/login");
      return;
    }

    setUserName(userInfo.name);

  const fetchUser = async () => {
    try {
      const { data } = await API.get("/auth/me");

      setUserName(data.user.name);
      setTotalPoints(data.user.totalPoints);   
    } catch (err) {
      console.error(err);
      navigate("/login");
    }
  };

    const fetchHistory = async () => {
        try {
          const { data } = await API.get("/assessments/history");

          setHistoryCount(data.assessments.length);
          setPassedCount(
            data.assessments.filter((a) => a.passed).length
          );
        } catch (err) {
          console.error(err);
        }
      };
      const fetchLeaderboardRank = async () => {
        try {
          const { data } = await API.get("/assessments/leaderboard");

          const userInfo = JSON.parse(localStorage.getItem("userInfo"));

          const rankIndex = data.leaderboard.findIndex(
            (user) => user._id === userInfo?._id
          );

          if (rankIndex !== -1) {
            setLeaderboardRank(rankIndex + 1);
          }
        } catch (err) {
          console.error("Leaderboard rank error:", err);
        }
      };
      fetchUser(); 
      fetchHistory();
      fetchLeaderboardRank();
    
    // Decode name from JWT payload (base64)
    // try {
    //   const payload = JSON.parse(atob(token.split(".")[1]));
    //   if (payload.name) setUserName(payload.name);
    // } catch (_) {}
    // Load persisted points
    // const pts = parseInt(localStorage.getItem("totalPoints") || "0", 10);
    // setTotalPoints(pts);
    
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("userInfo");
    navigate("/login");
  };

  const handleQuizStart = (data) => {
    setQuizData(data);
    setShowAssessModal(false);
  };

  const handleQuizFinish = (result) => {
    setQuizResult(result);
     setTotalPoints((prev) => prev + result.score);
    
    setQuizData(null);
  };

  const handleResultClose = () => {
    setQuizResult(null);
    setActiveTab("history");
    setShowNotesModal(false);
  };

  const firstLetter = userName.charAt(0).toUpperCase();

  // --- If quiz is running ---
  if (quizData) {
    return (
      <QuizScreen
        questions={quizData.questions}
        config={quizData.config}
        onFinish={handleQuizFinish}
      />
    );
  }

  // --- If result screen ---
  if (quizResult) {
    return (
      <ResultScreen
        result={quizResult}
        onClose={handleResultClose}
      />
    );
  }

  return (
    <div className="dashboard-root">
      {/* NAVBAR */}
      <nav className="dash-navbar">
        <div className="dash-logo">
           <div className='img-logo-container'>
                                      <img src={logo} className='img-logo'/>
                                      </div>
          <span className="logo-text"><b>Assess</b>Point</span>
        </div>

        <ul className="dash-nav-links">
          {[
            
            { id: "dashboard", label: "Dashboard" },
            { id: "stats", label: "Stats" },
            { id: "history", label: "History" },
            { id: "leaderboard", label: "Leaderboard" },
          ].map((tab) => (
            <li key={tab.id}>
              <button
                className={`nav-tab-btn ${activeTab === tab.id ? "active" : ""}`}
                onClick={() =>
                  tab.id === "assess"
                    ? setShowAssessModal(true)
                    : setActiveTab(tab.id)
                }
              >
                {tab.label}
                {tab.id === "assess" && (
                  <span className="assess-dot"></span>
                )}
              </button>
            </li>
          ))}
        </ul>

        <div className="dash-right-controls">
          {/* Coins */}
          <div className="coins-badge">
            <span className="coin-icon"><span className="coin-icon"><FaCoins /></span></span>
            <span className="coin-count">{totalPoints}</span>
          </div>

          {/* Profile Button */}
          <div className="profile-wrapper">
            <button
              className="profile-btn"
              onClick={() => setShowProfileDropdown((v) => !v)}
            >
              {firstLetter}
            </button>
            {showProfileDropdown && (
              <div className="profile-dropdown">
                <div className="dropdown-header">
                  <span className="dropdown-name">{userName}</span>
                </div>
                <div className="dropdown-item rank-item">
                  <span><FaTrophy /> Rank</span>
                  <span className="rank-badge">#{leaderboardRank}</span>
                </div>
                <button className="dropdown-logout" onClick={handleLogout}> 
                  <FaSignOutAlt /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main className="dash-main">
        {activeTab === "dashboard" && (
          <DashboardHome
          userName={userName}
          totalPoints={totalPoints}
          historyCount={historyCount}
          passedCount={passedCount}
          onStartAssess={() => setShowAssessModal(true)}
          onOpenNotes={() => setShowNotesModal(true)}
        />
        )}
        {activeTab === "history" && <AssessmentHistory />}
        {activeTab === "leaderboard" && <Leaderboard />}
        {activeTab === "stats" && <Stats/>}
      </main>

      {/* ASSESS MODAL */}
      {showAssessModal && (
        <AssessModal
          onClose={() => setShowAssessModal(false)}
          onStart={handleQuizStart}
        />
      )}

      {showNotesModal && (
        <NotesModal
          onClose={() => setShowNotesModal(false)}
          onStart={handleQuizStart}
        />
      )}
    </div>
  );
};

const DashboardHome = ({ userName, totalPoints, historyCount, passedCount, onStartAssess, onOpenNotes }) => (
  <div className="dash-home">
    <div className="welcome-card">
      <div className="welcome-text">
        <h1>Welcome back, <span className="highlight">{userName}</span> </h1>
        <p>Ready to challenge your knowledge today?</p>
        <div className="welcome-btn-group">
          <button className="start-assess-btn1" onClick={onStartAssess}>Let's Assess</button>
          <button className="start-notes-btn" onClick={onOpenNotes}>
            Generate from Notes
          </button>
        </div>
     </div>
      <div className="welcome-stats">
        <div className="stat-card">
          <span className="icon-circle icon-yellow"><span className="coin-icon"><FaCoins /></span></span>
          <span className="stat-value">{totalPoints}</span>
          <span className="stat-label">Total Points</span>
        </div>
        <div className="stat-card">
          <span className="icon-circle"><FaClipboardList /></span>
          <span className="stat-value">
            {historyCount}
          </span>
          <span className="stat-label">Assessments</span>
        </div>
        <div className="stat-card">
          <span className="icon-circle icon-green"><FaTrophy /></span>
          <span className="stat-value">
           {passedCount}
          </span>
          <span className="stat-label">Passed</span>
        </div>
      </div>
    </div>

    <div className="tips-section">
      <h2>How It Works</h2>
      <div className="tips-grid">
        {[
          { icon: <FaCogs />  , title: "Configure", desc: "Set your topic, difficulty, timer & question count." },
          { icon: <FaRobot />, title: "AI Generates", desc: "Gemini AI creates unique questions tailored to you." },
          { icon: <FaClock />, title: "Attempt", desc: "Answer under the countdown. Beat the timer!" },
          { icon: <FaBullseye />, title: "Results", desc: "See your score, earn coins, climb the leaderboard." },
        ].map((tip) => (
          <div key={tip.title} className="tip-card">
            <span className="icon-circle icon-magenta">{tip.icon}</span>
            <h3>{tip.title}</h3>
            <p>{tip.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default Dashboard;
