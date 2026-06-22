
import { Navigate, useLocation } from "react-router-dom";
import { Role } from "../services";

interface ProtectedRouteProps {
    children: JSX.Element;
    allowedRoles?: Role[];
}

export const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
    const location = useLocation();
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role") as Role | null;

    if (!token || !role) {
        // Redirect to login if not authenticated, save the location they were trying to go to
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (allowedRoles && !allowedRoles.includes(role)) {
        // If authenticated but unauthorized for this route, redirect based on role
        // or maybe show a 403 page. For now, redirect to their home.
        let redirectPath = "/";
        if (role === "patient") redirectPath = "/appointments";
        else if (role === "doctor") redirectPath = "/consultation";
        else if (role === "reception") redirectPath = "/reception-billing";
        else if (role === "admin") redirectPath = "/admin-analytics";

        return <Navigate to={redirectPath} replace />;
    }

    return children;
};
