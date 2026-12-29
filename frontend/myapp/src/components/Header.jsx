import './header.css';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.png';
import LogoComp from './LogoComp/LogoComp';
const Header = () => {
    return(
        <div className="header">
            <LogoComp/>
           <div className="headerBtns">
            <Link to='/'><button className='header-btn'>Home</button></Link>
            
              <Link to='/instruc'><button className='header-btn'>Instructions</button></Link>
              <Link to='/register'><button >Register</button></Link>
              <Link to='/login'><button >Login</button></Link>
              
           </div>
        </div>
    )
}

export default Header;