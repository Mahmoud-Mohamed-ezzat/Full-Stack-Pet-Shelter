import { useState } from "react";
import { Link } from "react-router-dom";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './auth.css'; 
import axiosInstance from "../../config/axious";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    password: "",
    email: "",
    phone: "",
  });

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (form.name.trim() === "") return toast.error("Enter Your Username");
    if (form.email.trim() === "") return toast.error("Enter Your email");
    if (form.phone.trim() === "") return toast.error("Enter Your Phone Number");
    if (form.password.trim() === "") return toast.error("Enter Your Password");
    // if (form.password_confirmation.trim() === "") return toast.error("Enter Your Password again");
    if (form.name.length < 3) return toast.error("Name must be more than 2 characters");
    if (form.phone.length < 11) return toast.error("Phone number must be 11 digits");
    if (form.password.length < 8) return toast.error("Password should be 8 characters or more");
    // if (form.password_confirmation !== form.password) return toast.error("Passwords do not match");
    
    const { name, email,phone, password } = form;
        const requestData = {
            userName: name,
            password,
            email,
            phoneNumber:phone,
        };
    
        try {
            const response = await axiosInstance.post("/api/Account/RegisterAdopter", requestData);
        
            if (response.status === 200) {
                toast.success("You signed up successfully.", {
                    position: "top-center",
                    duration: 2000,
                    style: {
                        backgroundColor: "black",
                        color: "white",
                        width: "fit-content",
                    },
                });
        
                setTimeout(() => {
                    window.location.href = "/login"; 
                }, 1000);
            }
        } catch (error) {
            console.log(error);
        
            if (error.response) {
                console.log('Error details from server:', error.response.data);
                toast.error(`Signup failed: ${error.response.data.message || 'Unknown error'}`, {
                    position: "bottom-center",
                    duration: 4000,
                    style: {
                        backgroundColor: "black",
                        color: "white",
                        width: "fit-content",
                    },
                });
            } else {
                toast.error("Unknown error occurred", {
                    position: "top-center",
                    duration: 4000,
                    style: {
                        backgroundColor: "black",
                        color: "white",
                        width: "fit-content",
                    },
                });
            }
        }
  }

  return (
    <div className="register-container">
      <ToastContainer position="top-center" autoClose={3000} hideProgressBar={false} newestOnTop closeOnClick pauseOnHover draggable  />

      <form className="register-form" onSubmit={handleSubmit}>
        <h2 className="form-title">Registration</h2>

        <label>Username</label>
        <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Enter Your Username" />

        <label>Email</label>
        <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="Enter Your Email" />

        <label>Phone Number</label>
        <input type="number" name="phone" value={form.phoneNumber} onChange={handleChange} placeholder="Enter Your Phone Number" />

        <label>Password</label>
        <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Enter Your Password" />

        {/* <label>Confirm Password</label>
        <input type="password" name="password_confirmation" value={form.password_confirmation} onChange={handleChange} placeholder="Enter Your Password Again" /> */}

        <button className="button" type="submit">Signup</button>

        <Link to="/login" className="form-link">Already have an Account?</Link>
      </form>
    </div>
  );
}