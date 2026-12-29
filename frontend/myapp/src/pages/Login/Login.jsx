import React, { useState } from "react";
import { FaUser, FaLock } from "react-icons/fa";
import API from '../../api';
import './Login.css';
import LogoComp from "../../components/LogoComp/LogoComp";
import login from "../../assets/login.png";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";


const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ 
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value}); 
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post("/auth/login", formData);
      localStorage.setItem("userInfo", JSON.stringify(data));
      alert("Login Successful!");
      navigate("/dashboard"); 

    } catch (error) {
      console.log(error);
      alert("Invalid Credentials");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-outer">
      <div className="auth-sub">
        <h1 style={{color:"#a450f3"}}>Welcome Back!</h1>
        <p style={{marginBottom:"40px", color:"#afa5a5"}}>Login with your username and password</p>
        <div className="auth-sub-img-container">
           <img className="auth-sub-img" src={login}/>
        </div>
      </div>
      <form className="auth-box" onSubmit={handleSubmit}>
        <LogoComp/>
        <h2>Login</h2>

        <div className="input-group">
          <FaUser className="icon"/>
          <input type="email" name="email" placeholder="Email"
            onChange={handleChange} required />
        </div>

        <div className="input-group">
          <FaLock className="icon"/>
          <input type="password" name="password" placeholder="Password"
            onChange={handleChange} required />
        </div>

        <button type="submit" className="auth-btn">Login</button>
        <br></br>
        <br></br>
        <p style={{textAlign:"center", color:"#afa5a5"}}>Don't have an Account? <Link to='/register'  style={{textDecoration:'none', color:"#afa5a5"}}>Register</Link></p>
      </form>
      </div>
    </div>
  );
};

export default Login;