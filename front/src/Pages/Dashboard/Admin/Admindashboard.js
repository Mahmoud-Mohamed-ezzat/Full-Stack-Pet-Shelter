import { Outlet } from "react-router-dom";
import SidebarAdmin from "../../../Components/Dashboard/SidebarAdmin";

export default function Admindash() {
    return (
        <div className="dashboard-layout">
            <div className="dashboard-container">
                <SidebarAdmin />
                <main className="dashboard-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}