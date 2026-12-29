import { useState, useEffect } from "react";
import "./Leaderboard.css";
import API from "../../api";
import gold from "../../assets/gold.png";
import silver from "../../assets/silver.png";
import bronze from "../../assets/bronze.png";
import { FaCoins,  FaTrophy } from "react-icons/fa"; 

// Simulated leaderboard — replace with real API call
// const mockLeaderboard = [
//   { rank: 1, name: "Arjun S.", points: 340, badge: "🥇" },
//   { rank: 2, name: "Preetikka", points: 290, badge: "🥈" },
//   { rank: 3, name: "Riya M.", points: 250, badge: "🥉" },
//   { rank: 4, name: "Dev K.", points: 210, badge: null },
//   { rank: 5, name: "Sneha R.", points: 180, badge: null },
//   { rank: 6, name: "Aditya P.", points: 150, badge: null },
// ];

const Leaderboard = () => {
  const [entries, setEntries] = useState([]);
  const [myPoints, setMyPoints] = useState(0);
  const [myName, setMyName] = useState("You");

useEffect(() => {
  const fetchLeaderboard = async () => {
    try {
      const { data } = await API.get("/assessments/leaderboard");

      const userInfo = JSON.parse(localStorage.getItem("userInfo"));

      // Add rank + identify current user
      // const formatted = data.leaderboard.map((user, index) => ({
      //   rank: index + 1,
      //   name: user.name,
      //   points: user.totalPoints,
      //   isMe: userInfo?._id === user._id,
      // }));
      const formatted = data.leaderboard.map((user, index) => {
      let badge = null;

      if (index === 0) {
        badge = <div className="badge-div"><img className="badge-img" src={gold} alt="Gold"  /></div>;
      } else if (index === 1) {
        badge = <div className="badge-div"><img className="badge-img" src={silver} alt="Gold"  /></div>;
      } else if (index === 2) {
        badge = <div className="badge-div"><img className="badge-img" src={bronze} alt="Gold" /></div>;
      }

      return {
        rank: index + 1,
        name: user.name,
        points: user.totalPoints,
        badge,
        isMe: userInfo?._id === user._id,
      };
    });

      setEntries(formatted);

    } catch (err) {
      console.error("Leaderboard error:", err.response?.data?.message || err.message);
    }
  };

  fetchLeaderboard();
}, []);

  return (
    <div className="leader-root">
      <div className="leader-header">
        <div className="lead-icontext"><div className="lead-icon-div"><FaTrophy className="lead-icon"/></div><h2 style={{marginTop:0}}> Leaderboard</h2></div>
        <p>Top performers across all assessments</p>
      </div>

      <div className="leader-podium">
        {entries.slice(0, 3).map((e) => (
          <div key={e.rank} className={`podium-card rank-${e.rank}`}>
            <span className="podium-badge">{e.badge || `#${e.rank}`}</span>
            <div className="podium-avatar">{e.name.charAt(0)}</div>
            <p className="podium-name">{e.isMe ? `${e.name} (You)` : e.name}</p>
            <p className="podium-pts"><FaCoins style={{fontSize:20}}/> {e.points}</p>
          </div>
        ))}
      </div>

      <div className="leader-table">
        {entries.map((e) => (
          <div key={e.rank} className={`leader-row ${e.isMe ? "me" : ""}`}>
            <span className="leader-rank">
              {e.rank <= 3 ? e.badge : `#${e.rank}`}
            </span>
            <div className="leader-avatar">{e.name.charAt(0)}</div>
            <span className="leader-name">{e.isMe ? `${e.name} (You)` : e.name}</span>
            <span className="leader-points"><FaCoins style={{fontSize:20}}/> {e.points}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Leaderboard;
