import './LogoComp.css';
import logo from '../../assets/logo.png';

const LogoComp = () => {
    return(
        
              <div className='logo-container'>
                            <div className='img-logo-container'>
                            <img src={logo} className='img-logo'/>
                            </div>
                       <h1>Assess<span style={{color:'white'}}>Point</span></h1>
               </div>
       
    )
}

export default LogoComp;