import React, { useState } from "react";
import { FaUser, FaLock } from "react-icons/fa";
import API from '../../api';
import '../Login/Login.css';
import LogoComp from "../../components/LogoComp/LogoComp";
import register from "../../assets/register.png";
import './Register.css';
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";

const Register = () => {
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
      const { data } = await API.post("/auth/register", formData);
      // localStorage.setItem("token", data.token);
      localStorage.setItem("userInfo", JSON.stringify(data));
      alert("Registration Successful!");
      navigate("/login");
    } catch (error) {
      // alert("Invalid Credentials");
      console.log(error);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-outer1">

      <form className="auth-box" onSubmit={handleSubmit}>
        <LogoComp/>
        <h2>Register</h2>

        <div className="input-group">
          <FaUser className="icon"/>
          <input type="text" name="name" placeholder="Name"
            onChange={handleChange} required />
        </div>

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

    

        <button type="submit" className="auth-btn">Register</button>
        <p style={{textAlign:"center", color:"#afa5a5"}}>Already have an Account? <Link to='/login'  style={{textDecoration:'none', color:"#afa5a5"}}>Login</Link></p>
      </form>
            <div className="auth-sub">
        <h1 style={{color:"#a450f3"}}>Create an Account!</h1>
        <p style={{marginBottom:"40px", color:"#afa5a5"}}>Register to explore more!!</p>
        <div className="auth-sub-img-container">
           <img className="auth-sub-img" src={register}/>
        </div>
      </div>
      </div>
    </div>
  );
};

export default Register;