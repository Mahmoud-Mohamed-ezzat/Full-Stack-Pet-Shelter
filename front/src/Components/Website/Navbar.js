import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

export default function Navbarrr() {

  const navigate = useNavigate();

  const handleLogout = () => {
      localStorage.removeItem('token');
      navigate('/login');
  };

  return (
    <nav className="navbarrr">
      <div className="logo">MySite</div>
      <div className="searchbar">
        <input type="text" placeholder="Search..." />
      </div>
      <ul className="nav-links">
        <li>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </li>
      </ul>
    </nav>
  );
}
