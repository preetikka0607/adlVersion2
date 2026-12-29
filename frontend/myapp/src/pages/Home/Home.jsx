import FeatBox from '../../components/FeatBox/FeatBox';
import FeatBox2 from '../../components/FeatBox2/FeatBox2';
import Header from '../../components/Header'; 
import bgImage from "../../assets/bgImage.svg";
import CenterDiv from '../../components/CenterDiv/CenterDiv';
import LeaderBoard from '../../assets/LeaderBoard.png';
import timedQuiz from '../../assets/timedQuiz.png';
import dailyStats from '../../assets/dailyStats.png';
import warning from '../../assets/warning.png';
import dashboard from '../../assets/dashboard.png';
import coin from '../../assets/coin1.jpg';
import perf from '../../assets/perf.png';
import Footer from '../../components/Footer/Footer';

import './Home.css';

const Home = () => {
    return (
        <>
          <div 
          className="home"
          style={{
            backgroundImage: `url(${bgImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundAttachment: "fixed"
          }}
        >
      <Header/>
       <CenterDiv/>
       <h1 style={{marginBottom:'0'}}>Our Incredible Features</h1>
            <svg width="200" height="40">
            <path
              d="M10 20 Q100 0 190 20"
              stroke="#a855f7"
              strokeWidth="5"
              fill="transparent"
            />
          </svg>
      <div className='Feat-container'>
      <FeatBox icon={LeaderBoard} heading={"LeaderBoard"}  content={"Track top performers and see where you rank among competitors.Climb higher by earning points through consistent performance.Compete, improve, and unlock new leaderboard levels."} />
      <FeatBox icon={timedQuiz} heading={"Timed Quiz"} content={"Challenge yourself with quizzes designed to test speed and accuracy.Answer questions within the time limit to maximize your score.Improve focus, quick thinking, and exam readiness."} />
      <FeatBox icon={dailyStats} heading={"Daily Stats"} content = {"Monitor your performance with detailed progress insights.Track improvements, strengths, and areas that need attention.Stay consistent and achieve long-term learning goals."} />
      </div>

      <h1 style={{marginBottom:'0'}}>AssessPoint's Best Part</h1>
     <svg width="200" height="40">
      <path
        d="M10 20 Q100 0 190 20"
        stroke="#a855f7"
        strokeWidth="5"
        fill="transparent"
      />
    </svg>
      <div className='Feat-container'>
            <FeatBox2 icon={warning} content={"Automatically submits the quiz if any tab switch or suspicious activity is detected.Ensures fairness, integrity, and a secure assessment environment."}/>
            <FeatBox2 icon={dashboard} content={"Access a personalized dashboard to track quizzes, scores, and progress.View performance insights and stay motivated with real-time analytics."}/>
            <FeatBox2 icon={coin} content={"Earn points for every completed quiz based on accuracy and speed.Level up your profile and unlock achievements as you progress."}/>
            <FeatBox2 icon={perf} content={"Receive detailed performance reviews tailored to your quiz results.Understand strengths, identify weak areas, and improve strategically."}/>
      </div>
         <br></br>
      <br></br>
      <br></br>
      </div>
      <Footer/>
        </>
    )
}

export default Home;