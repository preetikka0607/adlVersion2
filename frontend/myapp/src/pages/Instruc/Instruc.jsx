import Header from "../../components/Header";
import "./Instruc.css";
import {
  FaUserShield,
  FaRobot,
  FaClock,
  FaEyeSlash,
  FaCheckCircle,
  FaHistory,
  FaTrophy,
  FaChartLine,
  FaFileUpload
} from "react-icons/fa";

const Instruc = () => {
  const instructions = [
    {
      icon: <FaUserShield />,
      title: "User Authentication",
      description:
        "Register and login securely. Each user has a personalized dashboard with protected session management."
    },
    {
      icon: <FaRobot />,
      title: "AI-Based Quiz Generation",
      description:
        "Generate quizzes dynamically by providing topic, difficulty level, and number of questions. Questions are fetched in real-time using AI API."
    },
    {
      icon: <FaClock />,
      title: "Timed Quiz",
      description:
        "Each quiz is time-bound with a countdown timer. The quiz will be auto-submitted when time expires."
    },
    {
      icon: <FaEyeSlash />,
      title: "Anti-Cheating Mechanism",
      description:
        "Switching tabs or minimizing the window will automatically submit the quiz to ensure fairness."
    },
    {
      icon: <FaCheckCircle />,
      title: "Evaluation & Scoring",
      description:
        "Each question carries 10 points. If the total score is below 20%, no points will be awarded."
    },
    {
      icon: <FaHistory />,
      title: "Quiz History & Review",
      description:
        "Review previously attempted quizzes, compare answers, and analyze mistakes to improve learning."
    },
    {
      icon: <FaTrophy />,
      title: "Leaderboard",
      description:
        "Compete with other users and track your ranking based on total earned points."
    },
    {
      icon: <FaChartLine />,
      title: "Performance Dashboard",
      description:
        "View total quizzes attempted, points earned, streak tracking, and daily/weekly analytics."
    },
    {
      icon: <FaFileUpload />,
      title: "Document-Based Quiz",
      description:
        "Upload a document and automatically generate quiz questions based on the uploaded content."
    }
  ];

  return (
    <>
    <Header/>
    <div className="instructions-container">
      <h1 className="instructions-title">
        Smart Online Assessment Platform
      </h1>

      <p className="instructions-subtitle">
        Please read the instructions carefully before starting your quiz.
      </p>

      <div className="instructions-grid">
        {instructions.map((item, index) => (
          <div className="instruction-card" key={index}>
            <div className="instruction-icon">{item.icon}</div>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </div>
        ))}
      </div>
    </div>
    </>
  );
};

export default Instruc;