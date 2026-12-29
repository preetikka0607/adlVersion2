import "./Contact.css";
import axios from "axios";
import { useState } from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer/Footer";
import contact from "../../assets/contact.png";
import API from "../../api.js";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await API.post("/contact/send-message",formData); 

      // await API.post("/auth/login", formData);

      alert(res.data.message);
      setFormData({ name: "", email: "", message: "" });
    } catch (error) {
      alert("Failed to send message");
    }
  };

  return (
    <>
     <Header/>
    <div className="contact-container">
      <div className="contact-left">
        <img src={contact} alt="Contact Us" />
      </div>

      <div className="contact-right">
        <h2>Contact Us</h2>
        <p>Have questions? Feel free to reach out!</p>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Your Name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Your Email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <textarea
            name="message"
            placeholder="Your Message"
            rows="5"
            value={formData.message}
            onChange={handleChange}
            required
          ></textarea>

          <button  type="submit">Send Message</button>
        </form>
      </div>
    </div>
    <Footer/>
    </>
  );
};

export default Contact;