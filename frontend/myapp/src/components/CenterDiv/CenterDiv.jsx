import './CenterDiv.css';
import GirlImg from '..//..//assets/GirlImg.png';
import { Link } from 'react-router-dom';
const CenterDiv = () => {
    return(
        <div>
            <div className="TextImageContainer">
                <div>
                   <h1>Challenge Your</h1>
                   <h1>Knowledge</h1>
                   <p>Explore a world of fun and learning with a wide range of</p>
                   <p>trivia questions. Challenge yourself, compete</p>
                   <p>with friends, and expand your horizon</p>
                    
                   <div className='CenterDiv-btn-container'>
                   <button >Let's Play</button>
                   <Link to='/contact'><button className='centerDiv-btn'>Contact Us</button></Link>
                   </div>

                </div>
                <div className='homeImg-container'>
                    <img className='homeImg' src={GirlImg}/>
                </div>
            </div>
        </div>
    );
}

export default CenterDiv;