import { Navigate } from "react-router-dom";

const PublicOnlyRoute = ({ children }) => {
  const user = JSON.parse(localStorage.getItem("user"));

  if (user) {
    switch (user.role) {
      case "Admin":
        return <Navigate to="/dashboard/admin/homedash" />;
      case "Shelterstaff":
        return <Navigate to="/dashboard/staff/pets" />;
      default:
        return <Navigate to="/mainpage" />;
    }
  }

  return children;
};

export default PublicOnlyRoute;
