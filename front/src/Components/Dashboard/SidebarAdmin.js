import { Link } from "react-router-dom";
import {useNavigate} from "react-router-dom";

export default function SidebarAdmin() {

    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
      };

    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <h2>Pet Shelter</h2>
            </div>
            <ul className="sidebar-menu">
                <li>
                    <Link to="homedash" className="menu-item">
                        <span className="menu-icon">📊</span>
                        <span className="menu-text">Dashboard</span>
                    </Link>
                </li>
                <li>
                    <Link to="categories" className="menu-item">
                        <span className="menu-icon">🗂️</span>
                        <span className="menu-text">Manage Categories</span>
                    </Link>
                </li>
                <li>
                    <Link to="viewpets" className="menu-item">
                        <span className="menu-icon">🐕</span>
                        <span className="menu-text">View Pets</span>
                    </Link>
                </li>
                <li>
                    <Link to="accounts" className="menu-item">
                        <span className="menu-icon">🏠</span>
                        <span className="menu-text">Shelter Accounts</span>
                    </Link>
                </li>
                <li>
                    <Link to="/dashboard/admin/adminrequests" className="menu-item">
                        <span className="menu-icon">📋</span>
                        <span className="menu-text">View Requests</span>
                    </Link>
                </li>
                <li>
                    <Link to="/login" className="menu-item">
                        <span className="menu-icon">⏻</span>  
                        <span className="menu-text" onClick={handleLogout} >LOGOUT</span>
                    </Link>
                </li>
            </ul>
            <div className="sidebar-footer">
                <div className="user-profile">
                    <div className="profile-pic">👤</div>
                    <div className="profile-info">
                        <span className="username">Admin</span>
                        <span className="user-role">Super Admin</span>
                    </div>
                </div>
            </div>
        </div>
    );
}