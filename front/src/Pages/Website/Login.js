import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosInstance from "../../config/axious";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './auth.css';

export default function Login() {
  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const navigate = useNavigate();

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      const res = await axiosInstance.post("/api/Account/LogIn", form);

      console.log("Login Response:", res);

      if (res.status === 200 && res.data.token && res.data.role) {
        const token = res.data.token;
        const user = {
          id: res.data.id,
          email: res.data.email,
          userName: res.data.userName,
          role: res.data.role[0] 
        };

        console.log("Token:", token);
        console.log("User:", user);

        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));
       

        toast.success("Login successful!");

        switch (user.role) {
          case "Admin":
            navigate("/dashboard/admin/homedash");
            break;
          case "Shelterstaff":
            navigate("/dashboard/staff/pets");
            break;
          default:
            navigate("/mainpage");
        }
      } else {
        toast.error("Login failed");
      }
    } catch (err) {
      console.error("Login Error:", err);
      toast.error(err.response?.data?.message || "An error occurred during login.");
    }
  }

  return (
    <div className="register-container">
      <ToastContainer
        position="top-center"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
      />

      <form className="register-form" onSubmit={handleSubmit}>
        <h2 className="form-title">Login</h2>

        <label>Email</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Enter Your Email"
          required
        />

        <label>Password</label>
        <input
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Enter Your Password"
          required
        />

        <button className="button" type="submit">Login</button>
        <Link to='/register' className="form-link">don't have an account?</Link>
      </form>
    </div>
  );
}
