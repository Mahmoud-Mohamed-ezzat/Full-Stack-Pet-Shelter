import { Outlet } from "react-router-dom";
import Sidebar from "../../../Components/Dashboard/Sidebar";

export default function Staffdash() {
    return (
        <div className="staff-dashboard">
            <div className="dashboard-container">
                    <Sidebar />
                <main className="dashboard-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}