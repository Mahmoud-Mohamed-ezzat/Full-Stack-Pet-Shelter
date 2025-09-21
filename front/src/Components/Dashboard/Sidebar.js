import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";

export default function Sidebar() {
    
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
                    <Link to="/dashboard/staff/pets" className="menu-item">
                        <span className="menu-icon">🐕</span>
                        <span className="menu-text">Manage Pets</span>
                    </Link>
                </li>
                <li>
                    <Link to="/dashboard/staff/requests" className="menu-item">
                        <span className="menu-icon">📋</span>
                        <span className="menu-text">View Requests</span>
                    </Link>
                </li>
                <li>
                    <Link to="/dashboard/staff/shelterchats" className="menu-item">
                        <span className="menu-icon">💬</span>
                        <span className="menu-text">Chats</span>
                    </Link>
                </li>
                <li>
                    <Link to="/login" className="menu-item">
                        <span className="menu-icon">⏻</span>  
                        <span className="menu-text" onClick={handleLogout}>Logout</span>
                    </Link>
                </li>
            </ul>
            <div className="sidebar-footer">
                <div className="user-profile">
                    <div className="profile-pic">👤</div>
                    <div className="profile-info">
                        <span className="username">Staff</span>
                        <span className="user-role">Shelter Staff</span>
                    </div>
                </div>
            </div>
        </div>
    );
}